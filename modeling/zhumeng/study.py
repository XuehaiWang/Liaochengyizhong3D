"""筑梦楼教室和教师办公室的可复用陈设。

单位为米，房间西北角为原点，Y 轴向上。局部 Z=0 对应廊侧，Z=8 为外窗。
以常见高中教室尺度设计的示意陈设，桌椅数量、家具风格均可按后续校友资料修订。
模块不依赖场景全局状态，可在创建 Blender 对象前使用记录器核对通行范围。
"""

from math import cos, pi, sin
from random import Random


WOOD = "#D6A067"
EDGE = "#96613A"
METAL = "#557370"
DARK = "#34484A"
PAPER = "#F6EDD7"
INK = "#23363A"
BOARD = "#16473D"
COVERS = ("#698CB5", "#C66351", "#5D9582", "#DBA548", "#9D7895", "#437690")
ROWS_X = tuple(2.76 + i * 0.825 for i in range(7))
DESK_PAIRS_Z = (1.725, 3.925, 6.125)


def _books(b, rng, x, base, z, count):
    """书页和封皮分开，用小角度错位打破重复。坐标取一摞书的底部。"""
    for _ in range(count):
        h = rng.choice((0.018, 0.024, 0.038, 0.046))
        dx = rng.choice((0.17, 0.187, 0.206))
        dz = dx * 0.76
        cx = x + rng.uniform(-0.01, 0.01)
        cz = z + rng.uniform(-0.01, 0.01)
        angle = rng.uniform(-0.12, 0.12)
        cover = rng.choice(COVERS)
        b.box("pages", cx, base+h*.5, cz, dx, h, dz, PAPER, angle=angle)
        b.box("cover", cx, base+h+.002, cz, dx+.006, .004, dz+.006, cover, angle=angle)
        base += h + .004


def _clock(b, y=2.856, z=0):
    """静态示意钟，内嵌表盘和指针均朝向 +X。"""
    b.revolve_x("clock", y, z, (.104, .234), [
        (.187, .234, DARK), (.202, .227, "#536163"), (.202, .214, INK),
        (.196, .209, "#B7AC8A"), (.189, .209, DARK), (.189, 0, "#F9F4E7"),
    ], sides=48)
    for i in range(60):
        angle = i*pi/30
        def mark(r):
            return (.191, y+r*cos(angle), z+r*sin(angle))
        length = .041 if i%15 == 0 else .026 if i%5 == 0 else .011
        b.rod("clockmark", mark(.192-length), mark(.192), .006 if i%5 == 0 else .0017, DARK, sides=4)
    b.rod("hour", (.198, y, z), (.198, y+.064, z+.095), .010, INK)
    b.rod("minute", (.207, y, z), (.207, y+.078, z-.136), .007, INK)
    b.rod("second", (.216, y+.036, z+.012), (.216, y-.15, z-.05), .0032, COVERS[1], sides=6)
    b.rod("pivot", (.193, y, z), (.221, y, z), .014, INK, sides=12)
    b.rod("pin", (.22, y, z), (.224, y, z), .007, "#C7AC6C", sides=10)


def _speaker(b):
    """箱体靠墙，两个单元分别有压圈、悬边和内凹纸盆。"""
    b.box("mount", .12, 2.79, 0, .044, .298, .167, DARK)
    b.box("speaker", .272, 2.79, 0, .283, .488, .318, INK, bevel=.019)
    b.box("baffle", .412, 2.79, 0, .01, .451, .28, "#314046", bevel=.004)
    for y, r, n in ((2.728, .103, 28), (2.913, .048, 20)):
        b.revolve_x("driver", y, 0, (.415, r*1.12), [
            (.428, r*1.085, "#131F23"), (.43, r, "#788184"), (.433, r*.91, "#19282B"),
            (.428, r*.82, "#263338"), (.419, r*.39, "#526066"), (.432, r*.32, "#242F34"),
            (.437, r*.19, "#2F3C40"), (.438, 0, "#3E4C50")
        ], sides=n)
    for y in (2.588, 2.992):
        for z in (-.115, .115):
            b.rod("fixing", (.416, y, z), (.419, y, z), .006, "#90948B", sides=6)


