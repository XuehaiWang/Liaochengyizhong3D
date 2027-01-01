"""双人并桌的日常学习用品示意。书页、书脊与封面使用网页端绘制的原创图集。

以坐下的学生为准，u 向右、v 朝黑板、h 向上，单位为米。
物品占地限制在 599 × 431 毫米的桌板内，书斗和椅子独立摆放。
"""

from math import cos, sin, tau
from random import Random

TOP = .7655
PAPER = '#EEE8D9'
COVERS = ('#47857A', '#AF6142', '#337995', '#617AB3', '#C19B52', '#688768', '#806785', '#B35255')
CLOTH = ('#354C61', '#935354', '#485C76', '#48837C', '#43454B', '#9D8273', '#506582')
INK = ('#1E344A', '#213451', '#A43735', '#31588E', '#3C4146')

# 每个字母是一个座位。p 横摞、s 书立、l 轻装、r 收起。大小写决定左右。
# 列从走廊排到外窗，行从讲台排到后门。没有采用真实班号、姓名或座次。
ROWS = (
    'pLlPPp',
    'plpPlL',
    'pPlpPl',
    'LpPplP',
    'plPPll',
    'lPpLSr',
    'PrlpPl',
)


def frame(x, y, z, angle=0):
    c, s = cos(angle), sin(angle)

    def point(u, v, h=0):
        return (x-v*c-u*s, y+h, z+v*s-u*c)

    return point


# 对应 web/indoor/stationery.js 的 2048 × 1536 图集。内缩边界防止远景串色。
def patch(x, y, w, h, margin=4):
    l, r = (x+margin)/2048, (x+w-margin)/2048
    t, b = (y+margin)/1536, (y+h-margin)/1536
    return ((l, b), (r, b), (r, t), (l, t))


def cover(i):
    return patch(i*256, 768, 256, 384)


def spine(i):
    return patch(0, 1152+i*48, 512, 48)


EDGES = patch(512, 1152, 512, 80)


def volume(b, origin, w, d, h, subject, angle=0, across=True, exposed=True, jacket=None):
    """保留每册封面和侧面，底部贴住下一册。上下摞放时仍能看见不齐的书角。"""
    at = frame(*origin, angle)
    l, r, f, a = -w/2, w/2, -d/2, d/2
    tint = COVERS[subject]
    for i, ((u, v), (t, q)) in enumerate((((l, f), (r, f)), ((r, f), (r, a)),
                                          ((r, a), (l, a)), ((l, a), (l, f)))):
        bound = i == (0 if across else 3)
        b.quad([at(u, v), at(t, q), at(t, q, h), at(u, v, h)],
               tint if bound else PAPER, spine(subject) if bound else EDGES)
    # 四边错开时，下层露出的书角也需要顶面。
    uv = jacket or cover(subject)
    b.quad([at(l, f, h), at(r, f, h), at(r, a, h), at(l, a, h)], tint,
           (uv[3:] + uv[:3] if across else uv) if exposed else None)


def pile(b, rng, origin, count, notebook=False, facing=0):
    x, y, z = origin
    for n in range(count):
        w, h = rng.uniform(.151, .17), rng.uniform(.009, .018)
        d = w*rng.uniform(1.31, 1.405)
        subject = rng.randrange(8)
        center = (x+rng.uniform(-.008, .008), y, z+rng.uniform(-.006, .006))
        angle = facing+rng.uniform(-.103, .103)
        jacket = None
        if n == count-1:
            if notebook:
                jacket = patch(1024, 1152, 256, 384)
            elif rng.random() < .4:
                jacket = patch(1280, 1152, 256, 384)
        volume(b, center, w, d, h, subject, angle, across=False, exposed=n == count-1, jacket=jacket)
        y += h
        if rng.random() < .52:
            b.box("tab", *frame(*center, angle)(rng.uniform(-.06, .06), -d/2-.005, h-.002),
                  .014, .0014, .017, rng.choice(('#E4AA5B', '#82B9B4', '#E18576')), angle=angle)


