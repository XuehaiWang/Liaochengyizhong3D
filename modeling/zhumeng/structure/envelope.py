"""屋面、基座和山墙细节。"""
from .settings import CHALK, TRIM, METAL, LEVEL


def roof_and_base(b):
    with b.finish('mosaic'):
        b.box('podium', 35.5, -.551, 9.65, 71, 1.10, 19.3, '#b6b8af')
        b.box('roof', 35.5, 14.845, 9.65, 71.38, .194, 19.59, CHALK)
        for x in (.076, 70.924):
            b.box('edge', x, 15.246, 9.65, .18, .72, 19.37, '#ece8dd')
        # Narrow accents sit between storeys, clear of the sills.
        for z in (-.023, 19.323):
            b.box('band', 35.5, 11.23, z, 71.08, .92, .051, '#b5bfd9')
        for x in (-.027, 71.027):
            b.box('band', x, 11.23, 9.65, .057, .92, 19.37, '#b5bfd9')
    b.box('deck', 35.5, 14.985, 9.65, 70.87, .105, 19.13, '#838789')
    for z in (-.071, 19.371):
        for x in (.58, 15.46, 25.46, 45.54, 55.54, 70.42):
            b.rod('downpipe', (x, -.47, z), (x, 14.74, z), .057, '#c4c4ba')
            for i in range(4):
                b.box('clip', x, 1.36+LEVEL*i, z, .144, .056, .14, METAL)


def side_detail(b, ground=False):
    # 西侧照片可见通风格栅、浅蓝竖边以及大门左右的固定窗。
    for x, sign in ((0, -1), (71, 1)):
        def face(label, dep, y, z, w, h, d, color):
            b.box(label, x+dep*sign, y, z, d, h, w, color)
        for z in (1.94, 5.76):
            face('trim', .044, 1.96, z, 1.89, 1.94, .099, TRIM)
            face('glass', .094, 1.96, z, 1.77, 1.80, .025, '#75969c')
            face('mullion', .108, 1.96, z+.34, .065, 1.85, .041, TRIM)
            face('transom', .108, 2.42, z+.603, .54, .068, .04, TRIM)
        for z in (3.54, 4.13):
            face('grille', .05, 3.24, z, .38, .38, .06, '#643f34')
            for i in range(4):
                face('slat', .083, 3.1+i*.087, z, .35, .02, .022, '#b17868')
        for z in (6.42, 12.88):
            with b.finish('mosaic'):
                face('pier', .21, LEVEL/2, z, .64, LEVEL, .45, '#efeade')
        if ground:
            for z in (7.56, 11.74):
                face('fixed', .066, 1.53, z, 1.29, 2.41, .17, METAL)
                face('fixed light', .156, 1.53, z, 1.16, 2.29, .024, '#455b5d')
        else:
            face('sill', .065, .455, 9.65, 2.79, .91, .144, '#efeada')
            face('lintel', .065, 3.202, 9.65, 2.8, 1.033, .144, '#efeada')
            for z in (7.62, 11.68):
                face('side frame', .052, 1.83, z, 1.45, 1.91, .11, TRIM)
                face('side glass', .112, 1.83, z, 1.33, 1.78, .016, '#789aa1')
                face('post', .14, 1.83, z, .054, 1.78, .05, TRIM)
            for z in (6.89, 9.65, 12.41):
                face('ridge', .18, 1.81, z, .25, 2.42, .21, '#b8bfd0')