def wall_equipment(label, x, y, z, reverse=False, scale=None):
    """按教室比例定位挂件中心，面板宽高只随层高等比变化，厚度跟随墙深。"""
    sx, sy, sz = scale or (1, 1, 1)
    for tag, name, build, offset in (
        ("A", "clock", _clock, 6.52),
        ("B", "speaker", _speaker, .751),
        ("C", "speaker", _speaker, 7.249),
    ):
        center = z + (-1 if reverse else 1)*offset*sz
        pose = (label+"."+tag, x, y, center, reverse)
        if scale:
            pose += ([sx, sy, sy],)
        yield name, build, pose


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


def _teaching_wall(b, rng):
    # 留出墨绿色主板，网页可在 x=.25 的平面添加手写字。
    b.box("boardback", .166, 1.73, 4, .085, 1.394, 5.62, DARK)
    for z, width, color in ((1.759, 1.014, "#1A4C41"), (4, 3.452, BOARD), (6.241, 1.014, "#1C5147")):
        b.box("chalkboard", .222, 1.73, z, .04, 1.27, width, color)
    for z in (1.212, 2.270, 5.730, 6.788):
        b.box("rail", .233, 1.73, z, .046, 1.35, .027, "#A1ACA4")
    for y in (1.064, 2.396):
        b.box("rail", .233, y, 4, .054, .042, 5.61, "#BCC4BB")
    b.box("chalktray", .277, 1.014, 4, .145, .035, 5.67, METAL)
    b.box("traylip", .344, 1.034, 4, .012, .035, 5.67, "#91A59D")
    # 黑板、板书和凸出的粉笔槽共用墙面到槽口的轮廓，避免近裁剪面切入板书。
    b.block(.235, 4, .23, 5.67)
    for z in (1.59, 5.52):
        b.box("eraserbase", .283, 1.042, z, .074, .021, .161, DARK)
        b.box("eraser", .283, 1.067, z, .067, .032, .158, WOOD, bevel=.006)
    for i in range(10):
        z = 2.08+i*.138
        b.rod("chalk", (.28, 1.042, z), (.275, 1.042, z+.071), .008,
              (PAPER, PAPER, "#F4B1A2", "#F9DC70")[i % 4], sides=5)
    b.box("screenroller", .237, 2.531, 4, .14, .113, 3.324, "#E5E4D9", bevel=.014)
    b.box("screenpull", .277, 2.466, 4, .023, .02, 3.174, "#434B4A")
    # 示意讲桌在粉笔槽与第一排之间留出双向通道，讲桌阴影见 classroom.js。
    x = 1.32
    b.box("consolebase", x, .06, 4, .66, .12, 1.572, DARK)
    b.box("lectern", x, .526, 4, .595, .816, 1.48, "#A67043")
    b.box("lecturepanel", x+.318, .565, 4, .04, .633, 1.204, "#C68F54")
    b.box("lecterntop", x, .965, 4, .71, .071, 1.65, EDGE, bevel=.015, solid=True)
    for z in (3.288, 4.712):
        b.box("silvertrim", x+.306, .526, z, .022, .816, .027, "#D4BA8B")
    b.box("monitorfoot", x+.022, 1.018, 3.568, .179, .035, .315, DARK)
    b.box("monitorarm", x+.024, 1.113, 3.568, .038, .182, .047, DARK)
    b.box("monitor", x+.025, 1.244, 3.568, .046, .272, .485, INK, bevel=.009)
    b.box("display", x, 1.244, 3.568, .007, .237, .443, "#3C5C67")
    _books(b, rng, x+.097, 1.001, 4.485, 4)
    b.rod("micstem", (x+.285, 1.001, 4.04), (x+.174, 1.316, 4.04), .009, DARK)
    b.rod("mic", (x+.186, 1.316, 4.04), (x+.094, 1.341, 4.04), .024, INK)


