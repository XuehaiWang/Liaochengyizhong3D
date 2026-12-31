"""电梯门和呼叫面板。"""
from .settings import BRONZE, INK, SILVER, CHARCOAL


def call_panel(b, x, z):
    """走廊侧的呼梯面板示意。箭头仅作图案，不表示楼层或运行状态。"""
    b.box('call plate shadow', x, 1.22, z+.012, .235, .582, .039, INK)
    with b.finish('metal'):
        b.box('call plate', x, 1.22, z+.038, .22, .57, .035, '#8f9996', bevel=.008)
    b.box('button panel', x, 1.22, z+.057, .174, .419, .012, '#34403f')
    for sign in (-1, 1):
        h = 1.22 + sign*.10
        b.rod('fastener', (x, 1.22+sign*.249, z+.054),
              (x, 1.22+sign*.249, z+.058), .009, CHARCOAL)
        b.rod('button bezel', (x, h, z+.062), (x, h, z+.078), .062, BRONZE, sides=16)
        with b.finish('metal'):
            b.rod('button', (x, h, z+.077), (x, h, z+.084), .049, '#dedfd3', sides=16)
        for side in (-1, 1):
            b.rod('chevron', (x+side*.025, h-sign*.011, z+.085),
                  (x, h+sign*.015, z+.085), .005, '#273a38', sides=6)
    b.block(x, z+.045, .235, .09)


def lift_front(b, x, z):
    """石材门套内的双扇门。收口、门缝和导轨均属示意。"""
    # 背衬在两边各退 12 毫米，和立框侧面错开，避免斜看时共面闪烁。
    b.box('frame bed', x, 1.343, z+.035, 2.21, 2.686, .115, '#524d49')
    b.box('lintel', x, 2.56, z+.117, 2.234, .29, .113, '#918778', bevel=.012)
    for side in (-1, 1):
        b.box('jamb', x+side*1.0235, 1.2025, z+.117, .187, 2.405, .113,
              '#897f73', bevel=.012)
    b.box('reveal', x, 1.205, z+.10, 1.862, 2.41, .046, '#2a3736')
    with b.finish('metal'):
        for side in (-1, 1):
            b.box('leaf', x+side*.424, 1.166, z+.13, .831, 2.27, .048,
                  '#b5bfbe' if side < 0 else '#aab5b6', bevel=.008)
            b.box('rail', x+side*.882, 1.17, z+.154, .077, 2.34, .08,
                  '#c7c9c2', bevel=.006)
        b.box('head rail', x, 2.364, z+.154, 1.842, .067, .08, SILVER, bevel=.006)
        b.box('sill', x, .013, z+.169, 1.862, .026, .315, SILVER, bevel=.005)
    # 胶边齐门面，避免斜看时一侧的金属厚度把中缝完全挡住。
    b.box('meeting seal', x, 1.166, z+.143, .026, 2.27, .03, '#253230')
    for depth in (.184, .225):
        b.box('guide', x, .026, z+depth, 1.69, .004, .015, INK)
    b.block(x, z+.055, 2.234, .282)
    call_panel(b, x+1.336, z)
