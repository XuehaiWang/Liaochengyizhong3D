"""小便器和拖把池。"""
from .settings import STEEL, DARK, CHROME, CERAMIC, STONE


def _urinals(b, color):
    pitch, start = 0.84, 1.22
    b.block(4.414, start + pitch * 1.5, 0.88, 3 * pitch)
    for j in range(3):
        z = start + pitch * j
        b.box("screen", 4.43, 1.102, z, 0.853, 1.433, 0.049, color)
        b.box("screen_edge", 4.006, 1.102, z, 0.036, 1.444, 0.068, STEEL)
        z += pitch / 2
        b.box("urinal", 4.71, 0.807, z, 0.29, 0.755, 0.436, CERAMIC, bevel=0.059)
        b.box("basin", 4.491, 0.541, z, 0.376, 0.207, 0.452, CERAMIC, bevel=0.056)
        b.box("recess", 4.461, 0.65, z, 0.177, 0.013, 0.295, "#B5C5C5")
        b.box("sensor", 4.817, 1.316, z, 0.084, 0.203, 0.157, STEEL)
        b.box("button", 4.77, 1.324, z, 0.014, 0.051, 0.095, DARK)
        b.rod("waste", (4.699, 0.012, z), (4.699, 0.499, z), 0.052, CHROME)


def _utility_sink(b):
    """靠后墙的清洁池与独立水嘴。"""
    b.box("sink_base", 0.83, 0.133, 7.33, 1.05, 0.266, 0.842, STONE, solid=True)
    for x in (0.342, 1.318):
        b.box("sink_side", x, 0.35, 7.33, 0.074, 0.212, 0.842, CERAMIC)
    for z in (6.947, 7.713):
        b.box("sink_rim", 0.83, 0.35, z, 0.902, 0.21, 0.076, CERAMIC)
    b.rod("drain", (0.83, 0.264, 7.335), (0.83, 0.277, 7.335), 0.069, STEEL)
    b.rod("tap", (0.83, 0.915, 7.79), (0.83, 0.915, 7.452), 0.031, STEEL)
    b.rod("spout", (0.83, 0.915, 7.47), (0.83, 0.841, 7.47), 0.024, CHROME)
    b.rod("valve", (0.83, 0.915, 7.635), (0.83, 1.0, 7.635), 0.022, CHROME)
    b.box("handle", 0.83, 1.0, 7.635, 0.152, 0.033, 0.049, "#9D4A36")
