"""外墙和室内各部件装配顺序。"""
from kit import B, layer, slab
from .settings import x, y, WEST, SOUTH
from .walls import wall
from .enclosure import enclosure
from .duty import duty
from .columns import columns


def masonry():
    layer('10_Gatehouse')
    wall(False,WEST,y,y+B['depth'])
    wall(True,SOUTH,x,x+B['width'])
    # Retain the blind elevations. Only the photographed faces are opened.
    slab('brick',x+.129,x+B['width'],y+B['depth']-.125,y+B['depth'],2.316,2.32)
    slab('brick',x+B['width']-.114,x+B['width'],y+.133,y+B['depth']-.126,2.316,2.32)
    slab('pointing',x+.137,x+B['width']-.123,y+.137,y+B['depth']-.13,.015,.025)
    columns()
    enclosure()
    duty()
