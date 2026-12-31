"""标准教室和分隔墙。"""
from zhumeng import shell
from .settings import TILE


def classroom(b):
    """与筑梦楼共用门窗构件。陈设独立于墙体。"""
    shell.room_frame(b, glazed_hall=True)
    shell.outer(b)


def panel(b, x, z, w, d, color=TILE, *, solid=True):
    with b.finish('ceramic'):
        b.box('wall', x, 1.81, z, w, 3.62, d, color, solid=solid)
    b.box('foot', x, .072, z, w+.018, .144, d+.018, '#575d5c')


def wall(b, a, c, z, along_x=True):
    if along_x:
        panel(b, (a+c)/2, z, c-a, .20)
    else:
        panel(b, z, (a+c)/2, .20, c-a)
