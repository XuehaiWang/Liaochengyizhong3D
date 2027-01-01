"""按材质合并构件网格，将网页坐标转换为 Blender 坐标。"""
import bpy
from .materials import linear, surface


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
