"""教室陈设组合。"""
from random import Random
from .settings import WOOD, EDGE, METAL, DARK, INK, BOARD, ROWS_X, DESK_PAIRS_Z
from .decor import _curtains, _pinboard
from .teaching_wall import _teaching_wall
from .desks import _student


def classroom(b):
    """七排六列。讲台前后、窗侧以及两条中间过道均可通行。"""
    rng = Random(20190901)
    _teaching_wall(b, rng)
    # 2024 年老校区公开课配图可见灰色墙裙和面向学生、在黑板左边的显示屏。
    # 所属教室不确定，这些覆盖层和桌椅共用“陈设示意”开关。
    with b.finish("dado"):
        for wall in (.137, 9.863):
            b.box("wainscot", wall, .59, 4, .018, 1.106, 7.79, "#9C9C98")
        for a, c in ((0, .69), (2.12, 7.88), (9.31, 10)):
            b.box("wainscot", (a+c)/2, .59, .142, c-a, 1.105, .019, "#9C9C98")
    b.box("tv case", .316, 1.794, 6.66, .127, 1.332, 2.23, INK, bevel=.024)
    b.box("tv frame", .386, 1.794, 6.66, .021, 1.238, 2.135, "#DEEAF2")
    b.box("stand", .237, .708, 6.66, .171, 1.352, .221, METAL)
    b.box("ceiling speaker", .308, 3.094, 4, .227, .421, .897, INK, bevel=.016)
    b.block( .297, 6.66, .352, 2.27)
    _curtains(b)
    for row, x in enumerate(ROWS_X):
        for pair, middle in enumerate(DESK_PAIRS_Z):
            for i in (0, 1):
                _student(b, rng, x, middle+(i-.5)*.613, row*6+pair*2+i)
    x1, x2 = ROWS_X[0]-.216, ROWS_X[-1]+.586
    for middle in DESK_PAIRS_Z:
        b.block((x1+x2)/2, middle, x2-x1, 1.214)

    # 教室后方黑板报与值日角
    b.box("rearframe", 9.815, 1.795, 4.21, .073, 1.408, 4.15, EDGE)
    b.box("rearboard", 9.767, 1.795, 4.21, .024, 1.32, 4.06, BOARD)
    _pinboard(b, 9.821, 1.795, 1.22, 1.553, -1)
    b.block(9.81, 3.365, .12, 5.85)
    for i in (0, 1, 2):
        z = 6.64+i*.26
        b.rod("broomstick", (9.565, .162, z), (9.803, 1.486, z), .019, WOOD)
        b.box("broom", 9.565, .092, z, .088, .184, .232, METAL)
        b.box("brush", 9.565, .046, z, .108, .092, .235, "#B19A66")
    b.rod("bucket", (9.369, .008, 7.26), (9.369, .338, 7.26), .172, "#6A8DAA", sides=14)
    b.rod("bucketrim", (9.369, .338, 7.26), (9.369, .363, 7.26), .18, DARK, sides=14)
    b.block(9.49, 6.994, .63, 1.03)
