"""围绕椅背提手放样。椅背内凹，圆孔贯穿两面，边缘略向内收。"""
from math import cos, sin, tau


def seat_back(b, x, z, tint):
    # 从上缘中点沿两侧走向下缘，避免把提手做成贴在靠背上的暗色块。
    right = [(0, .831), (.08, .829), (.141, .827), (.168, .816),
             (.178, .792), (.179, .745), (.177, .675), (.168, .591),
             (.154, .557), (.099, .544), (0, .541)]
    rim = right + [(-u, y) for u, y in right[-2:0:-1]]
    count = len(rim)
    hole = [(.041*sin(i*tau/count), .769+.031*cos(i*tau/count)) for i in range(count)]
    vertices, faces = [], []
    for side in (1, -1):
        for band in (hole, rim):
            for u, y in band:
                bow = .171-.68*u*u-.032*(.81-y)
                vertices.append((x+bow+side*.013, y, z+u))
    for i in range(count):
        j = (i+1) % count
        a, c = i+count, j+count
        back = 2*count
        faces.extend([(i, a, c, j), (j+back, c+back, a+back, i+back),
                      (a, a+back, c+back, c), (j, j+back, i+back, i)])
    b.batches[b.kind].add(vertices, faces, tint)
    # 椅背下半部的竖肋和卡扣。
    for j in range(-4, 5):
        u = j*.026
        b.box('rib', x+.183-.68*u*u, .626, z+u, .012, .141-.007*abs(j), .009, '#797970')
