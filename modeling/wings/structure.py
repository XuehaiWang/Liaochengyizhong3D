"""两楼共用的基座、屋顶和女儿墙。"""
from . import shapes as s


def structure(b, plan):
    """屋顶和基座分段留出圆梦楼天井。基座不覆盖地面层室外通道。"""
    w, d = plan['size']
    pieces = [(0, 0, w, d)] if plan['id']=='zhuimeng' else [
        (0, 0, w, 13), (0, 13, 15.7, 20.3), (0, 20.3, w, d), (46.05, 13, w, 20.3)]
    for a, z, c, e in pieces:
        x, mid, width, depth = (a+c)/2, (z+e)/2, c-a, e-z
        if a != 46.05:
            b.box('basement', x, -.383, mid, width+.02, .437, depth+.02, '#999992')
        b.box('roof', x, s.RISE*4-.086, mid, width+.1, .236, depth+.1, '#cec6b5')
        for i in range(1, 5):
            # Narrow edge bands, also closing seams over unmodelled rooms.
            y = s.RISE*i-.145
            for side in (-1, 1):
                with b.finish('ceramic'):
                    b.box('belt', x+side*width/2, y, mid, .25, .29, depth+.08, s.TILE)
                    b.box('belt', x, y, mid+side*depth/2, width+.26, .29, .25, s.TILE)
                if z == 0 and side < 0 or e == d and side > 0:
                    b.box('drip', x, y-.121, mid+side*(depth/2+.137),
                          width+.24, .037, .044, '#908f86')
    for x in (0, w):
        b.box('parapet', x, s.RISE*4+.169, d/2, .321, .454, d, s.PALE)
    if len(pieces)>1:
        for z in (13, 20.3):
            b.box('parapet', 30.875, s.RISE*4+.165, z, 30.35, .451, .288, s.PALE)
        for x in (15.7, 46.05):
            b.box('parapet', x, s.RISE*4+.165, 16.65, .296, .451, 7.31, s.PALE)
