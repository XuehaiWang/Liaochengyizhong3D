"""墙上时钟和扬声器。"""
from math import cos, sin, pi
from .settings import DARK, INK, COVERS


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
