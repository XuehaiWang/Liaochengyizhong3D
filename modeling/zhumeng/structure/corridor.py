"""楼层公共走廊。"""
from .settings import CHALK, METAL, LEVEL
from .partitions import strip_light


def corridor(b, ground=False):
    with b.finish('floor'):
        b.box('corridor', 35.5, -.1, 9.65, 70, .2, 3.3, '#c9c3b5')
    for s in (-1, 1):
        b.box('edge', 35.5, .001, 9.65+s*1.38, 70, .007, .145, '#536c64')
        b.box('border', 35.5, .002, 9.65+s*1.243, 70, .007, .035, '#8e6241')
    with b.finish('ceiling'):
        b.box('soffit', 35.5, 3.55, 9.65, 70, .08, 3.3, '#f8f3e8')
    for j in range(14):
        x = 3+5*j
        strip_light(b, x, 9.65, 1.26)
        b.box('beam', x+2.5, 3.40, 9.65, .28, .23, 3.3, CHALK)
    # 廊内靠近门洞的白顶收边与灯带间的吊顶压缝。
    for z in (8.74, 9.345, 9.955, 10.56):
        b.box('suspension grid', 35.5, 3.506, z, 69.98, .014, .021, '#a19e90')
    for x in (.25, 70.75):
        for z in (4, 15.3):
            with b.finish('mosaic'):
                b.box('end', x, 1.86, z, .5, LEVEL, 8, '#eeeade', solid=True)
        if not ground:
            with b.finish('mosaic'):
                b.box('closed end', x, 1.86, 9.65, .5, LEVEL, 3.3, CHALK, solid=True)
            with b.finish('dado'):
                b.box('end skirt', .51 if x < 1 else 70.49, .54, 9.65, .02, 1.08, 3.3, '#999894')
            continue
        for z in (8.159, 11.141):
            b.box('jamb', x, 1.75, z, .5, 3.5, .32, CHALK, solid=True)
        b.box('header', x, 3.21, 9.65, .5, 1.02, 3.3, CHALK)
        b.box('landing', x, -.1, 9.65, .5, .2, 3.3, '#d7d4bc')
        for z in (8.33, 10.97):
            b.box('trim', x, 1.36, z, .56, 2.72, .096, METAL)
        for z in (8.565, 10.735):
            b.box('door return', x, 1.35, z, .47, 2.7, .47, CHALK, solid=True)
    for x in (5.5, 15.5, 25.5, 35.5, 45.5, 55.5, 65.5):
        for z in (8.12, 11.18):
            if ground and x == 35.5 and z > 10:
                continue  # entry axis from the south landing into the hall
            b.box('column', x, 1.78, z, .34, 3.56, .27, '#e7e3d8', solid=True)
            with b.finish('dado'):
                b.box('plinth', x, .515, z, .37, 1.03, .298, '#838681')
            b.box('plinth band', x, 1.08, z, .394, .082, .31, '#a39174')
    # 廊墙黑板只示意边框、擦痕和粉笔槽，不推定班级号、公告和文字。
    for x, side in ((10.5, 1), (20.5, -1), (50.5, 1), (60.5, -1)):
        z = 9.65+side*1.515
        b.box('notice frame', x, 1.719, z, 2.46, 1.143, .059, '#827d6f')
        with b.finish('slate'):
            b.box('notice board', x, 1.719, z-side*.034, 2.402, 1.08, .016, '#244439')
        b.box('chalk rail', x, 1.165, z-side*.052, 2.46, .032, .076, '#9e9b8e')
    for z in (8.282, 11.018):
        b.rod('pipe', (.62, 3.242, z), (70.38, 3.242, z), .024, '#a39682')
