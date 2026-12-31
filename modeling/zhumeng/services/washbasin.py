"""盥洗盆、龙头和给排水管件。"""
from math import cos, radians, sin
from .settings import STEEL, DARK, CHROME, CERAMIC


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


def basin_set(b):
    """同一套盆、龙头和管件在四间盥洗区实例化，局部 Z 原点在盆中心。"""
    with b.finish('tile'):
        _basin(b, 0)
    _tap(b, 0)
