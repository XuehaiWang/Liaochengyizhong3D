"""走廊侧内墙和门窗布置。"""
from .settings import CHALK, SKIRT, TRIM, METAL, STONE, DOORS
from .windows import lite
from .doors import classroom_door


def hall_wall(b, wet=False, width=10):
    def wall(lo, hi, h=3.52):
        a, w = (lo+hi)/2, hi-lo
        with b.finish('plaster'):
            b.box('partition', a, h/2, 0, w, h, .216, CHALK, solid=True)
        # 开间尽端可以从侧面看见。各层略向内收，避免墙芯和饰面的端面共面。
        def trim(name, y, height, depth, color, inset):
            left = lo+inset if lo == 0 else lo
            right = hi-inset if hi == width else hi
            b.box(name, (left+right)/2, y, 0, right-left, height, depth, color)
        trim('dado', .54, 1.08, .231, SKIRT, .003)
        trim('cap', 1.09, .05, .244, TRIM, .006)
        trim('skirting', .055, .11, .258, STONE, .006)
    wall(0, .72)
    if wet:
        wall(2.08, width)
    else:
        wall(2.08, 2.76)
        wall(7.24, 7.92)
        wall(9.28, 10)
        wall(2.76, 7.24, 1.62)
        for j in range(4):
            lite(b, 3.32+j*1.12, 2.257, 0, 1.12, 1.275)
        b.box('head', 5, 3.21, 0, 4.48, .63, .216, CHALK)
        b.box('ledge', 5, 1.596, 0, 4.52, .064, .325, '#d9d2c5')
    for a, c in DOORS[:1 if wet else 2]:
        mid = (a+c)/2
        b.box('header', mid, 3.21, 0, 1.36, .63, .216, CHALK)
        lite(b, mid, 2.62, 0, 1.36, .55, METAL)
        for k in (a, c):
            b.box('frame', k, 1.152, 0, .10, 2.304, .272, '#6c5542', solid=True)
        b.box('lintel', mid, 2.35, 0, 1.47, .092, .281, '#71553f')
        b.box('threshold', mid, .008, 0, 1.4, .018, .297, '#826d57')
        if wet:
            continue
        x = a+.061 if a < 5 else c-.061
        # 门扇固定敞开。将门背与侧墙之间的窄缝合入边界，避免在门后
        # 打开示意陈设时，被新增的粉笔槽或后墙展板截断退路。
        lo, hi = (0, x+.0475) if a < 5 else (x-.0475, width)
        b.block((lo+hi)/2, .745, hi-lo, 1.225)
        classroom_door(b, x, mid+(.91 if a < 5 else -.91))
