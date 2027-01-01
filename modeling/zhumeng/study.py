"""筑梦楼教室和教师办公室的可复用陈设。

单位为米，房间西北角为原点，Y 轴向上。局部 Z=0 对应廊侧，Z=8 为外窗。
以常见高中教室尺度设计的示意陈设，桌椅数量、家具风格均可按后续校友资料修订。
模块不依赖场景全局状态，可在创建 Blender 对象前使用记录器核对通行范围。
"""

from math import cos, pi, sin
from random import Random

from . import stationery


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
        (.187, .234, "#502F2D"), (.202, .227, "#793F34"), (.202, .214, "#462C29"),
        (.196, .209, "#B7AC8A"), (.189, .209, DARK), (.189, 0, "#F9F4E7"),
    ], sides=48)
    for i in range(60):
        angle = i*pi/30
        def mark(r):
            return (.191, y+r*cos(angle), z+r*sin(angle))
        length = .024 if i%15 == 0 else .017 if i%5 == 0 else .009
        b.rod("clockmark", mark(.192-length), mark(.192), .004 if i%5 == 0 else .0017, DARK, sides=4)
    b.rod("hour", (.198, y, z), (.198, y+.058, z+.086), .010, INK)
    b.rod("minute", (.207, y, z), (.207, y+.100, z-.122), .006, INK)
    b.rod("second", (.216, y+.036, z+.012), (.216, y-.15, z-.05), .0032, COVERS[1], sides=6)
    b.rod("pivot", (.193, y, z), (.221, y, z), .014, INK, sides=12)
    b.rod("pin", (.22, y, z), (.224, y, z), .007, "#C7AC6C", sides=10)


