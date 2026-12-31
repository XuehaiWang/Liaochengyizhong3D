"""圆梦楼各层分区、标牌与外墙。尺寸沿用推定值。"""
from math import pi
from . import shapes as s

SIZE = (58.25, 33.7)
ACCENT = '#9d7560'


def arrange(zone, sign, rooms):
    w, d = SIZE
    zone('wc', '卫生间', 0, 0, 9, 9.55)
    rooms(9, 0, 10, 9.55, 2)
    zone('unknown', '待核', 29, 0, 44.25, 9.55)
    zone('lobby', '东北门厅', 44.25, 0, w, 9.55, [0])
    zone('lobby', '东北端', 44.25, 0, w, 9.55, [1, 2, 3])
    zone('hall', '北翼南廊', 0, 9.55, w, 13)
    zone('link', '西侧通道', 0, 13, 15.7, 20.3)
    zone('court', '天井', 15.7, 13, 46.05, 20.3)
    zone('link', '东侧通道', 46.05, 13, w, 20.3, [1, 2, 3])
    zone('court', '室外', 46.05, 13, w, 20.3, [0])
    zone('link', '西侧通道', 0, 20.3, 4, 29.78)
    rooms(4, 20.30, 10.10, 29.78, 4)
    zone('lift', '电梯', 44.4, 20.3, 48.25, 29.78)
    zone('link', '东端', 48.25, 20.3, w, 29.78)
    zone('hall', '南翼南廊', 0, 29.78, w, d)
    sign('floor', '北翼', 44.36, 1.73, 8.47, pi/2)
    sign('floor', '南翼', 48.36, 1.73, 28.82, pi/2)
    sign('direction', '←  南翼教室', .21, 1.93, 11.24, pi/2)
    sign('direction', '北翼教室  →', w-6.38, 1.98, 12.79, pi, [0])
    sign('direction', '北翼  ·  门厅  →', .21, 1.93, 31.77, pi/2, [0])
    sign('direction', '北翼  →', .21, 1.93, 31.77, pi/2, [1, 2, 3])
    sign('direction', '←  教室  ·  卫生间', 42, 2.29, 9.563)
    sign('direction', '← 南翼    北翼 →', .21, 1.93, 16.71, pi/2)


def facade(b, floor, w, d, accent):
    s.wall(b, 0, d, .10, False)
    s.window_row(b, 0, d, -.03, 9, True)
    for a, c, n in ((0, 9, 2), (29, 44.25, 4)):
        s.wall(b, a, c, .10)
        s.window_row(b, a, c, -.03, n)
    s.wall(b, 44.4, 48.25, 20.4)
    s.wall(b, 20.3, 29.78, 48.25, False)
    s.balcony(b, 15.7, 46.05, 12.79, 5, accent)
    s.balcony(b, 13, 20.3, 15.49, 2, accent, False)
    # Preserve the existing outdoor passage from the avenue into the courtyard.
    if not floor:
        s.wall(b, 46.05, w, 12.90)
        s.wall(b, 48.25, w, 20.40)
        s.wall(b, 9.55, 13, w-.10, False)
        s.wall(b, 20.3, d, w-.10, False)
        for a, c, n in [(9.55, 13, 1), (20.3, d, 4)]:
            s.window_row(b, a, c, w+.03, n, True)
        for z in (13.7125, 19.5875):
            s.panel(b, (w+46.05)/2, z, w-46.05, 1.425)
            b.box('base', (w+46.05)/2, -.267, z, w-46.05, .54, 1.425, s.STONE)
    else:
        s.balcony(b, 13, 20.3, 46.26, 2, accent, False)
        s.wall(b, 9.55, d, w-.10, False)
        s.window_row(b, 9.55, d, w+.03, 6, True)
    s.wall(b, 0, 2.4, d-.10)
    s.wall(b, 46, w, d-.10)
    s.window_row(b, 46, w, d+.03, 3)
    s.balcony(b, 2.4, 46, d-.22, 6, accent)
