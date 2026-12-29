"""筑梦楼公共空间的推定模块。

坐标以各房间入口左侧为原点，X 沿开间，Y 向上，Z 向后墙，单位为米。
墙体、天花、外窗、房间地面在楼层模型中生成。三、四楼两端卫生间的
性别分布和楼梯相对位置见 docs/evidence/hall.md。内部构造均待核实。
"""

from math import ceil, cos, radians, sin


STORY = 3.72
FRONT, TURN, END = 1.70, 5.70, 7.86
FLIGHTS = ((2.55, 4.85), (5.15, 7.45))
STEPS = 12

STEEL = "#849899"
DARK = "#375552"
CHROME = "#CBDBD8"
CERAMIC = "#F2F3EE"
STONE = "#D4D2C6"
HANDRAIL = "#904D32"
# 立柱的底座留在踏板或平台内，楼梯的通行边界仍用 FLIGHTS。
INSET = .055
FRONT_RAIL, TURN_RAIL = FRONT-INSET, TURN+INSET
GUARDS = tuple((a+INSET, c-INSET) for a, c in FLIGHTS)


def _rail(b, start, end, *, ends=(True, True), height=1.06):
    """每个接点只由相邻的一段建主柱和圆角。斜栏杆两端由对应平台建柱。"""
    x, h, z = start
    dx, dh, dz = (v - u for u, v in zip(start, end))
    length = (dx * dx + dz * dz) ** 0.5

    def point(t, offset):
        return (x + dx * t, h + dh * t + offset, z + dz * t)

    for offset, thickness, color, sides in (
        (height, .044, HANDRAIL, 12),
        (height-.068, .017, DARK, 8),
        (.185, .019, DARK, 8),
    ):
        b.rod("handrail", point(0, offset), point(1, offset), thickness, color, sides=sides, caps=False)

    def post(t, ground):
        u, _, w = point(t, 0)
        b.rod("post", (u, ground+.022, w), point(t, height-.022), .029, DARK, caps=False)
        b.rod("foot", (u, ground-.003, w), (u, ground+.024, w), .048, DARK)
        b.rod("socket", (u, ground+.022, w), (u, ground+.063, w), .036, STEEL)

    for t, owns_joint in enumerate(ends):
        if owns_joint:
            post(t, h+t*dh)
            b.ball("joint", *point(t, height), .051, .049, .051, HANDRAIL)
    stops = [0]
    if dh:
        # 每根主柱落到实际踏步中间，避免底座骑在两个不同高度的踏面上。
        for step in (2, 5, 8):
            t = (INSET+(step+.5)*(TURN-FRONT)/STEPS)/length
            post(t, h+(step+1)*dh/STEPS)
            stops.append(t)
    else:
        spans = ceil(length/1.24)
        for i in range(1, spans):
            post(i/spans, h)
            stops.append(i/spans)
    stops.append(1)
    for a, c in zip(stops, stops[1:]):
        divisions = ceil(length*(c-a)/.132)
        for i in range(1, divisions):
            t = a+(c-a)*i/divisions
            b.rod("picket", point(t, .185), point(t, height-.068), .011, STEEL, sides=6, caps=False)


def _flight(b, index):
    """两段归属于各自楼梯的下层，上一层只补前平台，避免重面。"""
    left, right = FLIGHTS[index]
    x, width = (left + right) / 2, right - left
    direction = 1 if index == 0 else -1
    start, end = (FRONT, TURN) if index == 0 else (TURN, FRONT)
    run = (TURN - FRONT) / STEPS
    rise = STORY / (2 * STEPS)
    base = index * STORY / 2
    b.sloping_slab("soffit", x, width-.006, (start, base-.012),
                   (end, base+STORY/2-.012), .19, "#DDDACE")
    for i in range(STEPS):
        edge = start + direction * i * run
        y = base + (i + 1) * rise
        z = edge + direction * run * 0.5
        b.box("concrete", x, y-.104, z, width, .154, run, "#CBC7BA")
        b.box("tread", x, y - 0.014, z, width + 0.018, 0.028, run, "#E2DECF")
        b.box("nosing", x, y - 0.012, edge - direction * 0.008,
              width + 0.018, 0.031, 0.016, "#BDB5A1")
        stripe = "#DCA949" if i in (0, STEPS - 1) else "#696F66"
        b.box("grip", x, y + 0.002, edge + direction * 0.04,
              width - 0.22, 0.004, 0.041, stripe)
        b.box("tread_seam", x, y + 0.001, z + direction * 0.035,
              0.007, 0.002, run - 0.075, "#B4AC9C")
    for u in GUARDS[index]:
        _rail(b, (u, base, start-direction*INSET), (u, base+STORY/2, end+direction*INSET),
              ends=(False, False))


