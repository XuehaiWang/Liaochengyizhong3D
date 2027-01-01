"""窗帘与公告板。"""
from math import sin
from .settings import EDGE, METAL, DARK, PAPER, COVERS


def _curtains(b):
    """窗帘向两侧收拢，窗前留出通道。"""
    for mid in (1.67, 5, 8.33):
        b.rod("curtainrod", (mid-1.48, 3.115, 7.76), (mid+1.48, 3.115, 7.76), .017, DARK)
        for side in (-1, 1):
            x = mid + side*1.235
            b.box("bracket", x, 3.115, 7.808, .052, .05, .14, METAL)
            sections = []
            for h, width, drift, tint in (
                (.45+.035*sin(x*8), .344, .032, '#98938a'),
                (1.12, .259, .054, '#b8b4a9'),
                (1.366, .174, .036, '#b6b2a8'),
                (1.433, .172, .037, '#968f82'),
                (1.83, .265, .013, '#c6c2b8'),
                (2.87, .455, -.027, '#d3cfc6'),
                (3.113, .452, -.031, '#a59f94')):
                folds = [(x+side*drift+(i/24-.5)*width, h,
                          7.745+(.022+.018*abs(h-1.42))*sin(i*1.57+.49*h+x)-.014*(1-(i/12-1)**2)) for i in range(25)]
                sections.append((folds+[(u,y,v+.007) for u,y,v in reversed(folds)], tint))
            b.loft('linen', sections)
            b.box("tieback", x+side*.037, 1.418, 7.748, .204, .063, .116, "#837f73", bevel=.009)
            b.block(x, 7.755, .47, .139)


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
