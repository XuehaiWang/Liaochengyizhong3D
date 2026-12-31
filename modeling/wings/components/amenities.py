"""卫生间门面与配套用房。"""
from .settings import BRONZE, INK, FRAME, SILVER, STONE
from .rooms import wall


def washroom_front(b, x, z, accent):
    """保留现有门扇和九道百叶，只表现外侧。"""
    b.box('frame bed', x, 1.233, z+.045, 1.532, 2.466, .128, '#293b39')
    for side in (-1, 1):
        b.box('jamb', x+side*.737, 1.198, z+.117, .076, 2.396, .094,
              FRAME, bevel=.006)
    b.box('lintel', x, 2.438, z+.117, 1.55, .084, .094, FRAME, bevel=.006)
    b.box('door', x, 1.19, z+.116, 1.361, 2.34, .046, '#91ada5', bevel=.007)
    b.box('inset trim', x, 1.521, z+.139, .992, 1.485, .01, '#69867d')
    b.box('inset', x, 1.521, z+.145, .966, 1.459, .01, '#afc6bb', bevel=.004)
    b.box('vent surround', x, .407, z+.143, 1.15, .49, .018, FRAME)
    b.box('vent recess', x, .407, z+.153, 1.106, .446, .008, '#263937')
    for i in range(9):
        height = .211+i*.049
        b.box('louver', x, height, z+.165, 1.111, .026, .02, accent)
        b.box('louver lip', x, height+.011, z+.176, 1.111, .006, .005, '#abc2b4')
    b.box('lever plate', x+.542, 1.052, z+.149, .073, .171, .021, INK, bevel=.005)
    with b.finish('metal'):
        b.rod('lever spindle', (x+.542, 1.096, z+.158), (x+.542, 1.096, z+.21),
              .024, SILVER, sides=12)
        b.box('lever', x+.477, 1.096, z+.213, .18, .035, .036, '#c2c6bb', bevel=.009)
        b.box('sill', x, .009, z+.144, 1.402, .018, .187, STONE, bevel=.004)
    b.rod('lock', (x+.542, 1.014, z+.159), (x+.542, 1.014, z+.167), .015, BRONZE)
    b.block(x, z+.08, 1.562, .205)
    b.block(x+.477, z+.20, .18, .062)


def amenity(b,kind,x,z,width,accent):
    """保留走廊侧实墙。门面作为独立构件逐层放置，未知隔间不填充。"""
    wall(b,x-width/2,x+width/2,z-.102)
    if kind=='unknown':
        # 考场图有斜线或留白的区域，只表现不可穿过的墙面。
        b.box('dado',x,.578,z+.01,width,.91,.047,accent)
        b.box('cap',x,1.06,z+.014,width,.055,.071,STONE)