def staircase(b, top=False, bottom=False):
    """四层楼梯间。按正面入楼梯间时的朝向，从右段上行，在后平台折返。"""
    left, right = FLIGHTS[0][0], FLIGHTS[1][1]
    (a0, c0), (a1, c1) = GUARDS
    mid = STORY / 2

    def front_rail(a, c, own=True):
        _rail(b, (a, 0, FRONT_RAIL), (c, 0, FRONT_RAIL), ends=(own, own))
        # 楼层平台用常规碰撞，斜段和转角平台则由 BuildingWalk.height 接管。
        b.block((a+c)/2, FRONT_RAIL, c-a, .088)

    # 首层大厅已有地板，其他楼层要补楼梯间开洞内的平台。
    if not bottom:
        b.box("landing", 5, -0.106, FRONT / 2, 9.8, 0.212, FRONT, STONE)
    for i, (a, c) in enumerate(FLIGHTS):
        if (i == 0 and top) or (i == 1 and bottom):
            front_rail(*GUARDS[i], own=False)
        else:
            b.box("warning", (a + c) / 2, 0.008, FRONT - 0.245,
                  c - a - 0.17, 0.01, 0.165, "#C8A153")
            for j in range(3):
                b.box("grip", (a + c) / 2, 0.015, FRONT - 0.30 + 0.055 * j,
                      c - a - 0.23, 0.005, 0.014, "#E9C975")

    for a, c in ((.185, a0), (c0, a1), (c1, 9.815)):
        front_rail(a, c)
    if top:
        return

    b.box("turn", 5, mid - 0.109, (TURN + END) / 2,
          right - left, 0.218, END - TURN, STONE)
    for u in (a0, c1):
        _rail(b, (u, mid, TURN_RAIL), (u, mid, END-.14), ends=(True, False))
    _rail(b, (a0, mid, END-.14), (c1, mid, END-.14))
    _rail(b, (c0, mid, TURN_RAIL), (a1, mid, TURN_RAIL))
    for i in range(2):
        _flight(b, i)
    for u in (3.77, 5.0, 6.23):
        b.box("tile_joint", u, mid + 0.001, (TURN + END) / 2,
              0.008, 0.002, END - TURN, "#B0AC9F")
    # 转角平台下的灯箱只对下一层楼梯可见。
    if not bottom:
        with b.finish("light"):
            b.box("landing_light", 5, mid - 0.25, 6.77, 1.47, 0.072, 0.22, CERAMIC)


def _tile_walls(b, stripe):
    """横向瓷砖带和勾缝。靠走廊一侧避开门洞。"""
    def facing(axis, plane, a, c, height=2.40):
        def piece(name, u, y, w, h, d, color):
            if axis == "x":
                b.box(name, plane, y, u, d, h, w, color)
            else:
                b.box(name, u, y, plane, w, h, d, color)

        mid, length = (a + c) / 2, c - a
        piece("wall_tile", mid, height / 2, length, height, 0.044, "#E4E9E4")
        piece("skirting", mid, 0.078, length, 0.15, 0.055, "#829891")
        piece("stripe", mid, 0.76, length, 0.127, 0.05, stripe)
        piece("border", mid, 2.27, length, 0.053, 0.054, stripe)
        for j in range(1, ceil(height / 0.30)):
            piece("tile_joint", mid, j * 0.30, length, 0.009, 0.048, "#BBCBC3")
        for j in range(1, ceil(length / 0.60)):
            piece("tile_joint", a + j * 0.60, height / 2, 0.009, height, 0.047, "#BBCBC3")

    for wall in (0.129, 4.871):
        facing("x", wall, 0.13, 7.80)
    for a, c in ((0.13, 0.72), (2.08, 4.87)):
        facing("z", 0.129, a, c)
    facing("z", 7.8, 0.13, 4.87)


