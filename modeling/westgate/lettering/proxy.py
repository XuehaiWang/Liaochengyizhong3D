"""为西门简模导出与精模共用的题字、校徽轮廓。"""
import json
import kit as k
from name_paths import PATHS
from .contours import shell, wall


def write_proxy(file, scale, axis, grade):
    """简模取与带校徽精模同位置的字面。校园坐标的高、南两轴量化到毫米，网页无需字库。"""
    rows = []
    for letter in PATHS:
        vertices, faces, _ = shell(letter, .48)
        yz = []
        for v in vertices:
            y, z = wall(v)
            yz.extend((round(1000 * (grade + z * scale)), round(1000 * (axis - y * scale))))
        rows.append(json.dumps([yz, [i for f in faces for i in f]], separators=(',', ':')))
    data = '// 由 node tools/model.mjs westgate 生成。每字为 [高南坐标毫米, 三角索引]。\n'
    data += 'const westGateLetters=[\n' + ',\n'.join(rows) + '\n];\n'
    # 徽章正面直接从同一模型抽取。略去不可见的背面和侧壁，合并相邻刻字的公共顶点。
    # 保留各色前后层次，透视切换时不会出现错色或闪烁。
    badge = []
    for obj in k.bpy.data.collections['12_School'].objects:
        material = obj.active_material
        if material.name in ('schoolGold', 'schoolBronze'):
            continue
        mesh = obj.data
        points, triangles = {}, []
        for tri in mesh.loop_triangles:
            if tri.normal.x > -.999:
                continue
            for i in tri.vertices:
                x, y, z = mesh.vertices[i].co
                point = (round(1000 * (k.W['x']-x) * scale),
                         round(1000 * (grade + z * scale)), round(1000 * (axis - y * scale)))
                triangles.append(points.setdefault(point, len(points)))
        badge.append([[round(c, 5) for c in material.diffuse_color[:3]], [c for p in points for c in p], triangles])
    data += '// 校徽分层为 [线性颜色, 墙外深度及高南坐标毫米, 三角索引]。\n'
    data += 'const westGateBadge=' + json.dumps(badge, separators=(',', ':')) + ';\n'
    file.write_bytes(data.encode('utf8'))
