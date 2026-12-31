"""教室门及开关。"""
from .settings import OAK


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
