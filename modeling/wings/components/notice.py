"""楼层告示板。"""
from .settings import BRONZE


def notice(b, x, z, face, accent):
    """Indicative lobby display, without inventing the text of school notices."""
    def patch(depth, u, y, width, height, thickness, color):
        b.box('display', x+face*depth, y, z+u, thickness, height, width, color)
    patch(.04, 0, 1.72, 4.16, 1.73, .087, '#63554c')
    patch(.095, 0, 1.72, 4.09, 1.66, .045, '#ac493c')
    patch(.104, 0, 2.47, 3.93, .031, .035, BRONZE)
    for i in range(5):
        u=(i-2)*.767
        patch(.124, u, 1.641, .636, .96, .018, '#ede1c8')
        patch(.133, u, 1.984, .483, .089, .016, accent)
        for j in range(8):
            patch(.136, u, 1.827-j*.077, .52 if j%3 else .435, .014, .015, '#b5a285')
    patch(.126, 0, 1.72, 4.063, .02, .003, '#fff2cc')