def _basin(b, z):
    """台面的矩形留孔为 362 × 568 mm。外翻边包住四角，盆底向排水口收坡。"""
    x = .613

    def outline(y, rx, rz, radius):
        ring = []
        for i, (sx, sz) in enumerate(((1, 1), (-1, 1), (-1, -1), (1, -1))):
            for j in range(4):
                t = radians(90*i + 30*j)
                ring.append((x + sx*(rx-radius) + radius*cos(t), y,
                             z + sz*(rz-radius) + radius*sin(t)))
        return ring

    # 从底部沿外壁上翻，越过唇边再回到盆内。分段色差模拟底部和檐下的遮光。
    profile = (
        (.626, .034, .034, .030, '#A1AEAB'),
        (.637, .105, .170, .093, '#AFBFBD'),
        (.677, .159, .246, .086, '#CBD5D2'),
        (.741, .180, .283, .041, '#DEE5DF'),
        (.835, .180, .283, .041, CERAMIC),
        (.835, .210, .314, .049, '#B5C4BE'),
        (.846, .210, .314, .049, '#EBF0EF'),
        (.853, .201, .305, .049, '#FAFAF6'),
        (.853, .178, .279, .055, CERAMIC),
        (.843, .166, .268, .067, '#F8FAF5'),
        (.794, .157, .251, .083, '#E4ECE8'),
        (.722, .137, .211, .095, '#D8E4E0'),
        (.697, .106, .160, .085, '#D4E0DD'),
        (.686, .075, .115, .070, '#D3DEDC'),
        (.679, .034, .034, .030, '#C8D7D5'),
        (.626, .034, .034, .030, DARK),
    )
    b.loft('basin', [(outline(y, rx, rz, r), tint) for y, rx, rz, r, tint in profile])
    with b.finish('metal'):
        b.rod('drain', (x, .653, z), (x, .683, z), .038, CHROME, sides=20)
        b.rod('strainer', (x, .683, z), (x, .685, z), .026, DARK, sides=16)
        b.rod('plug', (x, .685, z), (x, .688, z), .020, STEEL, sides=16)
        b.rod('waste', (x, .32, z), (x, .654, z), .036, CHROME)
        b.rod('outlet', (x, .32, z), (.146, .32, z), .036, CHROME)


def _tap(b, z):
    """底圈压在石台上，出水嘴对准盆腔，压把与管身间保留暗缝。"""
    with b.finish('metal'):
        for y0, y1, radius, color in (
            (.837, .841, .054, DARK), (.841, .850, .051, CHROME),
            (.850, .864, .042, STEEL), (.864, 1.023, .034, '#B8C7C7'),
            (1.023, 1.028, .031, DARK), (1.028, 1.046, .033, CHROME),
        ):
            b.rod('tap', (.343, y0, z), (.343, y1, z), radius, color, sides=16)
        b.box('lever', .388, 1.052, z, .152, .021, .057, CHROME, bevel=.008)
        b.box('spout', .454, .994, z, .231, .043, .050, CHROME, bevel=.010)
        b.rod('aerator', (.543, .976, z), (.543, .958, z), .018, STEEL, sides=12)
        b.rod('mesh', (.543, .958, z), (.543, .955, z), .014, DARK, sides=12)


BASIN_CENTERS = tuple(1.75 + 1.20*i for i in range(4))


def basin_set(b):
    """同一套盆、龙头和管件在四间盥洗区实例化，局部 Z 原点在盆中心。"""
    with b.finish('tile'):
        _basin(b, 0)
    _tap(b, 0)


