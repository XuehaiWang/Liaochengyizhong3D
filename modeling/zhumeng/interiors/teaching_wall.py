"""教学墙与讲台。"""
from math import pi
from .settings import WOOD, EDGE, METAL, DARK, PAPER, INK, BOARD
from . import stationery


def _teaching_wall(b, rng):
    # 留出墨绿色主板，网页可在 x=.25 的平面添加手写字。
    b.box("boardback", .166, 1.73, 4, .085, 1.394, 5.62, DARK)
    for z, width, color in ((1.759, 1.014, "#1A4C41"), (4, 3.452, BOARD), (6.241, 1.014, "#1C5147")):
        b.box("chalkboard", .222, 1.73, z, .04, 1.27, width, color)
    for z in (1.212, 2.270, 5.730, 6.788):
        b.box("rail", .233, 1.73, z, .046, 1.35, .027, "#A1ACA4")
    for y in (1.064, 2.396):
        b.box("rail", .233, y, 4, .054, .042, 5.61, "#BCC4BB")
    b.box("chalktray", .277, 1.014, 4, .145, .035, 5.67, METAL)
    b.box("traylip", .344, 1.034, 4, .012, .035, 5.67, "#91A59D")
    # 黑板、板书和凸出的粉笔槽共用墙面到槽口的轮廓，避免近裁剪面切入板书。
    b.block(.235, 4, .23, 5.67)
    for z in (1.59, 5.52):
        b.box("eraserbase", .283, 1.042, z, .074, .021, .161, DARK)
        b.box("eraser", .283, 1.067, z, .067, .032, .158, WOOD, bevel=.006)
    for i in range(10):
        z = 2.08+i*.138
        b.rod("chalk", (.28, 1.042, z), (.275, 1.042, z+.071), .008,
              (PAPER, PAPER, "#F4B1A2", "#F9DC70")[i % 4], sides=5)
    b.box("pelmet", .222, 2.435, 4, .102, .133, 5.66, "#DDCC94", bevel=.009)
    b.box("rail", .234, 1.714, 1.18, .074, 1.334, .134, "#DDD09C")
    for z in (2.41, 5.59):
        for side in (-1, 1):
            b.rod("suspension", (1.024, 2.936, z+side*.611),
                  (1.024, 3.52, z+side*.611), .007, '#DAD9D0')
        b.box("board lamp", 1.024, 2.919, z, .134, .108, 1.774, '#DDDDD8', bevel=.018)
        b.box("reflector", .983, 2.86, z, .057, .016, 1.709, '#FFFDEA')
    # 示意讲桌在粉笔槽与第一排之间留出双向通道，讲桌阴影见 classroom.js。
    x = 1.32
    b.box("consolebase", x, .06, 4, .66, .12, 1.572, "#80827D")
    b.box("lectern", x, .526, 4, .595, .816, 1.48, "#D0C9B6")
    b.box("lecturepanel", x+.318, .565, 4, .04, .633, 1.204, "#DDE0D2")
    b.box("lecterntop", x, .965, 4, .71, .071, 1.65, "#B48858", bevel=.015, solid=True)
    b.box("rim", x+.329, 1.025, 4, .043, .078, 1.64, "#B68958", bevel=.007)
    for z in (3.288, 4.712):
        b.box("silvertrim", x+.306, .526, z, .022, .816, .027, "#D4BA8B")
    b.box("monitorfoot", x+.022, 1.018, 3.568, .179, .035, .315, DARK)
    b.box("monitorarm", x+.024, 1.113, 3.568, .038, .182, .047, DARK)
    b.box("monitor", x+.025, 1.244, 3.568, .046, .272, .485, INK, bevel=.009)
    b.box("display", x, 1.244, 3.568, .007, .237, .443, "#3C5C67")
    # 讲义朝向老师，讲桌一角放木制粉笔盒、板擦和几册教辅。
    with b.finish('paper'):
        stationery.pile(b, rng, (x+.081, 1.001, 4.48), 3, notebook=True, facing=pi)
        stationery.spread(b, stationery.frame(x-.17, 1.001, 4.09, pi-.054), 6, .33, .24, True)
        stationery.pen(b, rng, stationery.frame(x-.157, 1.001, 4.308, .23), '#A53A32')
    b.box('chalk caddy', x+.15, 1.048, 3.32, .227, .094, .136, '#B28955', bevel=.006)
    b.box('chalk caddy lining', x+.15, 1.095, 3.32, .21, .003, .119, '#634637')
    for i in range(4):
        b.box('board eraser', x+.073+i*.048, 1.129, 3.32, .038, .079, .097,
              ('#61816B', '#859879')[i%2], bevel=.006)
        b.box('felt', x+.053+i*.048, 1.129, 3.32, .008, .074, .093, '#434744')
    b.rod("micstem", (x+.285, 1.001, 4.04), (x+.174, 1.316, 4.04), .009, DARK)
    b.rod("mic", (x+.186, 1.316, 4.04), (x+.094, 1.341, 4.04), .024, INK)
