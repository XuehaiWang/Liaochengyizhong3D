"""教室弧背椅、侧挂书包和单人课桌。"""
from math import cos, pi, sin
from random import Random
from . import stationery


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
