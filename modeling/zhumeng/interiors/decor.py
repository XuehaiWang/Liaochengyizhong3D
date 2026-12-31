"""窗帘与公告板。"""
from .settings import EDGE, METAL, DARK, PAPER, COVERS


def _curtains(b):
    """窗帘向两侧收拢，窗前留出通道。"""
    for mid in (1.67, 5, 8.33):
        b.rod("curtainrod", (mid-1.48, 3.115, 7.76), (mid+1.48, 3.115, 7.76), .017, DARK)
        for side in (-1, 1):
            x = mid + side*1.235
            b.box("bracket", x, 3.115, 7.808, .052, .05, .14, METAL)
            for i in range(7):
                low = .46 + (i % 3) * .022
                high = 3.116
                shade = ("#508886", "#74A39D", "#568E8B", "#83AEA6")[i % 4]
                b.box("linen", x+(i-3)*.055, (high+low)/2, 7.759, .096, high-low,
                      .032, shade, angle=.87 if i % 2 else -.87)
            b.box("tieback", x, 1.418, 7.763, .436, .077, .112, "#446969", bevel=.009, solid=True)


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
