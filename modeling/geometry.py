"""Small, metre-based mesh builder for Blender. Inputs use the web scene's Y-up axes."""
from collections import defaultdict
from contextlib import contextmanager
from functools import lru_cache
from math import cos, sin, pi, tau
from mathutils import Vector
from mathutils.geometry import tessellate_polygon
import bpy


@lru_cache(None)
def linear(hexcode):
    def channel(c):
        v = int(c, 16) / 255.0
        return v / 12.92 if v <= .04045 else ((v + .055) / 1.055) ** 2.4
    return tuple(channel(hexcode[i:i+2]) for i in (1, 3, 5)) + (1.0,)


@lru_cache(None)
def surface(key):
    mat = bpy.data.materials.new(key)
    mat.use_nodes = True
    nodes = mat.node_tree.nodes
    attr = nodes.new('ShaderNodeVertexColor')
    attr.layer_name = 'Color'
    attr.location = (-430, 180)
    shader = nodes.get('Principled BSDF')
    mat.node_tree.links.new(attr.outputs['Color'], shader.inputs['Base Color'])
    shader.inputs['Roughness'].default_value = .23 if key in ('glass', 'tile', 'metal') else .69
    if key == 'glass':
        shader.inputs['Alpha'].default_value = .22
        mat.diffuse_color = (.48, .72, .83, .22)
    elif key == 'light':
        shader.inputs['Emission Color'].default_value = (1, .97, .90, 1)
        shader.inputs['Emission Strength'].default_value = 1.25
    return mat


class Batch:
    def __init__(self):
        self.vertices, self.polys, self.colours = [], [], []
        self.smooth_faces = []
        self.uv = {}

    def add(self, vertices, polygons, colour):
        start = len(self.vertices)
        self.vertices.extend((x, -z, y) for x, y, z in vertices)
        self.polys.extend(tuple(start+i for i in p) for p in polygons)
        self.colours.extend(linear(colour) * (len(self.vertices) - start))

    def build(self, name, kind):
        mesh = bpy.data.meshes.new(name)
        mesh.from_pydata(self.vertices, [], self.polys)
        for i in self.smooth_faces:
            mesh.polygons[i].use_smooth = True
        mesh.update()
        attr = mesh.color_attributes.new(name='Color', type='FLOAT_COLOR', domain='POINT')
        attr.data.foreach_set('color', self.colours)
        mesh.color_attributes.active_color = attr
        if self.uv:
            # 只给需要印刷图案的网格分配 UV。图集从左上角起算，Blender 的 V 轴相反。
            layer = mesh.uv_layers.new(name='UVMap')
            coords = []
            for loop in mesh.loops:
                u, v = self.uv.get(loop.vertex_index, (0, 0))
                coords.extend((u, 1-v))
            layer.data.foreach_set('uv', coords)
        mesh.materials.append(surface(kind))
        return mesh


# Right-handed Y-up box corners. The sign tests in the bevel code keep every
# polygon facing out, including at the eight corner triangles.
CORNERS = [Vector((sx, sy, sz)) for sx in (-1, 1) for sy in (-1, 1) for sz in (-1, 1)]
FACES = [(0, 1, 3, 2), (4, 6, 7, 5), (0, 4, 5, 1),
         (2, 3, 7, 6), (0, 2, 6, 4), (1, 5, 7, 3)]