def _student(b, rng, x, z, index):
    # 双柱钢制桌架及面向学生的敞口书斗
    top = rng.choice(("#E3D8BB", "#F1E9D5", "#D8CFBC", "#E4DDD1"))
    b.box("desk", x, .749, z, .431, .033, .599, top, bevel=.006)
    b.box("edging", x, .725, z, .424, .017, .595, "#827E72")
    b.box("tray", x-.006, .575, z, .362, .019, .532, METAL)
    b.box("modesty", x-.179, .65, z, .018, .136, .532, METAL)
    for side in (-1, 1):
        dz = z+side*.255
        b.box("traywall", x-.006, .65, dz, .354, .136, .016, METAL)
        b.box("deskleg", x, .307, dz, .056, .558, .033, DARK)
        b.box("deskfoot", x, .02, dz, .394, .04, .037, DARK)
    if index % 3 != 1:
        b.box("textbook", x+.007, .605, z-.075, .268, .041, .224, PAPER)
        b.box("spine", x+.145, .605, z-.075, .009, .042, .224, rng.choice(COVERS))

    # 公开课照片中可见浅灰色椅背和提手孔。轻微偏移，保证相邻两排之间没有交叠。
    cx, cz = x+rng.uniform(.382, .405), z+rng.uniform(-.024, .024)
    b.box("seat", cx, .438, cz, .331, .031, .367, "#858A84", bevel=.006)
    for h, size in ((.657, .21), (.809, .034)):
        b.box("chairback", cx+.166, h, cz, .028, size, .36, "#868B88", bevel=.006)
    for s in (-1,1):
        b.box("chairgrip", cx+.166, .777, cz+s*.121, .028, .03, .118, "#868B88")
    for side in (-1, 1):
        dz = cz+.147*side
        b.box("chairleg", cx-.121, .214, dz, .025, .423, .025, DARK)
        b.box("chairpost", cx+.131, .37, dz, .027, .74, .027, DARK)
        b.box("seatbrace", cx, .405, dz, .306, .04, .033, DARK)
    b.box("footbar", cx-.121, .145, cz, .022, .022, .316, METAL)
    if index % 6 in (0, 3):
        textile = rng.choice((INK, "#5D6474", "#3A6282", "#88493B"))
        b.box("satchel", cx+.072, .567, cz, .133, .222, .262, textile, bevel=.023)
        b.box("pouch", cx-.009, .535, cz, .04, .124, .228, METAL)
    if index % 7 in (0, 1, 4):
        _books(b, rng, x-.083, .766, z+.171, rng.randint(2, 6))
    if index % 3 != 2:
        a = rng.uniform(-.18, .18)
        b.box("notebook", x+.035, .772, z-.078, .237, .012, .29, PAPER, angle=a)
        b.box("crease", x+.035, .779, z-.078, .234, .002, .007, "#CABF9D", angle=a)
        b.rod("pen", (x+.071, .785, z-.147), (x-.052, .785, z-.188),
              .005, COVERS[index % len(COVERS)], sides=5)
    if index % 5 == 1:
        b.rod("flask", (x+.108, .766, z+.184), (x+.108, .98, z+.184), .039, "#86B9BE")
        b.rod("lid", (x+.108, .98, z+.184), (x+.108, 1.006, z+.184), .041, DARK)


