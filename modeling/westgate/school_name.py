"""西门题字。将手描的金属正面沿墙面校正，压出倒角和铜侧边。"""
from mathutils import Vector
import kit as k
from name_paths import PATHS
from lettering.contours import BADGE, BADGE_SCALE, rectify, curve, outline, shell, wall
from lettering.proxy import write_proxy


def install():
    # 公开版和本机版共用圆徽。让绿环和金边靠近字面，避免斜看时白字越过圆周。
    for (layer, _), batch in k.cache.items():
        if layer == '12_School':
            points = batch[0]
            for i, (x, y, z) in enumerate(points):
                # 将绿环及内圈的浮雕深度压到约 1 厘米，背板仍贴墙。
                if x < k.W['x'] - .02:
                    x = 10.63 + (x - 10.61) * .25
                points[i] = (x, *BADGE.lerp(Vector((y, z)), BADGE_SCALE))
    k.layer('12_School')
    soft_caps = set()
    for letter in PATHS:
        vertices, front, edges = shell(letter, .14)
        # 密集连笔共用平整字面，减弱交点碎光，边缘仍用和其余七字相同的倒角。
        soft = letter in '城第'
        if soft:
            start = len(k.part('schoolGold')[0])
            soft_caps.update(range(start, start + len(vertices)))
        # 只在外露边缘做一圈窄倒角。笔尖用单位角平分线，避免锐角处伸出长刺。
        normals = {}
        for a, b in edges:
            dx, dy = (vertices[b] - vertices[a]).normalized()
            for i in (a, b):
                normals.setdefault(i, Vector((0., 0.)))
                normals[i] += Vector((dy, -dx))
        for n in normals.values():
            n.normalize()

        def band(material, levels, cap):
            points, faces, colors = [], list(front) if cap else [], []
            contrast = .08 if cap else .16
            if cap and soft:
                contrast = .035
            last = None
            for depth, spread, light in levels:
                ring = {}
                for i in (range(len(vertices)) if cap and last is None else normals):
                    uv = vertices[i] + normals[i] * spread if spread else vertices[i]
                    ring[i] = len(points)
                    points.append((k.W['x'] - depth, *wall(uv)))
                    # 抛光边向天一侧较明。随笔锋转向，不叠加墙面噪声。
                    facing = normals[i].y if i in normals else 0
                    colors.append(min(1., light + uv.y * .00046 + facing * contrast))
                if last:
                    faces.extend((last[b], last[a], ring[a], ring[b]) for a, b in edges)
                last = ring
            k.geo(material, points, faces, colors)

        band('schoolGold', [(.035, 0, .89), (.0315, .67, .99)], True)
        band('schoolBronze', [(.0315, .67, .96), (.026, 1.04, .87), (.001, 1.04, .55)], False)

    return soft_caps


def polish(soft_caps):
    """金属折边轻微拱起。字面法线随相邻折边转动，斜视时笔画各自反光。"""
    meshes = k.bpy.data.collections['12_School'].objects
    mesh = next(obj.data for obj in meshes if obj.active_material.name == 'schoolGold')
    outward = [Vector((0., 0., 0.)) for _ in mesh.vertices]
    for face in mesh.polygons:
        if face.normal.x > -.999:
            for i in face.vertices:
                outward[i] += face.normal
    for direction in outward:
        direction.x = 0
        direction.normalize()
    # 仅沿字面相邻三角形缓和法线，避免内外交点形成突兀的亮斑。
    adjacent = {i: set() for i in soft_caps}
    for face in mesh.polygons:
        if face.normal.x < -.999 and face.vertices[0] in soft_caps:
            for i in face.vertices:
                adjacent[i].update(face.vertices)
    slopes = {i: outward[i] for i in soft_caps}
    for _ in range(2):
        slopes = {i: slopes[i].lerp(sum((slopes[j] for j in group), Vector()) / len(group), .42)
                  for i, group in adjacent.items() if group}

    normals = []
    for face in mesh.polygons:
        for i in face.vertices:
            if face.normal.x < -.999:
                tilt = .17 * slopes[i] if i in slopes else .235 * outward[i]
                normal = Vector((-1., 0., 0.)) + tilt
            else:
                normal = face.normal + .32 * outward[i]
            normals.append(normal.normalized())
    mesh.shade_smooth()
    mesh.normals_split_custom_set(normals)