def tray(b, rng, x, z):
    """几叠错开的薄讲义和厚课本，书口朝外。最上层不超过书斗的下沿。"""
    for side in (-1, 1):
        if rng.random() < (.07 if side < 0 else .23):
            continue
        base = .5845
        for n in range(rng.randint(2, 4)):
            h = rng.uniform(.013, .03)
            pos = x+rng.uniform(-.011, .046), base, z+side*rng.uniform(.111, .118)
            volume(b, pos, .198, rng.uniform(.229, .264), h, rng.randrange(8),
                   angle=rng.uniform(-.049, .049), across=False, exposed=False)
            base += h


def bookends(b, rng, at):
    """两片折弯薄板夹住一排高矮不同的课本，脊背朝学生。"""
    steel = rng.choice(('#8A9FA3', '#4E6F7A', '#BCC0B0'))
    widths = [rng.uniform(.012, .022) for _ in range(8)]
    left = -sum(widths)/2
    b.box('bookend base', *at(0, 0, .0018), .166, .0036, .19, steel)
    for side in (-1, 1):
        b.box('bookend', *at((.002-left)*side, -.011, .065), .125, .126, .0035, steel)
    for i, w in enumerate(widths):
        d, h = rng.uniform(.134, .171), rng.uniform(.195, .25)
        shift = rng.uniform(-.009, .009)
        low, f, a = .0036, -d/2+shift, d/2+shift
        l, r = left, left+w
        subject = (i+2*rng.randrange(4)) % 8
        tint, uv = COVERS[subject], spine(subject)
        # 书脊上的字自上而下。相邻书之间的封面保留，能从较矮的册子上方看到。
        b.quad([at(l, f, low), at(r, f, low), at(r, f, h), at(l, f, h)], tint, uv[1:]+uv[:1])
        b.quad([at(l, f, h), at(r, f, h), at(r, a, h), at(l, a, h)], PAPER, EDGES[1:]+EDGES[:1])
        b.quad([at(r, a, low), at(l, a, low), at(l, a, h), at(r, a, h)], PAPER, EDGES[1:]+EDGES[:1])
        for u, v, t in ((l, a, f), (r, f, a)):
            b.quad([at(u, v, low), at(u, t, low), at(u, t, h), at(u, v, h)], tint, cover(subject))
        left = r