def classroom(b):
    """七排六列。讲台前后、窗侧以及两条中间过道均可通行。"""
    rng = Random(20190901)
    _teaching_wall(b, rng)
    # 2024 年老校区公开课配图可见灰色墙裙和面向学生、在黑板左边的显示屏。
    # 所属教室不确定，这些覆盖层和桌椅共用“陈设示意”开关。
    for wall in (.137, 9.863):
        b.box("wainscot", wall, .59, 4, .018, 1.106, 7.79, "#9C9C98")
    for a, c in ((0, .69), (2.12, 7.88), (9.31, 10)):
        b.box("wainscot", (a+c)/2, .59, .142, c-a, 1.105, .019, "#9C9C98")
    b.box("tv case", .316, 1.794, 6.66, .127, 1.332, 2.23, INK, bevel=.024)
    b.box("tv frame", .386, 1.794, 6.66, .021, 1.238, 2.135, "#DEEAF2")
    b.box("stand", .237, .708, 6.66, .171, 1.352, .221, METAL)
    b.box("ceiling speaker", .308, 3.094, 4, .227, .421, .897, INK, bevel=.016)
    b.block( .297, 6.66, .352, 2.27)
    _curtains(b)
    for row, x in enumerate(ROWS_X):
        for pair, middle in enumerate(DESK_PAIRS_Z):
            for i in (0, 1):
                _student(b, rng, x, middle+(i-.5)*.613, row*6+pair*2+i)
    x1, x2 = ROWS_X[0]-.216, ROWS_X[-1]+.586
    for middle in DESK_PAIRS_Z:
        b.block((x1+x2)/2, middle, x2-x1, 1.214)

    # 教室后方黑板报与值日角
    b.box("rearframe", 9.815, 1.795, 4.21, .073, 1.408, 4.15, EDGE)
    b.box("rearboard", 9.767, 1.795, 4.21, .024, 1.32, 4.06, BOARD)
    _pinboard(b, 9.821, 1.795, 1.22, 1.553, -1)
    b.block(9.81, 3.365, .12, 5.85)
    for i in (0, 1, 2):
        z = 6.64+i*.26
        b.rod("broomstick", (9.565, .162, z), (9.803, 1.486, z), .019, WOOD)
        b.box("broom", 9.565, .092, z, .088, .184, .232, METAL)
        b.box("brush", 9.565, .046, z, .108, .092, .235, "#B19A66")
    b.rod("bucket", (9.369, .008, 7.26), (9.369, .338, 7.26), .172, "#6A8DAA", sides=14)
    b.rod("bucketrim", (9.369, .338, 7.26), (9.369, .363, 7.26), .18, DARK, sides=14)
    b.block(9.49, 6.994, .63, 1.03)


def _workstation(b, rng, x, z, side):
    """成对布置工位，side 为教师面向屏风时所在的一侧。"""
    def part(name, u, y, v, width, height, depth, color, bevel=0):
        b.box(name, x+side*u, y, z+side*v, width, height, depth, color, bevel=bevel)

    part("worktop", .378, .755, 0, .722, .044, 1.392, "#D8B784", .009)
    part("pedestal", .395, .361, -.466, .568, .722, .38, "#A47952")
    for j in range(3):
        part("drawer", .69, .142+j*.226, -.466, .028, .213, .356, "#D0AE7A")
        part("drawerhandle", .722, .179+j*.226, -.466, .043, .02, .13, DARK)
    for u in (.087, .67):
        part("leg", u, .37, .63, .045, .734, .045, DARK)
    part("tower", .334, .244, .494, .415, .467, .184, INK)
    part("towerpower", .548, .391, .494, .012, .017, .017, "#5DDFCA")
    part("monitorstand", .234, .799, .038, .19, .044, .28, DARK)
    part("monitorarm", .20, .932, .038, .053, .245, .065, INK)
    part("monitor", .242, 1.113, .038, .047, .33, .568, INK, .008)
    part("display", .268, 1.12, .038, .006, .29, .536, "#334655")
    part("keyboard", .556, .79, .059, .149, .027, .442, INK)
    for row in range(5):
        part("keyrow", .497+row*.028, .806, .073, .018, .006, .386, "#4C595B")
    part("mat", .557, .781, .462, .238, .007, .199, METAL)
    b.ball("mouse", x+.543*side, .798, z+.462*side, .056, .022, .032, INK)
    _books(b, rng, x+.354*side, .777, z-.459*side, rng.randint(3, 7))
    for k in range(5):
        part("file", .139, .91, .349+k*.061, .17, .266, .055, rng.choice(COVERS))
        part("filelabel", .226, .961, .349+k*.061, .005, .111, .036, PAPER)
    # 茶杯、杯把及茶水
    ux, vz = x+.61*side, z-.343*side
    b.rod("cup", (ux, .777, vz), (ux, .905, vz), .044, PAPER, sides=12)
    b.rod("tea", (ux, .905, vz), (ux, .907, vz), .036, "#8C532C", sides=12)
    for h in (.811, .889):
        part("handle", .61, h, -.4, .012, .012, .048, PAPER)
    part("handle", .61, .85, -.42, .012, .079, .012, PAPER)
    # 带滚轮的转椅
    seat = rng.choice(("#36494B", "#405B67", "#465963"))
    part("chair", .986, .45, 0, .444, .092, .481, seat, .034)
    part("back", 1.202, .703, 0, .08, .54, .477, seat, .035)
    part("spindle", .986, .252, 0, .076, .32, .076, INK)
    for j in range(5):
        u, v = .986+.243*cos(2*pi*j/5), .243*sin(2*pi*j/5)
        b.rod("spoke", (x+side*.986, .129, z), (x+side*u, .079, z+side*v), .022, DARK)
        part("caster", u, .043, v, .072, .086, .056, INK)
    for v in (-.226, .226):
        part("armrest", 1, .661, v, .28, .044, .042, INK)
        part("armbrace", 1, .551, v, .034, .183, .035, INK)


