"""窗帘与公告板。"""
from math import cos, pi, sin
from .settings import EDGE, METAL, DARK, PAPER, COVERS


def _curtains(b):
    """窗帘向两侧收拢，窗前留出通道。"""
    for mid in (1.67, 5, 8.33):
        b.rod("curtainrod", (mid-1.48, 3.115, 7.76), (mid+1.48, 3.115, 7.76), .017, DARK)
        for side in (-1, 1):
            x = mid + side*1.235
            b.box("bracket", x, 3.115, 7.808, .052, .05, .14, METAL)
            # 浅灰窗帘在系带处收束，底边自然散开。水平截面从窗洞向墙垛渐移。
            last = None
            cloth = ('#C9CBD0', '#A1A5AD', '#B4B7C1', '#E4E2DD')
            for y, w, tie, amp in ((.45, .344, .032, .036), (1.12, .259, .094, .026),
                                    (1.406, .184, .121, .022), (1.77, .256, .11, .036),
                                    (2.53, .403, .057, .048), (3.114, .567, .0, .052)):
                row = []
                for i in range(21):
                    u = (i-10)/20
                    off = x+tie*side+u*w
                    h = y+(.012*sin(1.7*i+mid) if y < .5 else 0)
                    z = 7.754+amp*cos(i*pi*.5)-.014*(1-4*u*u)
                    row.append((off, h, z))
                    if last and i:
                        b.quad([last[i], last[i-1], row[i-1], row[i]], cloth[(i+1)%4])
                last = row
            b.box('tieback', x+.118*side, 1.418, 7.75, .225, .075, .105, '#A2A1A0', bevel=.014)
            # 保留原有窗边净空，兼顾向内弯曲的褶边。
            b.block(x, 7.755, .464, .135)


def _pinboard(b, x, y, z, width, facing):
    """长边与 Z 平行，所有简报内容用纯几何色块示意。"""
    b.box("noticeframe", x, y, z, .064, 1.21, width, EDGE)
    b.box("cork", x+.036*facing, y, z, .017, 1.13, width-.08, "#BE9562")
    count = max(2, int(width/.41))
    for i in range(count):
        position = z + (i-(count-1)*.5)*(width-.12)/count
        for j in (-1, 1):
            cy = y+j*.232
            color = COVERS[(2*i + j) % len(COVERS)]
            xx = x + .05*facing
            b.box("sheet", xx, cy, position, .006, .39, .285, PAPER)
            b.box("heading", xx+.005*facing, cy+.115, position, .005, .056, .22, color)
            for k in range(3):
                b.box("textline", xx+.005*facing, cy+.018-k*.046, position,
                      .004, .007, .216-.025*k, "#B8B3A4")
            b.box("pin", xx+.01*facing, cy+.165, position, .015, .021, .021, color)