def _vanity(b, accent):
    """连续台面、台下盆、分块镜框与给排水。"""
    start = 1.15
    center = start + 2.40
    b.block(0.525, center, 0.77, 4.84)
    b.box("backsplash", 0.198, 0.887, center, 0.096, 0.204, 4.84, STONE)
    for x, w in ((0.337, 0.19), (0.846, 0.104)):
        b.box("counter", x, 0.791, center, w, 0.093, 4.84, STONE)
    b.box("counter_face", 0.839, 0.664, center, 0.092, 0.165, 4.84, "#BFC0AD")
    b.box("mirror_rail", 0.235, 2.27, center, 0.18, 0.063, 4.84, STEEL)
    with b.finish("light"):
        b.box("mirror_light", 0.328, 2.25, center, 0.036, 0.045, 4.78, "#FFF6D5")
    for i in range(5):
        z = start + 1.2 * i
        offset = .148 if i == 0 else -.148 if i == 4 else 0
        b.box("counter", 0.613, 0.791, z + offset,
              0.362, 0.093, .336 if i in (0, 4) else .632, STONE)
        if i % 2 == 0:
            b.box("support", 0.534, .3725, z, 0.667, .745, 0.09, "#CFD3C6")
    for i, z in enumerate(BASIN_CENTERS):
        with b.finish("metal"):
            b.box("mirror_base", .192, 1.616, z, .09, 1.17, 1.153, DARK, bevel=.010)
            b.box("mirror", .241, 1.616, z, .023, 1.112, 1.106, "#ACCAD0", bevel=.006)
        if i % 2 == 0:
            b.box("soap", 0.311, 1.355, z + 0.602, 0.181, 0.305, 0.181,
                  CERAMIC, bevel=0.024)
            b.box("soap_level", 0.407, 1.38, z + 0.602, 0.02, 0.123, 0.063, accent)
            b.box("dispenser", 0.398, 1.239, z + 0.602, 0.071, 0.072, 0.116, STEEL)


def _stall_door(b, x, z, angle, panel):
    """靠右墙的隔间门正对盥洗区，开启时转入隔间。"""
    width = 0.878
    hinge = z - width / 2
    theta = radians(angle)

    def point(along, outward=0):
        return (x + along * sin(theta) - outward * cos(theta),
                hinge + along * cos(theta) + outward * sin(theta))

    px, pz = point(width / 2)
    b.box("stall_door", px, 1.028, pz, 0.041, 1.73, width, panel, angle=theta)
    px, pz = point(width / 2, 0.023)
    b.box("door_trim", px, 1.79, pz, 0.012, 0.031, width - 0.008, "#C5DCD3", angle=theta)
    px, pz = point(width - 0.077)
    b.box("latch", px, 1.038, pz, 0.086, 0.186, 0.116, STEEL, angle=theta)
    px, pz = point(width - 0.077, 0.054)
    b.box("indicator", px, 1.082, pz, 0.019, 0.031, 0.074, "#90D3AD", angle=theta)
    for h in (0.328, 1.722):
        b.box("hinge", x, h, hinge, 0.064, 0.13, 0.071, CHROME)
    # 分段的碰撞范围跟随门页，保留实际打开部分。
    for j in range(6):
        px, pz = point(width * (j + 0.5) / 6)
        b.block(px, pz, sin(theta) * width / 6 + 0.032,
                cos(theta) * width / 6 + 0.032)


def _stalls(b, count, panel):
    pitch, end = 1.28, 7.62
    front, back = 2.99, 4.805
    center, depth = (front + back) / 2, back - front
    start = end - count * pitch
    mid = (start + end) / 2
    b.box("cap", front, 1.971, mid, 0.072, 0.066, count * pitch + 0.05, STEEL)
    b.box("back", back, 1.041, mid, 0.049, 1.86, count * pitch, "#C6D9D1", solid=True)
    for i in range(count + 1):
        z = start + i * pitch
        b.box("partition", center, 1.042, z, depth, 1.831, 0.044, panel, solid=True)
        b.box("partition_cap", center, 1.973, z, depth, 0.038, 0.063, STEEL)
        for x in (front, back):
            b.box("stall_foot", x, 0.073, z, 0.08, 0.146, 0.079, STEEL)
        if i == count:
            continue
        z += pitch / 2
        for sign in (-1, 1):
            b.box("jamb", front, 1.04, z + sign * 0.548, 0.055, 1.833, 0.181,
                  panel, solid=True)
        _stall_door(b, front, z, (85, 14, 60, 83, 6)[i], panel)

        pan_x = front + 1.22
        b.box("pan", pan_x, 0.034, z, 0.887, 0.067, 0.663, CERAMIC, bevel=0.02)
        b.box("bowl", pan_x, 0.072, z, 0.637, 0.016, 0.274, "#8D9A95")
        b.box("rim", pan_x + 0.336, 0.114, z, 0.13, 0.134, 0.333, CERAMIC, bevel=0.026)
        for sign in (-1, 1):
            for j in range(-2, 3):
                b.box("grip", pan_x + j * 0.112, 0.073, z + sign * 0.228,
                      0.024, 0.011, 0.131, "#CFD8D3")
        valve_x = back - 0.088
        b.rod("flush", (valve_x, 0.02, z), (valve_x, 0.93, z), 0.021, CHROME)
        b.box("valve", valve_x, 0.94, z, 0.137, 0.167, 0.132, STEEL)
        b.box("paper", pan_x - 0.15, 0.781, z + 0.543, 0.246, 0.23, 0.167, CERAMIC)


