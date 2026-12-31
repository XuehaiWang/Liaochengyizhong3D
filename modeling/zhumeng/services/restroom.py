"""卫生间墙砖与洁具布置。"""
from math import ceil
from .settings import STEEL, DARK
from .vanity import _vanity
from .stalls import _stalls
from .fixtures import _urinals, _utility_sink


def _tile_walls(b, stripe):
    """横向瓷砖带和勾缝。靠走廊一侧避开门洞。"""
    def facing(axis, plane, a, c, height=2.40):
        def piece(name, u, y, w, h, d, color):
            if axis == "x":
                b.box(name, plane, y, u, d, h, w, color)
            else:
                b.box(name, u, y, plane, w, h, d, color)

        mid, length = (a + c) / 2, c - a
        piece("wall_tile", mid, height / 2, length, height, 0.044, "#E4E9E4")
        piece("skirting", mid, 0.078, length, 0.15, 0.055, "#829891")
        piece("stripe", mid, 0.76, length, 0.127, 0.05, stripe)
        piece("border", mid, 2.27, length, 0.053, 0.054, stripe)
        for j in range(1, ceil(height / 0.30)):
            piece("tile_joint", mid, j * 0.30, length, 0.009, 0.048, "#BBCBC3")
        for j in range(1, ceil(length / 0.60)):
            piece("tile_joint", a + j * 0.60, height / 2, 0.009, height, 0.047, "#BBCBC3")

    for wall in (0.129, 4.871):
        facing("x", wall, 0.13, 7.80)
    for a, c in ((0.13, 0.72), (2.08, 4.87)):
        facing("z", 0.129, a, c)
    facing("z", 7.8, 0.13, 4.87)


def compact_restroom(b, male):
    """5 × 8 米示意开间。入口中心 x=1.4，走廊 z=0，右排隔间。"""
    panel = "#659591" if male else "#B77F72"
    with b.finish("tile"):
        _tile_walls(b, panel)
    b.box("privacy", 2.482, 1.196, 0.653, 0.127, 2.392, 1.026,
          "#D8E2D9", solid=True)
    b.box("privacy_end", 2.482, 1.21, 1.173, 0.146, 2.42, 0.054, DARK)
    b.box("privacy_band", 2.482, 0.766, 0.653, 0.14, 0.154, 1.026, panel)
    b.box("privacy_top", 2.482, 2.398, 0.653, 0.151, 0.044, 1.044, STEEL)
    b.box("privacy_return", 3.677, 1.021, 1.168, 2.287, 2.042, 0.045,
          "#D8E2D9", solid=True)
    with b.finish("tile"):
        _vanity(b, panel)
        _utility_sink(b)
    _stalls(b, 3 if male else 5, panel)
    if male:
        _urinals(b, panel)
    for x, z in ((1.513, 1.732), (1.827, 6.889)):
        b.box("floor_drain", x, 0.009, z, 0.22, 0.014, 0.22, STEEL)
        for j in range(-3, 4):
            b.box("grate", x + j * 0.025, 0.018, z, 0.012, 0.005, 0.177, DARK)
