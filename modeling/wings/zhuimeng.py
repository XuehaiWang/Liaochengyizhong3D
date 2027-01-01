"""追梦楼各层分区、标牌与外墙。尺寸沿用推定值。"""
from math import pi
from . import shapes as s

SIZE = (72.15, 14.4)
ACCENT = '#536f69'


def arrange(zone, sign, rooms):
    w, d = SIZE
    zone('lobby', '西北门厅', 0, 0, 12.7, 10.3, [0])
    zone('lobby', '西端', 0, 0, 12.7, 10.3, [1, 2, 3])
    rooms(12.7, 0, 9, 10.3, 5)
    zone('lift', '电梯', 57.7, 0, 61.15, 10.3)
    zone('wc', '卫生间', 61.15, 0, 65.25, 10.3)
    zone('unknown', '待核', 65.25, 0, w, 10.3)
    zone('hall', '南走廊', 0, 10.3, w, d)
    sign('floor', '南廊', 12.69, 1.73, 9.08, -pi/2)
    sign('direction', '←  教室  ·  电梯', 5.53, 2.05, d-.21, pi)
    sign('direction', '←  教室', 68.31, 2.05, 10.31)
    sign('direction', '门厅  →', .21, 1.96, 12.11, pi/2, [0])


def facade(b, floor, w, d, accent):
    s.wall(b, 10.30, d, .10, False)
    s.wall(b, 0, d, w-.10, False)
    s.window_row(b, 0, d, w+.03, 4, True)
    s.wall(b, 57.7, w, .10)
    s.window_row(b, 57.7, w, -.03, 4)
    s.wall(b, 0, 12.7, d-.10)
    s.wall(b, 61.45, w, d-.10)
    s.balcony(b, 12.7, 61.45, d-.22, 7, accent, open_rail=floor == 0)
