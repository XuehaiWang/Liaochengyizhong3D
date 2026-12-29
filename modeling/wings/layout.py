"""Old campus, 2025. The charts establish relative order, not surveyed dimensions.
The walkable links are estimates based on the aerial footprint. See docs/evidence.
"""
from math import pi
from . import shapes as s


def layout(name):
    right = name == 'yuanmeng'
    zones, signs = [], []
    w, d = (58.25, 33.7) if right else (72.15, 14.4)
    floors = list(range(4))
    accent = '#9d7560' if right else '#536f69'

    def zone(kind, label, a, b, c, e, levels=floors):
        zones.append(dict(kind=kind, label=label, rect=[a, b, c, e], floors=levels))

    def sign(kind, label, x, height, z, angle=0, levels=floors):
        for i in levels:
            signs.append(dict(kind=kind, label=label, x=round(x, 4), z=round(z, 4),
                              y=round(s.BASE+i*s.RISE+height, 4), angle=angle, floor=i+1))

    def rooms(a, b, width, e, count):
        for i in range(count):
            x = round(a+i*width, 3)
            zone('room', '教室', x, b, round(x+width, 3), e)
            sign('room', '教室', x+width*.757, 1.934, e+(e-b)*.014)

    if right:
        zone('wc', '卫生间', 0, 0, 9, 9.55)
        rooms(9, 0, 10, 9.55, 2)
        zone('unknown', '待核', 29, 0, 44.25, 9.55)
        zone('lobby', '东北门厅', 44.25, 0, w, 9.55, [0])
        zone('lobby', '东北端', 44.25, 0, w, 9.55, [1, 2, 3])
        zone('hall', '北翼南廊', 0, 9.55, w, 13)
        zone('link', '西侧通道', 0, 13, 15.7, 20.3)
        zone('court', '天井', 15.7, 13, 46.05, 20.3)
        zone('link', '东侧通道', 46.05, 13, w, 20.3, [1, 2, 3])
        zone('court', '室外', 46.05, 13, w, 20.3, [0])
        zone('link', '西侧通道', 0, 20.3, 4, 29.78)
        rooms(4, 20.30, 10.10, 29.78, 4)
        zone('lift', '电梯', 44.4, 20.3, 48.25, 29.78)
        zone('link', '东端', 48.25, 20.3, w, 29.78)
        zone('hall', '南翼南廊', 0, 29.78, w, d)
        sign('floor', '北翼', 44.36, 1.73, 8.47, pi/2)
        sign('floor', '南翼', 48.36, 1.73, 28.82, pi/2)
        sign('direction', '←  南翼教室', .21, 1.93, 11.24, pi/2)
        sign('direction', '北翼教室  →', w-6.38, 1.98, 12.79, pi, [0])
        sign('direction', '北翼  ·  门厅  →', .21, 1.93, 31.77, pi/2, [0])
        sign('direction', '北翼  →', .21, 1.93, 31.77, pi/2, [1, 2, 3])
        sign('direction', '←  教室  ·  卫生间', 42, 2.29, 9.563)
        sign('direction', '← 南翼    北翼 →', .21, 1.93, 16.71, pi/2)
    else:
        zone('lobby', '西北门厅', 0, 0, 12.7, 10.3, [0])
        zone('lobby', '西端', 0, 0, 12.7, 10.3, [1, 2, 3])
        rooms(12.7, 0, 9, 10.3, 5)
        zone('lift', '电梯', 57.7, 0, 61.15, 10.3)
        zone('wc', '卫生间', 61.15, 0, 65.25, 10.3)
        zone('unknown', '待核', 65.25, 0, w, 10.3)
        zone('hall', '南走廊', 0, 10.3, w, d)
        sign('floor', '南廊', 12.69, 1.73, 9.08, -pi/2)
        sign('direction', '←  教室  ·  电梯', 5.53, 2.05, d-.21, pi)
        sign('direction', '←  教室', 68.31, 2.05, 10.31)
        sign('direction', '门厅  →', .21, 1.96, 12.11, pi/2, [0])
    for item in zones:
        kind = item['kind']
        if kind in ('lift', 'wc'):
            a, _, c, z = item['rect']
            sign(kind, item['label'], (a+c)/2, 2.89 if kind=='lift' else 2.701, z+.014)

    return dict(id=name, name='圆梦楼' if right else '追梦楼', size=[w, d],
                doors=[[w-3.69 if right else 3.69, -.367, pi, .95],
                       [w+.367 if right else -.367, 3.69, pi/2 if right else -pi/2, .95]],
                zones=zones, signs=signs, accent=accent, base=s.BASE, level=s.RISE, levels=4)


