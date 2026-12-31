"""梯段、平台及上下楼层衔接。"""
from .settings import (
    STORY, FRONT, TURN, END, FLIGHTS, STEPS, CERAMIC, STONE, INSET, FRONT_RAIL, TURN_RAIL,
    GUARDS,
)
from .railings import _rail


def _flight(b, index):
    """两段归属于各自楼梯的下层，上一层只补前平台，避免重面。"""
    left, right = FLIGHTS[index]
    x, width = (left + right) / 2, right - left
    direction = 1 if index == 0 else -1
    start, end = (FRONT, TURN) if index == 0 else (TURN, FRONT)
    run = (TURN - FRONT) / STEPS
    rise = STORY / (2 * STEPS)
    base = index * STORY / 2
    b.sloping_slab("soffit", x, width-.006, (start, base-.012),
                   (end, base+STORY/2-.012), .19, "#DDDACE")
    for i in range(STEPS):
        edge = start + direction * i * run
        y = base + (i + 1) * rise
        z = edge + direction * run * 0.5
        b.box("concrete", x, y-.104, z, width, .154, run, "#CBC7BA")
        b.box("tread", x, y - 0.014, z, width + 0.018, 0.028, run, "#E2DECF")
        b.box("nosing", x, y - 0.012, edge - direction * 0.008,
              width + 0.018, 0.031, 0.016, "#BDB5A1")
        stripe = "#DCA949" if i in (0, STEPS - 1) else "#696F66"
        b.box("grip", x, y + 0.002, edge + direction * 0.04,
              width - 0.22, 0.004, 0.041, stripe)
        b.box("grip_inlay", x, y + .002, edge + direction * .082,
              width - .22, .004, .013, "#918B7C")
        b.box("tread_seam", x, y + 0.001, z + direction * 0.035,
              0.007, 0.002, run - 0.075, "#B4AC9C")
    for u in GUARDS[index]:
        _rail(b, (u, base, start-direction*INSET), (u, base+STORY/2, end+direction*INSET),
              ends=(False, False))


def staircase(b, top=False, bottom=False):
    """四层楼梯间。按正面入楼梯间时的朝向，从右段上行，在后平台折返。"""
    left, right = FLIGHTS[0][0], FLIGHTS[1][1]
    (a0, c0), (a1, c1) = GUARDS
    mid = STORY / 2

    def front_rail(a, c, own=True):
        _rail(b, (a, 0, FRONT_RAIL), (c, 0, FRONT_RAIL), ends=(own, own))
        # 楼层平台用常规碰撞，斜段和转角平台则由 BuildingWalk.height 接管。
        b.block((a+c)/2, FRONT_RAIL, c-a, .088)

    # 首层大厅已有地板，其他楼层要补楼梯间开洞内的平台。
    if not bottom:
        b.box("landing", 5, -0.106, FRONT / 2, 9.8, 0.212, FRONT, STONE)
    for i, (a, c) in enumerate(FLIGHTS):
        if (i == 0 and top) or (i == 1 and bottom):
            front_rail(*GUARDS[i], own=False)
        else:
            b.box("warning", (a + c) / 2, 0.008, FRONT - 0.245,
                  c - a - 0.17, 0.01, 0.165, "#C8A153")
            for j in range(3):
                b.box("grip", (a + c) / 2, 0.015, FRONT - 0.30 + 0.055 * j,
                      c - a - 0.23, 0.005, 0.014, "#E9C975")

    for a, c in ((.185, a0), (c0, a1), (c1, 9.815)):
        front_rail(a, c)
    if top:
        return

    b.box("turn", 5, mid - 0.109, (TURN + END) / 2,
          right - left, 0.218, END - TURN, STONE)
    for u in (a0, c1):
        _rail(b, (u, mid, TURN_RAIL), (u, mid, END-.14), ends=(True, False))
    _rail(b, (a0, mid, END-.14), (c1, mid, END-.14))
    _rail(b, (c0, mid, TURN_RAIL), (a1, mid, TURN_RAIL))
    for i in range(2):
        _flight(b, i)
    for u in (3.77, 5.0, 6.23):
        b.box("tile_joint", u, mid + 0.001, (TURN + END) / 2,
              0.008, 0.002, END - TURN, "#B0AC9F")
    # 转角平台下的灯箱只对下一层楼梯可见。
    if not bottom:
        with b.finish("light"):
            b.box("landing_light", 5, mid - 0.25, 6.77, 1.47, 0.072, 0.22, CERAMIC)
