"""筑梦楼的墙、窗、门廊和楼板。尺寸是方便修改的复原假设。"""
from math import pi

CHALK = '#f6f0df'
SKIRT = '#a6c8bb'
TRIM = '#34685f'
METAL = '#476768'
STONE = '#4c5754'
OAK = '#ab6a37'
DOORS = [(0.72, 2.08), (7.92, 9.28)]
LEVEL = 3.72
BASE = 1.10
ROOM = 10
NORTH, SOUTH = 8.0, 11.3
WINDOWS = [1.67, 5, 8.33]


def strip_light(b, x, z, width=1.34, y=3.39):
    for s in (-1, 1):
        b.rod('suspension', (x+width*.32*s, y, z), (x+width*.32*s, 3.515, z), .009, METAL)
    b.box('lamp', x, y, z, width, .073, .245, '#9ba7a2')
    with b.finish('light'):
        for s in (-1, 1):
            b.box('tube', x, y-.047, z+s*.051, width-.062, .026, .062, '#fffdeb')


def room_deck(b, tiled=False):
    with b.finish('tile' if tiled else 'floor'):
        b.box('slab', 5, -.0999, 3.957, 10, .20, 7.914, '#d3dddb' if tiled else '#d7cfbd')
    with b.finish('plaster'):
        b.box('ceiling', 5, 3.547, 4, 10, .058, 8, '#f6f3e9')
    for x in (1.74, 5, 8.26):
        for z in (2.15, 5.92):
            strip_light(b, x, z)
    for x in (.36, 9.64):
        b.box('beam', x, 3.435, 4, .52, .17, 8, '#f7f4e9')


def partitions(b, wet=False, width=10, *, start=0):
    for x in (.054, width-.054):
        sign = 1 if x < width/2 else -1
        with b.finish('plaster'):
            b.box('side', x, 1.775, 4+start/2, .108, 3.55, 8-start, CHALK)
        b.block(x, 4, .108, 8)
        if wet:
            continue
        b.box('mint', x+sign*.058, .569, 4, .012, 1.126, 8, SKIRT)
        b.box('base', x+sign*.064, .065, 4, .018, .13, 8, STONE)
        b.box('line', x+sign*.064, 1.139, 4, .016, .032, 8, TRIM)


def outer(b, enclosed=False, entrance=False):
    # Outer and inner faces meet at the reveals. No opaque core behind the glazing.
    def panel(lo, hi, low, high):
        if hi-lo < .001:
            return
        with b.finish('mosaic'):
            b.box('facade', (lo+hi)/2, (low+high)/2, 7.932, hi-lo, high-low, .136, '#eeeade')
        with b.finish('plaster'):
            b.box('lining', (lo+hi)/2, (low+high)/2, 7.843, hi-lo, high-low, .044, CHALK)
        if low == 0:
            b.box('base', (lo+hi)/2, .075, 7.814, hi-lo, .15, .026, STONE)
    if entrance:
        for x in (1.24, 8.76):
            panel(x-1.24, x+1.24, 0, 3.72)
            with b.finish('tile'):
                b.box('jamb', x, 1.69, 8.03, 2.46, 3.38, .084, '#7d6253')
            b.block(x, 7.91, 2.48, .22)
        panel(2.48, 7.52, 2.7, 3.72)
        for x in (3.02, 6.98):
            lite(b, x, 1.35, 7.914, 1.08, 2.7, '#8f9a93')
            b.box('warning strip', x, 1.15, 7.99, 1.08, .059, .032, '#dfa634')
            b.block(x, 7.91, 1.08, .20)
        lite(b, 5, 2.97, 8.015, 5.12, .51, '#8f9a93')
        return
    b.block(5, 7.91, 10, .2)
    if enclosed:
        panel(0, 10, 0, LEVEL)
        return
    panel(0, 10, 0, .92)
    panel(0, 10, 3.01, LEVEL)
    prev = 0
    for x in WINDOWS:
        panel(prev, x-1.24, .92, 3.01)
        prev = x+1.24
        lite(b, x, 1.965, 7.913, 2.48, 2.09)
        for s in (-1, 1):
            b.box('mullion', x+s*.621, 1.965, 7.908, .066, 2.08, .117, TRIM)
            b.box('transom', x+s*.914, 2.45, 7.908, .59, .065, .114, TRIM)
            b.box('handle', x+s*.713, 1.63, 7.844, .028, .144, .043, METAL)
        b.box('sill', x, .898, 7.89, 2.6, .062, .396, '#c2bbab')
    panel(prev, 10, .92, 3.01)


