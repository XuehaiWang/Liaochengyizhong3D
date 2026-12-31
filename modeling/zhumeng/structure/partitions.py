"""房间楼板、隔墙和灯具。"""
from .settings import CHALK, TRIM, METAL, STONE


def strip_light(b, x, z, width=1.34, y=3.39):
    for s in (-1, 1):
        b.rod('suspension', (x+width*.32*s, y, z), (x+width*.32*s, 3.515, z), .009, METAL)
    b.box('lamp', x, y, z, width, .073, .245, '#9ba7a2')
    with b.finish('light'):
        for s in (-1, 1):
            b.box('tube', x, y-.047, z+s*.051, width-.062, .026, .062, '#fffdeb')


def room_deck(b, tiled=False):
    with b.finish('tile' if tiled else 'floor'):
        b.box('slab', 5, -.0999, 3.957, 10, .20, 7.914, '#d3dddb' if tiled else '#d7cfbd')
    with b.finish('plaster'):
        b.box('ceiling', 5, 3.547, 4, 10, .058, 8, '#f6f3e9')
    for x in (1.74, 5, 8.26):
        for z in (2.15, 5.92):
            strip_light(b, x, z)
    for x in (.36, 9.64):
        b.box('beam', x, 3.435, 4, .52, .17, 8, '#f7f4e9')


def partitions(b, wet=False, width=10, *, start=0):
    for x in (.054, width-.054):
        sign = 1 if x < width/2 else -1
        with b.finish('plaster'):
            b.box('side', x, 1.775, 4+start/2, .108, 3.55, 8-start, CHALK)
        b.block(x, 4, .108, 8)
        if wet:
            continue
        with b.finish('dado'):
            b.box('wainscot', x+sign*.058, .569, 4, .012, 1.126, 8, '#979892')
        b.box('base', x+sign*.064, .065, 4, .018, .13, 8, STONE)
        b.box('line', x+sign*.064, 1.139, 4, .016, .032, 8, TRIM)
