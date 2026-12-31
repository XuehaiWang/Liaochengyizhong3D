"""外窗墙和空调外机。"""
from .settings import CHALK, TRIM, METAL, STONE, LEVEL, WINDOWS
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
        lite(b, x, 1.965, 7.913, 2.48, 2.09)
        for s in (-1, 1):
            b.box('mullion', x+s*.621, 1.965, 7.908, .066, 2.08, .117, TRIM)
            b.box('transom', x+s*.914, 2.45, 7.908, .59, .065, .114, TRIM)
            b.box('handle', x+s*.713, 1.63, 7.844, .028, .144, .043, METAL)
        b.box('sill', x, .898, 7.89, 2.6, .062, .396, '#c2bbab')
    panel(prev, 10, .92, 3.01)


def aircon(b):
    for x in (2.44, 4.20):
        b.box('housing', x, .54, 8.264, .865, .56, .457, '#e8e2d4')
        b.rod('grille', (x-.095, .543, 8.495), (x-.095, .543, 8.51), .217, '#555c5a', sides=20)
        b.rod('hub', (x-.095, .543, 8.516), (x-.095, .543, 8.53), .055, '#9a978e')
        for j in range(10):
            b.box('louver', x-.095, .543+(j-4.5)*.04, 8.524, .40, .011, .018, '#a8aaa5')
        for sign in (-1, 1):
            b.box('arm', x+.27*sign, .235, 8.255, .05, .054, .515, METAL)
