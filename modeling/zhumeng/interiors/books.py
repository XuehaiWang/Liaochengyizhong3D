"""课桌与办公室共用书本。"""
from math import cos, sin
from .settings import PAPER, COVERS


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
        # 书脊、封面标签沿同一局部轴转动。
        c, s = cos(angle), sin(angle)
        b.box('binding', cx+.5*dx*c, base+h*.5, cz-.5*dx*s,
              .006, h, dz+.003, cover, angle=angle)
        b.box('label', cx-.042*c, base+h+.0045, cz+.042*s,
              .018, .001, dz*.61, '#ddd5bc', angle=angle)
        base += h + .004
