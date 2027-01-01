"""教室弧背椅、侧挂书包和单人课桌。"""
from math import cos, pi, sin
from random import Random
from .seat_back import seat_back, seat_pan
from . import stationery


def _tube_frame(b, x, z, side):
    """每侧一根弯管。两端外撇，中段贴在座面下面。"""
    # 沿管心取点，弯头和长直段共享截面。每个截面只用六点。
    half = [(.169, .014, 1.41), (.112, .363, 1.41),
            (.096, .394, .77), (.057, .409, 0)]
    spine = [(-u, h, slope) for u, h, slope in half]
    spine.extend((u, h, -slope) for u, h, slope in reversed(half))
    rings = []
    for u, h, slope in spine:
        center = z+side*(.147+.045*(.409-h))
        ring = []
        for j in range(6):
            r, v = .0105*cos(j*pi/3), .0105*sin(j*pi/3)
            ring.append((x+u+r*sin(slope), h-r*cos(slope), center+v))
        rings.append((ring, '#D2D6D5'))
    b.loft('chair frame', rings)
    for end in (-1, 1):
        b.box('plug', x+end*.169, .01, z+side*.165, .025, .02, .025, '#414648')


def _chair(b, x, z, index):
    """视频中浅灰椅壳从座面上翻到靠背，中间没有独立靠背支柱。"""
    shell = ('#C6C6C2', '#C8C7C3', '#C4C7C7', '#CBCAC6')[index % 4]
    seat_pan(b, x, z, shell)
    seat_back(b, x, z, shell)
    for s in (-1, 1):
        _tube_frame(b, x, z, s)
        b.box('seat brace', x+s*.056, .421, z, .031, .025, .31, '#A9B2B2')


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
    # 依视频示意灰白薄桌板、深色书斗和下托板。桌面与书斗底的承书标高不变。
    top = rng.choice(('#D9D8D6', '#D7D6D4', '#D2D1D0', '#DAD9D8'))
    steel = '#D0D5D5'
    b.box("desk", x, .755, z, .431, .021, .599, top, bevel=.008)
    b.box("edging", x, .742, z, .423, .006, .591, '#A19E9C')
    b.box("tray", x-.004, .577, z, .392, .015, .532, '#51575D')
    b.box("modesty", x-.192, .661, z, .016, .157, .532, '#343B44')
    b.box("shelf", x-.006, .512, z, .366, .013, .529, '#424951')
    b.box("shelf lip", x+.174, .516, z, .012, .021, .529, '#586068')
    for s in (-1, 1):
        dz = z+s*.255
        b.box("traywall", x-.004, .661, dz, .391, .157, .016, '#AEB5B7')
        b.box('tray hem', x+.185, .661, dz, .017, .157, .023, steel)
        b.box("shelf flange", x-.006, .544, dz, .366, .056, .014, '#6D767C')
        for dx in (-.045, .045):
            b.box("deskleg", x+dx, .264, dz, .033, .46, .032, steel)
        b.box("sleeve", x, .473, dz, .132, .073, .04, '#B2BCBE')
        b.box("deskfoot", x, .019, dz, .398, .038, .037, steel)
        b.rod('bolt', (x, .476, dz), (x, .476, dz+s*.024), .01, '#565F61', sides=6)
        for end in (-1, 1):
            # 黑色脚套外侧圆收，内侧套住横脚。
            cap = [(-.02, .005), (.018, .005), (.018, .032),
                   (.012, .044), (.002, .049), (-.02, .049)]
            b.cut_panel([cap], lambda u, h: (x+end*(.195+u), h, dz+end*.025),
                        (0, 0, -end*.05), '#222B32')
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