def _urinals(b, color):
    pitch, start = 0.84, 1.22
    b.block(4.414, start + pitch * 1.5, 0.88, 3 * pitch)
    for j in range(3):
        z = start + pitch * j
        b.box("screen", 4.43, 1.102, z, 0.853, 1.433, 0.049, color)
        b.box("screen_edge", 4.006, 1.102, z, 0.036, 1.444, 0.068, STEEL)
        z += pitch / 2
        b.box("urinal", 4.71, 0.807, z, 0.29, 0.755, 0.436, CERAMIC, bevel=0.059)
        b.box("basin", 4.491, 0.541, z, 0.376, 0.207, 0.452, CERAMIC, bevel=0.056)
        b.box("recess", 4.461, 0.65, z, 0.177, 0.013, 0.295, "#B5C5C5")
        b.box("sensor", 4.817, 1.316, z, 0.084, 0.203, 0.157, STEEL)
        b.box("button", 4.77, 1.324, z, 0.014, 0.051, 0.095, DARK)
        b.rod("waste", (4.699, 0.012, z), (4.699, 0.499, z), 0.052, CHROME)


def _utility_sink(b):
    """靠后墙的清洁池与独立水嘴。"""
    b.box("sink_base", 0.83, 0.133, 7.33, 1.05, 0.266, 0.842, STONE, solid=True)
    for x in (0.342, 1.318):
        b.box("sink_side", x, 0.35, 7.33, 0.074, 0.212, 0.842, CERAMIC)
    for z in (6.947, 7.713):
        b.box("sink_rim", 0.83, 0.35, z, 0.902, 0.21, 0.076, CERAMIC)
    b.rod("drain", (0.83, 0.264, 7.335), (0.83, 0.277, 7.335), 0.069, STEEL)
    b.rod("tap", (0.83, 0.915, 7.79), (0.83, 0.915, 7.452), 0.031, STEEL)
    b.rod("spout", (0.83, 0.915, 7.47), (0.83, 0.841, 7.47), 0.024, CHROME)
    b.rod("valve", (0.83, 0.915, 7.635), (0.83, 1.0, 7.635), 0.022, CHROME)
    b.box("handle", 0.83, 1.0, 7.635, 0.152, 0.033, 0.049, "#9D4A36")


def compact_restroom(b, male):
    """5 × 8 米示意开间。入口中心 x=1.4，走廊 z=0，右排隔间。"""
    panel = "#659591" if male else "#B77F72"
    with b.finish("tile"):
        _tile_walls(b, panel)
    b.box("privacy", 2.482, 1.196, 0.653, 0.127, 2.392, 1.026,
          "#D8E2D9", solid=True)
    b.box("privacy_end", 2.482, 1.21, 1.173, 0.146, 2.42, 0.054, DARK)
    b.box("privacy_band", 2.482, 0.766, 0.653, 0.14, 0.154, 1.026, panel)
    b.box("privacy_top", 2.482, 2.398, 0.653, 0.151, 0.044, 1.044, STEEL)
    b.box("privacy_return", 3.677, 1.021, 1.168, 2.287, 2.042, 0.045,
          "#D8E2D9", solid=True)
    with b.finish("tile"):
        _vanity(b, panel)
        _utility_sink(b)
    _stalls(b, 3 if male else 5, panel)
    if male:
        _urinals(b, panel)
    for x, z in ((1.513, 1.732), (1.827, 6.889)):
        b.box("floor_drain", x, 0.009, z, 0.22, 0.014, 0.22, STEEL)
        for j in range(-3, 4):
            b.box("grate", x + j * 0.025, 0.018, z, 0.012, 0.005, 0.177, DARK)
