"""盥洗台面、镜框与给排水。"""
from .settings import STEEL, DARK, CERAMIC, STONE, BASIN_CENTERS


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
