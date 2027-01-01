"""浅灰椅壳、提手和通风槽。"""
from math import cos, pi, sin

# 上翻处的截面与靠背下缘逐点衔接。
ACROSS = (-1, -.7, 0, .7, 1)


def _join(u):
    # 略向两边上扬，避免三角化时把一条直边的中间控制点全部略去。
    return .494+.006*(u/.131)**2


def seat_pan(b, x, z, shell):
    # 座面前沿圆收，中央略低，后缘翻起接到靠背下缘。沿横截面先走底面再回到上面。
    sections = []
    for dx, y, width, angle, curve in [
        (-.187, .421, .137, .60, 0), (-.18, .427, .164, .32, 0),
        (-.16, .433, .181, .1, 0), (-.125, .435, .19, 0, 0),
        (-.04, .431, .19, 0, 0), (.046, .43, .182, 0, .19),
        (.082, .433, .171, 0, .33), (.1125, .441, .152, pi/6, .33),
        (.135, .4635, .136, pi/3, .33)
    ]:
        ring = []
        for side in (1, -1):
            for t in ACROSS[::side]:
                dz = t*width
                offset = side*.007-.011*t*t*cos(angle)
                ring.append((x+dx+offset*sin(angle)-curve*dz*dz, y-offset*cos(angle), z+dz))
        sections.append((ring, shell))
    lip = []
    for side in (1, -1):
        for t in ACROSS[::side]:
            u = .131*t
            h = _join(u)
            lip.append((x+.143+side*.007+(h-.494)*.093-.33*u*u, h, z+u))
    sections.append((lip, shell))
    b.loft('curved seat', sections)
    lip = sections[0][0]
    for i in range(len(ACROSS)-1):
        b.quad([lip[i], lip[i+1], lip[-2-i], lip[-1-i]], shell)


def seat_back(b, x, z, shell):
    # 外轮廓圆角收肩，椭圆提手与六道细槽直接开孔，避免分段拼板的接缝。
    contour = [(.131*t, _join(.131*t)) for t in ACROSS] + [
        (.134, .529), (.174, .701), (.18, .759), (.178, .798), (.167, .818), (.144, .831), (0, .838),
        (-.144, .831), (-.167, .818), (-.178, .798), (-.18, .759), (-.174, .701), (-.134, .529)]
    handle = [(.068*cos(k*pi/7), .765-.036*sin(k*pi/7)) for k in range(14)]
    holes = [[(u-.008, .53), (u-.008, .688), (u-.004, .696), (u+.004, .696),
              (u+.008, .688), (u+.008, .53), (u+.004, .522), (u-.004, .522)]
             for u in (-.115, -.069, -.023, .023, .069, .115)]
    b.cut_panel([contour, handle, *holes], lambda u, h: (x+.15+(h-.494)*.093-.33*u*u, h, z-u),
                (-.014, 0, 0), shell)
    # 加强肋在相邻通风槽之间，随靠背向后倾斜，避免挡住开孔。
    for j in range(-2, 3):
        u = j*.046
        b.rod('rib', (x+.155-.33*u*u, .55, z-u), (x+.167-.33*u*u, .682, z-u),
              .004, '#B0B0AA', sides=5, caps=False, smooth=True)