def lite(b, x, y, z, w, h, frame=TRIM):
    with b.finish('glass'):
        b.box('pane', x, y, z, w-.074, h-.076, .014, '#8badb6')
    for s in (-1, 1):
        b.box('post', x+s*(w-.057)/2, y, z, .064, h, .102, frame)
        b.box('rail', x, y+s*(h-.054)/2, z, w, .061, .103, frame)


def room_frame(b):
    # 侧墙止于走廊墙内表面。两面墙的碰撞区域仍连续。
    partitions(b, start=.108)
    room_deck(b)
    hall_wall(b)


def classroom_door(b, x, switch):
    """门扇、压条和五金为复原示意，局部正 Z 指向教室内。"""
    with b.finish('wood'):
        b.box('open leaf', x, .715, .745, .063, 1.38, 1.22, OAK)
        b.box('top rail', x, 2.18, .745, .065, .244, 1.22, OAK)
        for z in (.230, 1.26):
            b.box('stile', x, 1.7315, z, .065, .653, .19, OAK)
        # 压条盖住玻璃四边。竖条与横条在角部相接。
        for z in (.325, 1.165):
            b.box('bead', x, 1.7315, z, .078, .627, .026, '#834923')
        for y in (1.405, 2.058):
            b.box('bead', x, y, .745, .078, .026, .866, '#834923')
        b.box('lipping', x, 1.1635, 1.352, .067, 2.277, .012, '#854925')
    with b.finish('glass'):
        b.box('vision', x, 1.7315, .745, .019, .653, .84, '#b6c7c9')

    b.rod('spindle', (x-.074, 1, 1.226), (x+.074, 1, 1.226), .021, '#8a8e86')
    for s in (-1, 1):
        b.box('plate', x+s*.036, .976, 1.226, .013, .159, .078, '#868880')
        b.box('keyway', x+s*.044, .94, 1.226, .005, .025, .009, '#454946')
        grip = x+s*.074
        b.rod('lever', (grip, 1, 1.084), (grip, 1, 1.248), .015, '#c6c8bd')
    b.block(x, 1.174, .178, .18)
    b.box('faceplate', switch, 1.25, -.118, .118, .12, .025, '#d6d0be')
    b.box('recess', switch, 1.25, -.132, .088, .092, .007, '#817f76')
    b.box('rocker', switch, 1.25, -.139, .079, .081, .015, '#f6f3e9')


def hall_wall(b, wet=False, width=10):
    def wall(lo, hi, h=3.52):
        a, w = (lo+hi)/2, hi-lo
        with b.finish('plaster'):
            b.box('partition', a, h/2, 0, w, h, .216, CHALK, solid=True)
        # 开间尽端可以从侧面看见。各层略向内收，避免墙芯和饰面的端面共面。
        def trim(name, y, height, depth, color, inset):
            left = lo+inset if lo == 0 else lo
            right = hi-inset if hi == width else hi
            b.box(name, (left+right)/2, y, 0, right-left, height, depth, color)
        trim('dado', .54, 1.08, .231, SKIRT, .003)
        trim('cap', 1.09, .05, .244, TRIM, .006)
        trim('skirting', .055, .11, .258, STONE, .006)
    wall(0, .72)
    if wet:
        wall(2.08, width)
    else:
        wall(2.08, 2.76)
        wall(7.24, 7.92)
        wall(9.28, 10)
        wall(2.76, 7.24, 1.62)
        for j in range(4):
            lite(b, 3.32+j*1.12, 2.257, 0, 1.12, 1.275)
        b.box('head', 5, 3.21, 0, 4.48, .63, .216, CHALK)
        b.box('ledge', 5, 1.596, 0, 4.52, .064, .325, '#d9d2c5')
    for a, c in DOORS[:1 if wet else 2]:
        mid = (a+c)/2
        b.box('header', mid, 3.21, 0, 1.36, .63, .216, CHALK)
        lite(b, mid, 2.62, 0, 1.36, .55, METAL)
        for k in (a, c):
            b.box('frame', k, 1.152, 0, .10, 2.304, .272, '#6c5542', solid=True)
        b.box('lintel', mid, 2.35, 0, 1.47, .092, .281, '#71553f')
        b.box('threshold', mid, .008, 0, 1.4, .018, .297, '#826d57')
        if wet:
            continue
        x = a+.061 if a < 5 else c-.061
        # 门扇固定敞开。将门背与侧墙之间的窄缝合入边界，避免在门后
        # 打开示意陈设时，被新增的粉笔槽或后墙展板截断退路。
        lo, hi = (0, x+.0475) if a < 5 else (x-.0475, width)
        b.block((lo+hi)/2, .745, hi-lo, 1.225)
        classroom_door(b, x, mid+(.91 if a < 5 else -.91))


