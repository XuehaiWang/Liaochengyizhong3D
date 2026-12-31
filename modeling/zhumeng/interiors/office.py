"""教师办公室、书架及陈设组合。"""
from random import Random
from .settings import WOOD, EDGE, METAL, DARK, PAPER, INK, COVERS
from .books import _books
from .equipment import _clock
from .decor import _curtains, _pinboard
from .workstation import _workstation


def _shelf(b, rng, x, z, facing):
    b.box("caseback", x, 1.106, z, .057, 2.212, 1.13, EDGE)
    cx = x+.184*facing
    for side in (-1, 1):
        b.box("upright", cx, 1.106, z+side*.556, .391, 2.212, .026, EDGE)
        b.box("cupboard", cx, .368, z+side*.272, .38, .66, .532, WOOD)
        b.box("knob", cx+.209*facing, .401, z+side*.067, .04, .128, .02, DARK)
    for level in range(5):
        base = .718+level*.37
        b.box("shelf", cx, base, z, .393, .032, 1.10, "#C9935B")
        if level == 4:
            break
        for i in range(rng.randint(7, 15)):
            h = rng.choice((.225, .277, .296, .318))
            dz = z-.501+i*.068
            b.box("folder", cx, base+.016+h/2, dz, .286, h, .063, rng.choice(COVERS))
            b.box("tag", cx+.145*facing, base+.11, dz, .007, .095, .043, PAPER)
    b.block(cx, z, .406, 1.129)


def office(b):
    """八个工位分两岛布置，窗侧设置会客和打印区。"""
    rng = Random(20200910)
    _curtains(b)
    _clock(b, 2.82, 4)
    for x in (3.057, 6.943):
        for z in (2.057, 3.467):
            b.box("divider", x, .713, z, .034, 1.393, 1.403, "#769993")
            b.box("dividertrim", x, 1.411, z, .047, .029, 1.403, METAL)
            for side in (-1, 1):
                _workstation(b, rng, x, z, side)
        b.block(x, 2.762, 2.55, 2.814)
    for z in (1.737, 2.894, 4.051):
        _shelf(b, rng, .153, z, 1)
        _shelf(b, rng, 9.847, z, -1)
    _pinboard(b, 9.82, 1.959, 6.166, 2.367, -1)
    b.box("sideboard", 9.526, .409, 6.209, .679, .807, 2.007, EDGE)
    b.block(9.444, 6.209, .844, 2.078)
    b.box("countertop", 9.498, .842, 6.209, .742, .056, 2.078, WOOD)
    b.box("copier", 9.466, 1.016, 6.562, .57, .292, .68, "#C6CFCA", bevel=.028)
    b.box("output", 9.153, 1.016, 6.562, .163, .105, .49, DARK)
    b.box("copies", 9.169, 1.086, 6.562, .28, .038, .324, PAPER)
    b.box("scanner", 9.466, 1.202, 6.562, .592, .085, .696, "#EBE9DF", bevel=.018)
    for z in (5.52, 5.829):
        _books(b, rng, 9.515, .87, z, 6)
    for side in (-1, 1):
        b.box("arm", .635, .349, 6.254+side*.976, .896, .691, .166, INK, bevel=.041)
        b.box("cushion", .68, .35, 6.254+side*.449, .724, .204, .884, DARK, bevel=.048)
    b.box("sofaback", .301, .514, 6.254, .246, .98, 1.952, INK, bevel=.054)
    b.box("sofabottom", .63, .145, 6.254, .821, .254, 1.94, INK)
    b.block(.635, 6.254, .902, 2.123)
    b.box("teatable", 1.882, .415, 6.254, .746, .066, 1.363, WOOD, bevel=.018, solid=True)
    for dx in (-.31, .31):
        for dz in (-.622, .622):
            b.box("tealeg", 1.882+dx, .197, 6.254+dz, .065, .39, .065, EDGE)
    _books(b, rng, 1.813, .448, 6.629, 3)
