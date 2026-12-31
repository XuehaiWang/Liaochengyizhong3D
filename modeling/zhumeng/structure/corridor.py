"""楼层公共走廊。"""
from .settings import CHALK, METAL, LEVEL
from .partitions import strip_light


def corridor(b, ground=False):
    with b.finish('floor'):
        b.box('corridor', 35.5, -.1, 9.65, 70, .2, 3.3, '#c9c3b5')
    for s in (-1, 1):
        b.box('edge', 35.5, .001, 9.65+s*1.38, 70, .007, .145, '#536c64')
        b.box('border', 35.5, .002, 9.65+s*1.243, 70, .007, .035, '#8e6241')
    b.box('soffit', 35.5, 3.55, 9.65, 70, .08, 3.3, '#f8f3e8')
    for j in range(14):
        x = 3+5*j
        strip_light(b, x, 9.65, 1.26)
        b.box('beam', x+2.5, 3.40, 9.65, .28, .23, 3.3, CHALK)
    for x in (.25, 70.75):
        for z in (4, 15.3):
            with b.finish('mosaic'):
                b.box('end', x, 1.86, z, .5, LEVEL, 8, '#eeeade', solid=True)
        for z in (8.159, 11.141):
            b.box('jamb', x, 1.75, z, .5, 3.5, .32, CHALK, solid=True)
        b.box('header', x, 3.21, 9.65, .5, 1.02, 3.3, CHALK)
        b.box('landing', x, -.1, 9.65, .5, .2, 3.3, '#d7d4bc')
        for z in (8.33, 10.97):
            b.box('trim', x, 1.36, z, .56, 2.72, .096, METAL)
        if not ground:
            b.block(x, 9.65, .5, 3.3)
            b.box('sill', x, .47, 9.65, .51, .94, 2.7, CHALK)
            with b.finish('glass'):
                b.box('end light', x, 1.8, 9.65, .018, 1.79, 2.63, '#a4c4cf')
            for z in (9.21, 10.09):
                b.box('post', x, 1.8, z, .14, 1.79, .071, METAL)
        else:
            for z in (8.565, 10.735):
                b.box('side light', x, 1.35, z, .129, 2.7, .47, '#41665f', solid=True)
    for x in (5.5, 15.5, 25.5, 35.5, 45.5, 55.5, 65.5):
        for z in (8.12, 11.18):
            if ground and x == 35.5 and z > 10:
                continue  # entry axis from the south landing into the hall
            b.box('column', x, 1.78, z, .34, 3.56, .27, '#e7e3d8', solid=True)
            b.box('plinth', x, .515, z, .37, 1.03, .298, '#59776c')
            b.box('plinth band', x, 1.08, z, .394, .082, .31, '#a39174')
    for z in (8.282, 11.018):
        b.rod('pipe', (.62, 3.242, z), (70.38, 3.242, z), .024, '#a39682')
