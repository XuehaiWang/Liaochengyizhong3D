"""外窗墙和空调外机。"""
from .settings import CHALK, METAL, STONE, LEVEL, WINDOWS
from .windows import lite


def outer(b, enclosed=False, entrance=False):
    # Outer and inner faces meet at the reveals. No opaque core behind the glazing.
    def panel(lo, hi, low, high):
        if hi-lo < .001:
            return
        with b.finish('mosaic'):
            b.box('facade', (lo+hi)/2, (low+high)/2, 7.932, hi-lo, high-low, .136, '#eeeade')
        with b.finish('plaster'):
            b.box('lining', (lo+hi)/2, (low+high)/2, 7.843, hi-lo, high-low, .044, CHALK)
        if low == 0:
            b.box('base', (lo+hi)/2, .075, 7.814, hi-lo, .15, .026, STONE)
            with b.finish('dado'):
                b.box('wall paint', (lo+hi)/2, .516, 7.815, hi-lo, .738, .014, '#888480')
    if entrance:
        for x in (1.24, 8.76):
            panel(x-1.24, x+1.24, 0, 3.72)
            with b.finish('tile'):
                b.box('jamb', x, 1.69, 8.03, 2.46, 3.38, .084, '#7d6253')
            b.block(x, 7.91, 2.48, .22)
        panel(2.48, 7.52, 2.7, 3.72)
        for x in (3.02, 6.98):
            lite(b, x, 1.35, 7.914, 1.08, 2.7, '#8f9a93')
            b.box('warning strip', x, 1.15, 7.99, 1.08, .059, .032, '#dfa634')
            b.block(x, 7.91, 1.08, .20)
        lite(b, 5, 2.97, 8.015, 5.12, .51, '#8f9a93')
        return
    b.block(5, 7.91, 10, .2)
    if enclosed:
        panel(0, 10, 0, LEVEL)
        return
    panel(0, 10, 0, .92)
    panel(0, 10, 3.01, LEVEL)
    prev = 0
    for x in WINDOWS:
        panel(prev, x-1.24, .92, 3.01)
        prev = x+1.24
        lite(b, x, 1.965, 7.913, 2.48, 2.09, '#e4e0d3')
        for s in (-1, 1):
            b.box('mullion', x+s*.621, 1.965, 7.908, .066, 2.08, .117, '#dddcd2')
            b.box('transom', x+s*.914, 2.45, 7.908, .59, .065, .114, '#d9d9ce')
            b.box('glazing seal', x+s*.576, 1.965, 7.91, .025, 2.01, .062, '#303c3c')
            b.box('reveal', x+s*1.242, 1.965, 8.012, .064, 2.136, .052, '#bdbeb5')
            b.box('handle', x+s*.713, 1.63, 7.844, .028, .144, .043, METAL)
        b.box('sill', x, .898, 7.89, 2.6, .062, .396, '#b6b2a2')
        b.box('sill drip', x, .855, 8.065, 2.58, .03, .036, '#746d62')
        b.box('lintel shade', x, 3.045, 8.036, 2.625, .081, .146, '#d8d6c9')
        b.box('soffit groove', x, 2.997, 8.067, 2.56, .017, .034, '#898779')
    panel(prev, 10, .92, 3.01)


def aircon(b):
    for x in (2.44, 4.20):
        b.box('housing', x, .54, 8.264, .865, .56, .457, '#e8e2d4')
        b.rod('grille', (x-.095, .543, 8.495), (x-.095, .543, 8.51), .217, '#555c5a', sides=20)
        b.rod('hub', (x-.095, .543, 8.516), (x-.095, .543, 8.53), .055, '#9a978e')
        for j in range(10):
            b.box('louver', x-.095, .543+(j-4.5)*.04, 8.524, .40, .011, .018, '#a8aaa5')
        for sign in (-1, 1):
            b.box('bracket', x+.27*sign, .157, 8.037, .048, .315, .048, METAL)
            b.rod('brace', (x+.27*sign, .067, 8.047), (x+.27*sign, .217, 8.405), .017, METAL)
            b.box('arm', x+.27*sign, .235, 8.255, .05, .054, .515, METAL)