def chamfer(w, h, d, inset):
    dims = (w/2, h/2, d/2)
    pts = [Vector([s[j] * (dims[j] if j == i else dims[j]-inset) for j in range(3)])
           for s in CORNERS for i in range(3)]
    faces = []
    for k, face in enumerate(FACES):
        faces.append([3*j+k//2 for j in face])
    for k in range(8):
        faces.append([k*3, k*3+1, k*3+2])
        for axis in range(3):
            n = k ^ (4 >> axis)
            if k >= n:
                continue
            i, j = (axis+1) % 3, (axis+2) % 3
            faces.append([3*k+i, 3*n+i, 3*n+j, 3*k+j])
    for face in faces:
        a, b, c = (pts[j] for j in face[:3])
        if (b-a).cross(c-a).dot(a) < 0:
            face.reverse()
    return pts, faces


class Builder:
    """One reusable prototype. Split into a mesh per finish, not one object per screw."""
    def __init__(self, name):
        self.name = name
        self.batches = defaultdict(Batch)
        self.kind = 'matte'
        self.blocks = []
        self.meshes = {}
        self.placements = []

    @contextmanager
    def finish(self, key):
        prev = self.kind
        self.kind = key
        try:
            yield
        finally:
            self.kind = prev

    def block(self, x, z, width, depth):
        self.blocks.append([round(p, 4) for p in (x-width/2, z-depth/2, x+width/2, z+depth/2)])

    def quad(self, corners, color, uv=None):
        """独立四边面。每角可指定一对归一化贴图坐标。"""
        batch = self.batches[self.kind]
        if uv is not None:
            if len(uv) != 4:
                raise ValueError('四边面需要四对 UV')
            batch.uv.update(enumerate(uv, len(batch.vertices)))
        batch.add(corners, [(0, 1, 2, 3)], color)

    def cut_panel(self, loops, point, depth, color):
        """按二维外轮廓和反向内孔挤出薄板。point 将正面坐标变换到场景。"""
        points = [point(u, v) for loop in loops for u, v in loop]
        n = len(points)
        triangles = tessellate_polygon([[Vector((u, v, 0)) for u, v in loop] for loop in loops])
        faces = triangles + [(c+n, b+n, a+n) for a, b, c in triangles]
        i = 0
        for loop in loops:
            for j in range(len(loop)):
                a, b = i+j, i+(j+1) % len(loop)
                faces.append((a, a+n, b+n, b))
            i += len(loop)
        points += [tuple(a+b for a, b in zip(p, depth)) for p in points]
        batch = self.batches[self.kind]
        first = len(batch.polys)
        batch.add(points, faces, color)
        # 前后两张弧面各自平滑，孔壁与外缘仍是硬边。
        batch.smooth_faces.extend(range(first, first+2*len(triangles)))

    def box(self, name, x, y, z, width, height, depth, color, *, angle=0, bevel=0, solid=False):
        if min(width, height, depth) <= 0:
            raise ValueError(f'Invalid dimensions: {self.name}/{name}')
        c, s = cos(angle), sin(angle)
        if bevel > 0:
            verts, faces = chamfer(width, height, depth, min(bevel, .46*min(width, height, depth)))
        else:
            verts = [(a*width*.5, b*height*.5, d*depth*.5) for a, b, d in CORNERS]
            faces = FACES
        self.batches[self.kind].add(((x+a*c+d*s, y+b, z-a*s+d*c) for a, b, d in verts), faces, color)
        if solid:
            self.block(x, z, abs(c*width)+abs(s*depth), abs(c*depth)+abs(s*width))

    def sloping_slab(self, name, x, width, start, end, thickness, color):
        """沿 Z 方向的斜板，端点给出顶面的 (Z, Y)，厚度按竖直方向计。"""
        (z0, y0), (z1, y1) = sorted((start, end))
        if z0 == z1 or min(width, thickness) <= 0:
            raise ValueError(f'Invalid slab: {self.name}/{name}')
        pts = [(x + a*width/2, (y0 if d < 0 else y1) + (b-1)*thickness/2,
                z0 if d < 0 else z1) for a, b, d in CORNERS]
        self.batches[self.kind].add(pts, FACES, color)

    def rod(self, name, start, end, radius, color, *, sides=8, caps=True, smooth=False):
        a, b = Vector(start), Vector(end)
        w = (b-a).normalized()
        u = w.orthogonal().normalized()
        v = w.cross(u)
        pts = [p+radius*(u*cos(tau*i/sides)+v*sin(tau*i/sides)) for p in (a, b) for i in range(sides)]
        faces = [tuple(reversed(range(sides))), tuple(range(sides, 2*sides))] if caps else []
        for i in range(sides):
            j = (i+1) % sides
            faces.append((i, j, sides+j, sides+i))
        batch = self.batches[self.kind]
        first = len(batch.polys)
        batch.add(pts, faces, color)
        if smooth:
            # 圆管侧面共享法线，端面平整，导出时无需在每条棱上复制顶点。
            batch.smooth_faces.extend(range(first+(2 if caps else 0), first+len(faces)))

    def loft(self, name, sections):
        """连接等点数的截面，共用环顶点以平滑过渡颜色和法线。沿 X 到 Z 绕行。"""
        if len(sections) < 2:
            raise ValueError(f'Missing contours: {self.name}/{name}')
        n = len(sections[0][0])
        batch = self.batches[self.kind]
        first = len(batch.polys)
        for j, (ring, tint) in enumerate(sections):
            if n < 3 or len(ring) != n:
                raise ValueError(f'Incompatible contours: {self.name}/{name}')
            start = len(batch.vertices)
            batch.add(ring, (), tint)
            if j:
                for i in range(n):
                    a, b = start+i, start+(i+1) % n
                    batch.polys.append((a-n, a, b, b-n))
        batch.smooth_faces.extend(range(first, len(batch.polys)))

    def revolve_x(self, name, y, z, start, profile, *, sides=24):
        """绕 X 轴旋转母线。由外圈向中心给出 (X, 半径, 面色)，正面朝 +X。"""
        x0, r0 = start
        unit = [(cos(tau*i/sides), sin(tau*i/sides)) for i in range(sides)]
        if sides < 3 or r0 <= 0:
            raise ValueError(f'Invalid section: {self.name}/{name}')
        for x, radius, color in profile:
            if radius < 0 or r0 == 0 or (x, radius) == (x0, r0):
                raise ValueError(f'Invalid profile: {self.name}/{name}')
            points = [(x0, y+r0*u, z+r0*v) for u, v in unit]
            if radius:
                points.extend((x, y+radius*u, z+radius*v) for u, v in unit)
                faces = [(i, (i+1)%sides, sides+(i+1)%sides, sides+i) for i in range(sides)]
            else:
                points.append((x, y, z))
                faces = [(i, (i+1)%sides, sides) for i in range(sides)]
            self.batches[self.kind].add(points, faces, color)
            x0, r0 = x, radius

    def ball(self, name, x, y, z, rx, ry, rz, color):
        n = 8
        pts = [(x, y+ry, z), (x, y-ry, z)]
        for j in range(1, 5):
            for i in range(n):
                t, p = tau*i/n, j*pi/5
                pts.append((x+rx*cos(t)*sin(p), y+ry*cos(p), z+rz*sin(t)*sin(p)))
        faces = []
        for i in range(n):
            a, b = i+2, (i+1) % n+2
            faces += [(0, b, a), (1, a+3*n, b+3*n)]
            for j in range(3):
                faces.append((a, b, b+n, a+n))
                a += n
                b += n
        self.batches[self.kind].add(pts, faces, color)

    def place(self, collection, label, x, y, z, reverse=False, scale=None):
        """Blender linked duplicates retain one editable mesh across storeys."""
        for kind, batch in self.batches.items():
            if kind not in self.meshes:
                self.meshes[kind] = batch.build(self.name + '.' + kind, kind)
            obj = bpy.data.objects.new(f'{label}.{self.name}.{kind}', self.meshes[kind])
            obj.location = (x, -z, y)
            obj.rotation_euler.z = pi if reverse else 0
            if scale is not None:
                obj.scale = (scale[0], scale[2], scale[1])
            collection.objects.link(obj)
        self.placements.append([round(x, 4), round(y, 4), round(z, 4), -1 if reverse else 1, *(scale or ())])