def interior(b, plan, floor):
    w, d = plan['size']
    right = plan['id'] == 'yuanmeng'
    accent = plan['accent']
    for zone in plan['zones']:
        if floor not in zone['floors']:
            continue
        a, z, c, e = zone['rect']
        k = zone['kind']
        if k in ('hall', 'lobby', 'link'):
            s.deck(b, a, z, c, e, accent)
        if k == 'lobby':
            s.front(b, w, right, (c-a, e), not floor)
            if not floor:
                # 室外围护模型中的角柱在室内占半根柱宽。
                b.block(w if right else 0, 0, 1.39, 1.39)
            # Keep door thresholds and trim separate from the original outdoor portico.
            jamb = a if right else c
            if right:
                s.wall(b, 0, e, jamb, False)
            s.notice(b, jamb+(.11 if right else 0), 4.95, 1 if right else -1, accent)
        if k in ('wc', 'lift', 'unknown'):
            s.amenity(b, k, (a+c)/2, e, c-a, accent)
    if not right:
        s.wall(b, 10.30, d, .10, False)
        s.wall(b, 0, d, w-.10, False)
        s.window_row(b, 0, d, w+.03, 4, True)
        s.wall(b, 57.7, w, .10)
        s.window_row(b, 57.7, w, -.03, 4)
        s.wall(b, 0, 12.7, d-.10)
        s.wall(b, 61.45, w, d-.10)
        s.balcony(b, 12.7, 61.45, d-.22, 7, accent)
        return
    s.wall(b, 0, d, .10, False)
    s.window_row(b, 0, d, -.03, 9, True)
    for a, c, n in ((0, 9, 2), (29, 44.25, 4)):
        s.wall(b, a, c, .10)
        s.window_row(b, a, c, -.03, n)
    s.wall(b, 44.4, 48.25, 20.4)
    s.wall(b, 20.3, 29.78, 48.25, False)
    s.balcony(b, 15.7, 46.05, 12.79, 5, accent)
    s.balcony(b, 13, 20.3, 15.49, 2, accent, False)
    # Preserve the existing outdoor passage from the avenue into the courtyard.
    if not floor:
        s.wall(b, 46.05, w, 12.90)
        s.wall(b, 48.25, w, 20.40)
        s.wall(b, 9.55, 13, w-.10, False)
        s.wall(b, 20.3, d, w-.10, False)
        for a, c, n in [(9.55, 13, 1), (20.3, d, 4)]:
            s.window_row(b, a, c, w+.03, n, True)
        for z in (13.7125, 19.5875):
            s.panel(b, (w+46.05)/2, z, w-46.05, 1.425)
            b.box('base', (w+46.05)/2, -.267, z, w-46.05, .54, 1.425, s.STONE)
    else:
        s.balcony(b, 13, 20.3, 46.26, 2, accent, False)
        s.wall(b, 9.55, d, w-.10, False)
        s.window_row(b, 9.55, d, w+.03, 6, True)
    s.wall(b, 0, 2.4, d-.10)
    s.wall(b, 46, w, d-.10)
    s.window_row(b, 46, w, d+.03, 3)
    s.balcony(b, 2.4, 46, d-.22, 6, accent)


def structure(b, plan):
    """屋顶和基座分段留出圆梦楼天井。基座不覆盖地面层室外通道。"""
    w, d = plan['size']
    pieces = [(0, 0, w, d)] if plan['id']=='zhuimeng' else [
        (0, 0, w, 13), (0, 13, 15.7, 20.3), (0, 20.3, w, d), (46.05, 13, w, 20.3)]
    for a, z, c, e in pieces:
        x, mid, width, depth = (a+c)/2, (z+e)/2, c-a, e-z
        if a != 46.05:
            b.box('basement', x, -.383, mid, width+.02, .437, depth+.02, '#999992')
        b.box('roof', x, s.RISE*4-.086, mid, width+.1, .236, depth+.1, '#cec6b5')
        for i in range(1, 5):
            # Narrow edge bands, also closing seams over unmodelled rooms.
            y = s.RISE*i-.145
            for side in (-1, 1):
                b.box('belt', x+side*width/2, y, mid, .25, .29, depth+.08, s.TILE)
                b.box('belt', x, y, mid+side*depth/2, width+.26, .29, .25, s.TILE)
    for x in (0, w):
        b.box('parapet', x, s.RISE*4+.169, d/2, .321, .454, d, s.PALE)
    if len(pieces)>1:
        for z in (13, 20.3):
            b.box('parapet', 30.875, s.RISE*4+.165, z, 30.35, .451, .288, s.PALE)
        for x in (15.7, 46.05):
            b.box('parapet', x, s.RISE*4+.165, 16.65, .296, .451, 7.31, s.PALE)