def _shelf(b, rng, x, z, facing):
    b.box("caseback", x, 1.106, z, .057, 2.212, 1.13, EDGE)
    cx = x+.184*facing
    for side in (-1, 1):
        b.box("upright", cx, 1.106, z+side*.556, .391, 2.212, .026, EDGE)
        b.box("cupboard", cx, .368, z+side*.272, .38, .66, .532, WOOD)
        b.box("knob", cx+.209*facing, .401, z+side*.067, .04, .128, .02, DARK)
    for level in range(5):
        base = .718+level*.37
        b.box("shelf", cx, base, z, .393, .032, 1.10, "#C9935B")
        if level == 4:
            break
        for i in range(rng.randint(7, 15)):
            h = rng.choice((.225, .277, .296, .318))
            dz = z-.501+i*.068
            b.box("folder", cx, base+.016+h/2, dz, .286, h, .063, rng.choice(COVERS))
            b.box("tag", cx+.145*facing, base+.11, dz, .007, .095, .043, PAPER)
    b.block(cx, z, .406, 1.129)


def office(b):
    """八个工位分两岛布置，窗侧设置会客和打印区。"""
    rng = Random(20200910)
    _curtains(b)
    _clock(b, 2.82, 4)
    for x in (3.057, 6.943):
        for z in (2.057, 3.467):
            b.box("divider", x, .713, z, .034, 1.393, 1.403, "#769993")
            b.box("dividertrim", x, 1.411, z, .047, .029, 1.403, METAL)
            for side in (-1, 1):
                _workstation(b, rng, x, z, side)
        b.block(x, 2.762, 2.55, 2.814)
    for z in (1.737, 2.894, 4.051):
        _shelf(b, rng, .153, z, 1)
        _shelf(b, rng, 9.847, z, -1)
    _pinboard(b, 9.82, 1.959, 6.166, 2.367, -1)
    b.box("sideboard", 9.526, .409, 6.209, .679, .807, 2.007, EDGE)
    b.block(9.444, 6.209, .844, 2.078)
    b.box("countertop", 9.498, .842, 6.209, .742, .056, 2.078, WOOD)
    b.box("copier", 9.466, 1.016, 6.562, .57, .292, .68, "#C6CFCA", bevel=.028)
    b.box("output", 9.153, 1.016, 6.562, .163, .105, .49, DARK)
    b.box("copies", 9.169, 1.086, 6.562, .28, .038, .324, PAPER)
    b.box("scanner", 9.466, 1.202, 6.562, .592, .085, .696, "#EBE9DF", bevel=.018)
    for z in (5.52, 5.829):
        _books(b, rng, 9.515, .87, z, 6)
    for side in (-1, 1):
        b.box("arm", .635, .349, 6.254+side*.976, .896, .691, .166, INK, bevel=.041)
        b.box("cushion", .68, .35, 6.254+side*.449, .724, .204, .884, DARK, bevel=.048)
    b.box("sofaback", .301, .514, 6.254, .246, .98, 1.952, INK, bevel=.054)
    b.box("sofabottom", .63, .145, 6.254, .821, .254, 1.94, INK)
    b.block(.635, 6.254, .902, 2.123)
    b.box("teatable", 1.882, .415, 6.254, .746, .066, 1.363, WOOD, bevel=.018, solid=True)
    for dx in (-.31, .31):
        for dz in (-.622, .622):
            b.box("tealeg", 1.882+dx, .197, 6.254+dz, .065, .39, .065, EDGE)
    _books(b, rng, 1.813, .448, 6.629, 3)