def spread(b, at, page, w, d, sheet=False):
    """沿书脊做连续折面。散页只有很薄的一层，笔记本的书口略微下垂。"""
    tex = patch(page % 4 * 512, page // 4 * 384, 512, 384)
    curve = [(0, .0031), (.94, .0031), (.99, .007), (1, .011)] if sheet else [
        (0, .006), (.39, .010), (.47, .009), (.5, .0045), (.53, .009), (.62, .011), (1, .007)]
    f, a = -d/2, d/2
    for (t, h), (s, k) in zip(curve, curve[1:]):
        l, r = (t-.5)*w, (s-.5)*w
        u = lambda t: tex[0][0]*(1-t)+tex[1][0]*t
        top = [(u(t), tex[0][1]), (u(s), tex[0][1]), (u(s), tex[2][1]), (u(t), tex[2][1])]
        b.quad([at(l, f, h), at(r, f, k), at(r, a, k), at(l, a, h)], '#FCFAEF', top)
        b.quad([at(l, f), at(r, f), at(r, f, k), at(l, f, h)], PAPER, EDGES)
        b.quad([at(r, a), at(l, a), at(l, a, h), at(r, a, k)], PAPER, EDGES)
    for (s, h), (v, t) in zip((curve[0], curve[-1]), ((a, f), (f, a))):
        u = (s-.5)*w
        b.quad([at(u, v), at(u, t), at(u, t, h), at(u, v, h)], PAPER, EDGES)


def pen(b, rng, at, color):
    # 笔帽较粗，笔握前端和笔帽前沿为两个支点。
    def line(u, v):
        return at(u, v, .003 + (v+.061)*(.0046-.003)/.089)

    b.rod('tip', line(0, -.071), line(0, -.061), .0015, '#858878', sides=5, smooth=True)
    b.rod('grip', line(0, -.061), line(0, -.033), .003, color, sides=6, smooth=True)
    b.rod('barrel', line(0, -.033), line(0, .028), .0034, rng.choice(('#C8D5D6', color)), sides=6, smooth=True)
    b.rod('cap', line(0, .028), line(0, .071), .0046, color, sides=7, smooth=True)
    b.rod('clip', at(.003, .034, .009), at(.002, .066, .009), .0011, '#BCC8C6', sides=4)


def case(b, rng, at, angle):
    cloth = rng.choice(CLOTH)
    b.box('pencil case', *at(0, 0, .021), .065, .042, .18, cloth, angle=angle, bevel=.012)
    b.box('zipper', *at(0, 0, .042), .006, .002, .151, '#283C43', angle=angle)
    b.box('pull', *at(.061, .004, .044), .012, .003, .018, '#B3AF9C', angle=angle)
    b.box('sewn patch', *at(-.041, -.017, .042), .011, .0014, .032, '#DEC7A4', angle=angle)


def flask(b, rng, at, variant):
    tint = ('#659B9B', '#B47C71', '#E4D4BD', '#55738B', '#A2A585', '#4B5658')[variant % 6]
    lid = ('#2F474E', '#DFE0D3', tint)[variant % 3]
    radius, height = rng.uniform(.031, .037), rng.uniform(.148, .208)
    # 压底、杯肚、收肩、金属口圈。杯身连续光滑，杯盖保留硬边。
    rings = []
    for y, r, color in ((0, .89, lid), (.006, 1, tint), (height-.013, 1, tint),
                        (height, .84, tint), (height+.008, .84, '#CBCCBD')):
        rings.append(([at(radius*r*cos(tau*i/12), -radius*r*sin(tau*i/12), y)
                       for i in range(12)], color))
    b.loft('thermos', rings)
    b.rod('lid', at(0, 0, height+.008), at(0, 0, height+.035), radius*.93, lid, sides=12, smooth=True)
    b.rod('lid top', at(0, 0, height+.035), at(0, 0, height+.037), radius*.66, tint, sides=12, smooth=True)
    b.box('latch', *at(0, -radius*.91, height+.019), .008, .014, .014, '#BEC3B9', bevel=.002)


def pen_cup(b, rng, at):
    """黑色笔筒，笔杆倾斜靠住筒口，一侧放直尺。"""
    b.rod('holder', at(0, 0), at(0, 0, .092), .032, '#3F474E', sides=10, smooth=True)
    b.rod('rim', at(0, 0, .092), at(0, 0, .097), .033, '#63686B', sides=10, smooth=True)
    b.rod('interior', at(0, 0, .097), at(0, 0, .098), .03, '#222829', sides=10)
    for i, tint in enumerate(('#293946', '#4C709D', '#B45757', '#B2C0C1', '#658C73', '#30577B')):
        u, v = cos(i*tau/6), sin(i*tau/6)
        h = rng.uniform(.131, .173)
        mid = at(u*.029, v*.029, h-.026)
        b.rod('barrel', at(u*.017, v*.017, .095), mid, .004, '#DDDACB', sides=5, caps=False, smooth=True)
        b.rod('cap', mid, at(u*.034, v*.034, h), .0045, tint, sides=5, smooth=True)
    b.box('ruler', *at(-.005, .002, .149), .003, .105, .018, '#DEC795')
    b.quad([at(u, 0, h) for u, h in ((-.014, .098), (.004, .098), (.004, .201), (-.014, .201))],
           '#DEC795', patch(1824, 1320, 40, 216, 1))


def tissues(b, at, index):
    wrap = ('#BBC497', '#8CB1B2', '#B0C1D4', '#D0B68C')[index % 4]
    b.box('tissues', *at(0, 0, .024), .079, .048, .149, wrap, bevel=.009)
    b.box('opening', *at(0, 0, .048), .027, .002, .102, '#767E78')
    # 一张抽出的薄纸，保留背面，从讲台也能看到。
    left, right = at(-.026, .006, .087), at(.034, .017, .074)
    for folds, color in (([at(-.047, -.005, .049), at(.04, -.004, .049), right, left], '#FBFAE9'),
                         ([left, right, at(.045, -.016, .063), at(-.031, -.025, .066)], '#F6F5EC')):
        b.quad(folds, color)
        b.quad(folds[::-1], color)


def timetable(b, at):
    """照片可见红边小卡，内容不清。以匿名的示例课表代替。"""
    b.box('card border', *at(0, 0, .0007), .078, .0014, .104, '#B66B5F')
    b.quad([at(u, v, .0019) for u, v in ((-.049, -.036), (.049, -.036), (.049, .036), (-.049, .036))],
           '#F8F4E9', patch(1824, 1152, 224, 164, 2))


def desktop(b, x, z, index):
    # 日常陈设依据年级组图集里的书斗、垫板和文具。切到公开课时只保留纸笔。
    rng = Random(41170+index)
    pattern = ROWS[index//6][index%6]
    side = -1 if pattern.isupper() else 1
    kind = pattern.lower()
    at = frame(x, TOP, z)
    if kind == 'r':
        return
    page = {16: 0, 17: 6, 27: 1, 28: 7, 40: 0}.get(index, rng.randrange(8))
    closed = index in (1, 5, 7, 14, 20, 22, 26, 33, 41)
    u = -side*(.109 if kind == 'p' else .092 if kind == 's' else rng.uniform(.014, .073))
    v = rng.uniform(-.066, -.043)
    angle = rng.uniform(-.119, .119)
    w = rng.uniform(.294, .318)
    with b.finish('paper'):
        if closed:
            volume(b, at(u, v), .159, .221, .012, rng.randrange(8), angle, across=False)
        else:
            spread(b, frame(*at(u, v), angle), page, w, w*.72, page >= 6)
        q = u+side*(.118 if closed else w/2+.019)
        if not closed or rng.random() < .4:
            pen(b, rng, frame(*at(q, -.095), rng.uniform(-.054, .054)), rng.choice(INK))

    with b.finish('personal'):
        if kind == 'p':
            pile(b, rng, at(side*.192, .02), rng.randint(2, 5), index in (0, 16, 23, 27, 39))
        if kind == 's':
            bookends(b, rng, frame(*at(side*.19, .092)))
        if index in (0, 5, 8, 12, 14, 16, 19, 22, 25, 27, 30, 33, 39):
            # 深色垫板占桌面一侧，另一角留给小卡片。
            b.box('writing pad', *at(u, -.05, .0007), .285, .0014, .335, '#343E49')
            timetable(b, frame(*at(u-side*.08, .148)))
        if index in (0, 4, 16, 19, 27, 33, 39):
            pen_cup(b, rng, frame(*at(side*.046, .155)))
        elif index in (1, 3, 8, 10, 14, 23, 29, 32, 36, 41):
            flask(b, rng, frame(*at(side*.04, .156)), index//2)
        if index in (2, 3, 4, 6, 7, 9, 11, 13, 15, 17, 21, 23, 24, 28, 29, 31, 34, 36, 40):
            a = rng.uniform(-.13, .13)
            case(b, rng, frame(*at(u-side*.033, .139), a), a)
        if index in (2, 11, 17, 25, 37):
            tissues(b, frame(*at(side*.164, .129)), index)
        if index in (3, 7, 10, 13, 16, 25, 27, 31, 34, 39):
            pen(b, rng, frame(*at(q+side*.023, -.107),
                              -.061*side), '#A43939')
