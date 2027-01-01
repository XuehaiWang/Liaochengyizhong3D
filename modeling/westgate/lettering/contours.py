"""西门校名的笔画轮廓、透视校正和三角剖分。"""
import re
from mathutils import Vector
from mathutils.geometry import delaunay_2d_cdt
from name_paths import PATHS


# 以校徽中心为原点。沿砖缝估计墙面透视，远处每皮砖约 18 像素，近处约 31。
# 字间距来自同一个平面，不能逐字等宽。校徽直径、字厚和相机姿态都是估计值。
BADGE = Vector((1.37, 1.34))
BADGE_SCALE = .82


def rectify(x, y, letter):
    dx = x + (1660 if letter in '山東省聊城' else 2750) - 1780
    depth = 1 + .000309 * dx
    return Vector((dx / depth, (1106 - .0335 * dx - (y + 830)) / depth))


def curve(points, tolerance):
    """按弦高细分；直段只需终点。"""
    start, end = points[0], points[-1]
    span = end - start
    if all(abs(span.cross(p - start)) <= tolerance * span.length for p in points[1:-1]):
        yield end
        return
    left, right = [start], [end]
    while len(points) > 1:
        points = [(a + b) / 2 for a, b in zip(points, points[1:])]
        left.append(points[0])
        right.append(points[-1])
    yield from curve(left, tolerance)
    yield from curve(right[::-1], tolerance)


def outline(path, tolerance, letter):
    ring = []
    for op, args in re.findall(r'([MLQC])([0-9 ]+)', path):
        numbers = iter(map(int, args.split()))
        controls = [rectify(x, y, letter) for x, y in zip(numbers, numbers)]
        if op == 'M':
            ring.extend(controls)
        else:
            ring.extend(curve([ring[-1], *controls], tolerance))
    if len(ring) < 3:
        raise ValueError(f'字面轮廓缺少控制点 {path}')
    if ring[-1] == ring[0]:
        ring.pop()
    # CDT 的多边形内部在有向边的左侧；逆向时会错误填入笔画外面的三角形。
    if sum(a.cross(b) for a, b in zip(ring, ring[1:] + ring[:1])) < 0:
        ring.reverse()
    return ring


def shell(letter, tolerance, inserts=()):
    # 交叠的笔画取并集，不在交叉处堆叠金属片。空腔的边界与外边界方向相反。
    points, polygons = [], []
    raw_area = 0.
    for stroke in PATHS[letter]:
        ring = outline(stroke, tolerance, letter)
        polygons.append(list(range(len(points), len(points) + len(ring))))
        points.extend(ring)
        raw_area += sum((a - ring[0]).cross(b - ring[0]) for a, b in zip(ring, ring[1:]))
    points.extend(inserts)
    vertices, _, faces, _, _, owners = delaunay_2d_cdt(points, [], polygons, 0, .0001, True)
    front = [tuple(f) for f, ink in zip(faces, owners) if ink]
    if inserts:
        used = sorted({i for face in front for i in face})
        index = {old: new for new, old in enumerate(used)}
        vertices = [vertices[i] for i in used]
        front = [tuple(index[i] for i in f) for f in front]
    area = sum((vertices[j] - vertices[i]).cross(vertices[l] - vertices[i]) for i,j,l in front)
    if not 0 < area <= raw_area * 1.001:
        raise ValueError('合并后的金属字面超出原笔画，请检查轮廓方向与交点')
    boundary = set()
    for face in front:
        for a, b in zip(face, face[1:] + face[:1]):
            if (b, a) in boundary:
                boundary.remove((b, a))
            else:
                boundary.add((a, b))
    return vertices, front, sorted(boundary)


def wall(uv):
    u, v = uv
    return BADGE.x - u * .00568, BADGE.y + .00406 * v
