"""连笔交叠处的局部弧面。沿近照中的笔锋估计隆起，不改变字的外轮廓。"""
from mathutils import Vector
from .contours import rectify, wall

# 每一段的笔脊起止点、半宽和隆起量（后两项为毫米）。交叉处保留先后两笔的明暗。
RIDGES = {
    '城': [
        ((946, 189), (945, 227), 23, 2.4),
        ((946, 227), (938, 256), 29, 3.0),
        ((910, 274), (940, 249), 27, 3.6),
        ((948, 235), (979, 224), 25, 2.7),
        ((979, 224), (1014, 199), 21, 2.7),
        ((974, 236), (952, 276), 21, 2.5),
        ((968, 267), (995, 246), 24, 2.6),
        ((993, 205), (1014, 253), 24, 3.1),
        ((1014, 253), (1047, 309), 28, 3.6),
        ((1046, 254), (1021, 304), 21, 2.4),
        ((1044, 168), (1066, 182), 29, 3.1),
    ]
}


def samples(letter):
    # 用笔脊两侧的采样线补足宽笔画内部的顶点。三角剖分会舍弃字外采样点。
    for start, end, radius, _ in RIDGES.get(letter, ()):
        a, b = (rectify(*p, letter) for p in (start, end))
        step = b - a
        side = Vector((-step.y, step.x)).normalized()
        n = max(2, round(step.length / 3))
        for i in range(n + 1):
            for lane in (-2, -1, 0, 1, 2):
                yield a + step * (i / n) + side * (lane * radius / 10)


def relief(letter, vertices, edges):
    # 笔脊逐渐过渡到底面。靠近倒角限制抬升量，避免狭窄三角面在侧视时冒出尖角。
    def mm(uv):
        return Vector(wall(uv)) * 1000

    profile = [(mm(rectify(*a, letter)), mm(rectify(*b, letter)), r, h)
               for a, b, r, h in RIDGES.get(letter, ())]
    if not profile:
        return {}
    points = [mm(uv) for uv in vertices]
    border = {i for edge in edges for i in edge}
    sides = [(points[a], points[b] - points[a]) for a, b in edges]

    def offset_from(point, a, ab):
        return point - a - ab * min(1, max(0, (point - a).dot(ab) / ab.length_squared))

    values = {}
    for i, point in enumerate(points):
        if i in border:
            continue
        height, slope = 0., Vector((0., 0.))
        for a, b, radius, rise in profile:
            offset = offset_from(point, a, b - a)
            t = 1 - offset.length_squared / radius**2
            if t > 0:
                height += rise * t**2
                slope += offset * (4 * rise * t / radius**2)
        edge = min((offset_from(point, a, ab) for a, ab in sides), key=lambda v: v.length_squared)
        # 与倒角相接时让法线随外缘转向，交叠的笔脊以四毫米左右为限。
        blend = min(1., edge.length / 11)
        slope = (-.235 * edge.normalized()).lerp(slope * .87, blend)
        height = min(height * .87, 4.4, edge.length * .25)
        values[i] = (height / 1000, Vector((-1., *slope)).normalized())
    return values