def aircon(b):
    for x in (2.44, 4.20):
        b.box('housing', x, .54, 8.264, .865, .56, .457, '#e8e2d4')
        b.rod('grille', (x-.095, .543, 8.495), (x-.095, .543, 8.51), .217, '#555c5a', sides=20)
        b.rod('hub', (x-.095, .543, 8.516), (x-.095, .543, 8.53), .055, '#9a978e')
        for j in range(10):
            b.box('louver', x-.095, .543+(j-4.5)*.04, 8.524, .40, .011, .018, '#a8aaa5')
        for sign in (-1, 1):
            b.box('arm', x+.27*sign, .235, 8.255, .05, .054, .515, METAL)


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


def endcap(b, north, wet):
    """五米端跨。未经核实的端跨只建外围。"""
    with b.finish('floor' if not wet else 'tile'):
        b.box('ground', 2.5, -.1, 4, 5, .2, 8, '#dadacf')
    b.box('soffit', 2.5, 3.55, 4, 5, .072, 8, CHALK)
    partitions(b, True, 5)
    if wet:
        hall_wall(b, True, 5)
        for z in (2.1, 5.9):
            strip_light(b, 2.5, z)
    else:
        b.box('closed', 2.5, 1.76, 0, 5, 3.52, .21, CHALK, solid=True)
        b.box('skirt', 2.5, .55, -.11, 5, 1.1, .025, SKIRT)
    with b.finish('mosaic'):
        b.box('end', 2.5, 1.86, 7.916, 5, LEVEL, .168, '#eeeade', solid=True)
    if north:
        if wet:
            for i in range(10):
                b.box('vent', 2.5, 2.45+.043*i, 7.798, .60, .025, .064, METAL)
    else:
        b.box('window', 2.5, 1.97, 8.031, 2.45, 2.06, .11, TRIM)
        for s in (-1,1):
            b.box('glass', 2.5+s*.59, 1.97, 8.092, 1.11, 1.92, .022, '#7a989e')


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


def east_porch(b):
    """只有朝向和通往长廊的关系已核实。短檐形制、台阶、空匾均为占位。"""
    for i in range(7):
        run = 2.85-i*.256
        y = -1.046+(i+1)*1.046/7
        b.box('step', 71+run/2, y-.079, 9.65, run, .158, 6.83-i*.17, '#bfa88b')
        b.box('lip', 71+run, y-.015, 9.65, .047, .034, 6.83-i*.17, '#ebe1c9')
    b.box('porch', 72.04, 3.05, 9.65, 2.2, .25, 6.66, CHALK)
    b.box('eaves', 72.12, 3.31, 9.65, 2.38, .265, 6.91, TRIM)
    for j in range(36):
        z = 6.26+j*.193
        b.rod('roof tile', (71, 3.71, z), (73.34, 3.388, z),
              .098, ('#4a7664', '#467063', '#486c5f')[j % 3])
    for z in (7.35, 11.95):
        b.box('light', 72.25, 2.917, z, .26, .034, .246, '#fffdce')
    b.box('blank plaque', 73.089, 2.88, 9.65, .179, .777, 3.98, '#482e26')
    for s in (-1, 1):
        b.box('edge', 73.188, 2.88+s*.34, 9.65, .034, .024, 3.90, '#cca96a')
        b.box('edge', 73.188, 2.88, 9.65+s*1.91, .034, .693, .027, '#cca96a')


def lobby(b):
    # 门厅居南面照片的正中。两侧为推定的过渡开间，不在这里指认班级。
    with b.finish('floor'):
        b.box('slab', 10, -.1, 4, 20, .20, 8, '#dcd6c6')
    b.box('ceiling', 10, 3.555, 4, 20, .08, 8, CHALK)
    partitions(b, width=20)
    for x in (2.5, 17.5):
        b.box('facade', x, LEVEL/2, 7.91, 5, LEVEL, .18, CHALK, solid=True)
        for z in (0, 4.3):
            b.box('pier', x, 1.76, z, .58, 3.52, .58, '#e6dac6', solid=True)
            b.box('foot', x, .16, z, .639, .32, .639, '#615c52')
    for x in (2.5, 7.5, 12.5, 17.5):
        for z in (1.86, 6):
            strip_light(b, x, z)
    for x in (7.3, 12.7):
        b.box('inlay', x, .002, 4, .14, .008, 7.97, '#5c6e64')