def _front_wall_clock(b):
    # 比照多个班级的正面照。钟面与右侧国旗等比安装，避免按教室宽度拉伸。
    _clock(b)
    for i in range(12):
        a = (i+1)*pi/6
        y, z = 2.856+.139*cos(a), -.139*sin(a)
        b.quad([(.19, y+v, z-u) for u, v in ((-.022, -.022), (.022, -.022),
                                              (.022, .022), (-.022, .022))],
               '#F9F4E7', stationery.patch(1536+64*(i%4), 1152+64*(i//4), 64, 64, 1))
    b.box('flag frame', .14, 2.866, -.619, .03, .419, .614, '#D4D0C4')
    b.quad([(.157, 2.866+v, -.619-u) for u, v in ((-.288, -.192), (.288, -.192),
                                                  (.288, .192), (-.288, .192))],
           '#C8382D', stationery.patch(1536, 1344, 288, 192, 1))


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
        ("A", "clock", _front_wall_clock, 4.31),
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
    b.box("pelmet", .222, 2.435, 4, .102, .133, 5.66, "#DDCC94", bevel=.009)
    b.box("rail", .234, 1.714, 1.18, .074, 1.334, .134, "#DDD09C")
    for z in (2.41, 5.59):
        for side in (-1, 1):
            b.rod("suspension", (1.024, 2.936, z+side*.611),
                  (1.024, 3.52, z+side*.611), .007, '#DAD9D0')
        b.box("board lamp", 1.024, 2.919, z, .134, .108, 1.774, '#DDDDD8', bevel=.018)
        b.box("reflector", .983, 2.86, z, .057, .016, 1.709, '#FFFDEA')
    # 示意讲桌在粉笔槽与第一排之间留出双向通道，讲桌阴影见 classroom.js。
    x = 1.32
    b.box("consolebase", x, .06, 4, .66, .12, 1.572, "#80827D")
    b.box("lectern", x, .526, 4, .595, .816, 1.48, "#D0C9B6")
    b.box("lecturepanel", x+.318, .565, 4, .04, .633, 1.204, "#DDE0D2")
    b.box("lecterntop", x, .965, 4, .71, .071, 1.65, "#B48858", bevel=.015, solid=True)
    b.box("rim", x+.329, 1.025, 4, .043, .078, 1.64, "#B68958", bevel=.007)
    for z in (3.288, 4.712):
        b.box("silvertrim", x+.306, .526, z, .022, .816, .027, "#D4BA8B")
    b.box("monitorfoot", x+.022, 1.018, 3.568, .179, .035, .315, DARK)
    b.box("monitorarm", x+.024, 1.113, 3.568, .038, .182, .047, DARK)
    b.box("monitor", x+.025, 1.244, 3.568, .046, .272, .485, INK, bevel=.009)
    b.box("display", x, 1.244, 3.568, .007, .237, .443, "#3C5C67")
    # 讲义朝向老师，讲桌一角放木制粉笔盒、板擦和几册教辅。
    with b.finish('paper'):
        stationery.pile(b, rng, (x+.081, 1.001, 4.48), 3, notebook=True, facing=pi)
        stationery.spread(b, stationery.frame(x-.17, 1.001, 4.09, pi-.054), 6, .33, .24, True)
        stationery.pen(b, rng, stationery.frame(x-.157, 1.001, 4.308, .23), '#A53A32')
    b.box('chalk caddy', x+.15, 1.048, 3.32, .227, .094, .136, '#B28955', bevel=.006)
    b.box('chalk caddy lining', x+.15, 1.095, 3.32, .21, .003, .119, '#634637')
    for i in range(4):
        b.box('board eraser', x+.073+i*.048, 1.129, 3.32, .038, .079, .097,
              ('#61816B', '#859879')[i%2], bevel=.006)
        b.box('felt', x+.053+i*.048, 1.129, 3.32, .008, .074, .093, '#434744')
    b.rod("micstem", (x+.285, 1.001, 4.04), (x+.174, 1.316, 4.04), .009, DARK)
    b.rod("mic", (x+.186, 1.316, 4.04), (x+.094, 1.341, 4.04), .024, INK)


def _chair(b, x, z, index):
    """浅灰塑料椅。靠背轻微后倾，上沿有提手，腰部留六道通风槽。"""
    shell = ('#999993', '#9D9B96', '#999B9B', '#A6A39B')[index % 4]
    frame = '#939B9B'
    b.box('seat', x, .438, z, .331, .031, .367, shell, bevel=.012)
    for s in (-1, 1):
        dz = z+.145*s
        for t in (-1, 1):
            foot = (x+t*.145, .015, dz+s*.012)
            b.rod('chairleg', foot, (x+t*.108, .425, dz), .0105, frame, sides=6, caps=False, smooth=True)
            b.box('plug', foot[0], .009, foot[2], .025, .018, .025, '#4D5556')
        b.box('seatbrace', x, .411, dz, .304, .027, .019, frame)
        b.rod('post', (x+.129, .405, dz), (x+.14, .619, dz), .0115, frame, sides=6, caps=False, smooth=True)
        b.rod('rivet', (x+.144, .598, dz), (x+.156, .598, dz), .008, '#747D7F', sides=7, smooth=True)
    b.rod('footbar', (x-.127, .198, z-.151), (x-.127, .198, z+.151), .01, frame, sides=6, caps=False, smooth=True)

    # 外轮廓圆角收肩，椭圆提手与六道细槽直接开孔，避免分段拼板的接缝。
    contour = [(-.141, .494), (.141, .494), (.156, .507), (.18, .759),
               (.178, .798), (.167, .818), (.144, .831), (0, .838),
               (-.144, .831), (-.167, .818), (-.178, .798), (-.18, .759), (-.156, .507)]
    handle = [(.072*cos(k*pi/7), .765-.027*sin(k*pi/7)) for k in range(14)]
    holes = [[(u-.007, .546), (u-.007, .664), (u-.0035, .67), (u+.0035, .67),
              (u+.007, .664), (u+.007, .546), (u+.0035, .54), (u-.0035, .54)]
             for u in (-.115, -.069, -.023, .023, .069, .115)]
    b.cut_panel([contour, handle, *holes], lambda u, h: (x+.15+(h-.49)*.093-.33*u*u, h, z-u),
                (-.014, 0, 0), shell)


def _schoolbag(b, rng, x, z, side, tote):
    """把书包、帆布袋挂到并桌外侧的挂钩上。袋身宽边顺着走道。"""
    tint = rng.choice(('#2D465D', '#516976', '#D4CAB5', '#284D65', '#345553', '#884E52'))
    edge = '#867662' if tint == '#D4CAB5' else '#35414C'

    def pt(u, y, extra=0):
        return (x+.035+u, y, z+side*(.335+extra))

    for s in (-1, 1):
        b.rod('handle', pt(.091*s, .548), (x+.065, .688, z+side*.302),
              .008 if tote else .012, edge, sides=5, caps=False, smooth=True)
    if tote:
        b.box('canvas bag', *pt(0, .391), .254, .335, .081, tint, bevel=.024)
        b.box('top seam', *pt(0, .536), .256, .019, .085, edge)
        for s in (-1, 1):
            b.box('canvas strap', *pt(s*.091, .493, .041), .016, .111, .004, edge)
        b.box('patch', *pt(0, .483, .041), .07, .023, .003, '#C1B69A')
    else:
        b.box('bag', *pt(0, .363), .266, .395, .097, tint, bevel=.031)
        for s in (-1, 1):
            b.box('webbing', *pt(s*.085, .449, .048), .017, .139, .006, edge)
            b.box('buckle', *pt(s*.085, .413, .052), .021, .023, .009, '#657073', bevel=.003)
        b.box('pocket', *pt(0, .303, .057), .208, .164, .051, rng.choice((tint, edge)), bevel=.019)
        b.box('zipper', *pt(0, .351, .084), .169, .007, .005, edge)
        b.box('zip pull', *pt(-.052, .34, .088), .008, .023, .005, '#AAB3B2')
        b.box('tag', *pt(0, .467, .05), .055, .016, .003, '#DBCEB3')


def _student(b, rng, x, z, index):
    # 浅灰单人桌、钢架、桌脚防滑套和敞口书斗。
    top = rng.choice(('#BBB6AC', '#B9B7B2', '#B2AEA7', '#BFBAB0'))
    steel = '#AFB4B3'
    b.box("desk", x, .753, z, .431, .025, .599, top, bevel=.008)
    b.box("edging", x, .736, z, .423, .009, .591, '#857F74')
    b.box("tray", x-.006, .577, z, .362, .015, .532, '#787A77')
    b.box("modesty", x-.179, .657, z, .018, .15, .532, '#979B98')
    for s in (-1, 1):
        dz = z+s*.255
        b.box("traywall", x-.006, .657, dz, .354, .15, .016, '#8F928E')
        b.box("deskleg", x, .305, dz, .053, .558, .031, steel)
        b.box("sleeve", x, .504, dz, .061, .137, .038, '#919998')
        b.box("deskfoot", x, .019, dz, .398, .038, .037, steel)
        for end in (-1, 1):
            b.box("end cap", x+end*.19, .024, dz, .022, .037, .043, '#656867')
    # 过道上的书包厚度计入下方的通行边界。
    side = 1 if index % 2 else -1
    b.box("hanger", x+.065, .713, z+side*.281, .031, .037, .029, steel)
    b.box("hook", x+.065, .689, z+side*.298, .019, .018, .042, steel)
    local = Random(6831+index)
    with b.finish('personal'):
        if index in (0, 2, 5, 7, 8, 10, 12, 15, 17, 19, 22, 24, 26, 29, 32, 33, 35, 38, 40):
            _schoolbag(b, local, x, z, side, index in (2, 7, 12, 19, 29, 33))
        stationery.tray(b, local, x, z)
    _chair(b, x+rng.uniform(.35, .404), z+rng.uniform(-.027, .027), index)
    stationery.desktop(b, x, z, index)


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
    # 电视下方为带托板和脚轮的双柱移动支架。
    b.box("shelf", .314, .918, 6.66, .27, .036, 1.16, '#374047', bevel=.006)
    for side in (-1, 1):
        u = 6.66+side*.493
        b.box("stand", .226, .665, u, .069, 1.217, .067, INK)
        b.box("base", .30, .082, u, .358, .04, .063, INK)
        for dx in (-.105, .105):
            b.rod('wheel', (.3+dx, .039, u-.025), (.3+dx, .039, u+.025), .039, '#383F42')
    b.box('air conditioner', 1.415, 2.908, .304, 1.102, .356, .312, '#E6E6DE', bevel=.042)
    b.box('vent', 1.415, 2.784, .452, .943, .041, .054, '#535D5F')
    b.box('louver', 1.415, 2.787, .482, .944, .013, .011, '#CBCCC3')
    b.box('power', 1.827, 2.89, .462, .044, .009, .006, '#47806D')
    b.block( .297, 6.66, .352, 2.27)
    _curtains(b)
    for row, x in enumerate(ROWS_X):
        for pair, middle in enumerate(DESK_PAIRS_Z):
            for i in (0, 1):
                index = row*6+pair*2+i
                # 每组同桌有厘米级前后误差，首尾均不越出原有碰撞范围。
                shift = Random(514+index//2).uniform(-.008, .008) if 0 < row < 6 else 0
                _student(b, rng, x+shift, middle+(i-.5)*.613, index)
    x1, x2 = ROWS_X[0]-.216, ROWS_X[-1]+.586
    for middle in DESK_PAIRS_Z:
        b.block((x1+x2)/2, middle, x2-x1, 1.468)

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
