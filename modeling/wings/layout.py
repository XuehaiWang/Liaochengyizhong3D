"""Old campus, 2025. The charts establish relative order, not surveyed dimensions.
The walkable links are estimates based on the aerial footprint. See docs/evidence.
"""
from math import pi
from zhumeng.services.corridor_kit import drinking_station, emergency
from . import shapes as s
from . import yuanmeng, zhuimeng
from .structure import structure


# 柜体贴北墙，饮水牌随柜体放置，不占电梯或卫生间入口。
WATER = {'yuanmeng': (31., 9.59), 'zhuimeng': (66.72, 10.34)}


def layout(name):
    right = name == 'yuanmeng'
    zones, signs = [], []
    wing = yuanmeng if right else zhuimeng
    w, d = wing.SIZE
    floors = list(range(4))
    accent = wing.ACCENT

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

    wing.arrange(zone, sign, rooms)
    x, z = WATER[name]
    sign('water', '免费饮水处', x, 1.389, z+.274)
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
    wing = yuanmeng if right else zhuimeng
    wing.facade(b, floor, w, d, accent)
    drinking_station(b, *WATER[plan['id']])
    emergency(b, 39 if right else 70, 9.56 if right else 10.31)
