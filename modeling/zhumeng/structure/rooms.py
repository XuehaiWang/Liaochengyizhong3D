"""标准教室及楼层端部房间组装。"""
from .settings import CHALK, TRIM, METAL, LEVEL
from .partitions import strip_light, room_deck, partitions
from .hall_wall import hall_wall


def room_frame(b, *, glazed_hall=False):
    # 侧墙止于走廊墙内表面。两面墙的碰撞区域仍连续。
    partitions(b, start=.108)
    room_deck(b)
    hall_wall(b, glazed=glazed_hall)


def endcap(b, north, wet):
    """五米端跨。未经核实的端跨只建外围。"""
    with b.finish('floor' if not wet else 'tile'):
        b.box('ground', 2.5, -.1, 4, 5, .2, 8, '#dadacf')
    b.box('soffit', 2.5, 3.55, 4, 5, .072, 8, CHALK)
    partitions(b, True, 5)
    if wet:
        hall_wall(b, True, 5)
        for z in (2.1, 5.9):
            strip_light(b, 2.5, z)
    else:
        b.box('closed', 2.5, 1.76, 0, 5, 3.52, .21, CHALK, solid=True)
        with b.finish('dado'):
            b.box('skirt', 2.5, .54, -.11, 5, 1.08, .025, '#999894')
        b.box('base', 2.5, .068, -.129, 5, .136, .019, '#623e35')
        b.box('cap', 2.5, 1.09, -.121, 5, .04, .021, '#767870')
    with b.finish('mosaic'):
        b.box('end', 2.5, 1.86, 7.916, 5, LEVEL, .168, '#eeeade', solid=True)
    if north:
        if wet:
            for i in range(10):
                b.box('vent', 2.5, 2.45+.043*i, 7.798, .60, .025, .064, METAL)
    else:
        b.box('window', 2.5, 1.97, 8.031, 2.45, 2.06, .11, TRIM)
        for s in (-1,1):
            b.box('glass', 2.5+s*.59, 1.97, 8.092, 1.11, 1.92, .022, '#7a989e')
