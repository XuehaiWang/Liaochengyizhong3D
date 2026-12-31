"""卫生间隔断和门扇。"""
from math import cos, radians, sin
from .settings import STEEL, CHROME, CERAMIC


def _stall_door(b, x, z, angle, panel):
    """靠右墙的隔间门正对盥洗区，开启时转入隔间。"""
    width = 0.878
    hinge = z - width / 2
    theta = radians(angle)

    def point(along, outward=0):
        return (x + along * sin(theta) - outward * cos(theta),
                hinge + along * cos(theta) + outward * sin(theta))

    px, pz = point(width / 2)
    b.box("stall_door", px, 1.028, pz, 0.041, 1.73, width, panel, angle=theta)
    px, pz = point(width / 2, 0.023)
    b.box("door_trim", px, 1.79, pz, 0.012, 0.031, width - 0.008, "#C5DCD3", angle=theta)
    px, pz = point(width - 0.077)
    b.box("latch", px, 1.038, pz, 0.086, 0.186, 0.116, STEEL, angle=theta)
    px, pz = point(width - 0.077, 0.054)
    b.box("indicator", px, 1.082, pz, 0.019, 0.031, 0.074, "#90D3AD", angle=theta)
    for h in (0.328, 1.722):
        b.box("hinge", x, h, hinge, 0.064, 0.13, 0.071, CHROME)
    # 分段的碰撞范围跟随门页，保留实际打开部分。
    for j in range(6):
        px, pz = point(width * (j + 0.5) / 6)
        b.block(px, pz, sin(theta) * width / 6 + 0.032,
                cos(theta) * width / 6 + 0.032)


def _stalls(b, count, panel):
    pitch, end = 1.28, 7.62
    front, back = 2.99, 4.805
    center, depth = (front + back) / 2, back - front
    start = end - count * pitch
    mid = (start + end) / 2
    b.box("cap", front, 1.971, mid, 0.072, 0.066, count * pitch + 0.05, STEEL)
    b.box("back", back, 1.041, mid, 0.049, 1.86, count * pitch, "#C6D9D1", solid=True)
    for i in range(count + 1):
        z = start + i * pitch
        b.box("partition", center, 1.042, z, depth, 1.831, 0.044, panel, solid=True)
        b.box("partition_cap", center, 1.973, z, depth, 0.038, 0.063, STEEL)
        for x in (front, back):
            b.box("stall_foot", x, 0.073, z, 0.08, 0.146, 0.079, STEEL)
        if i == count:
            continue
        z += pitch / 2
        for sign in (-1, 1):
            b.box("jamb", front, 1.04, z + sign * 0.548, 0.055, 1.833, 0.181,
                  panel, solid=True)
        _stall_door(b, front, z, (85, 14, 60, 83, 6)[i], panel)

        pan_x = front + 1.22
        b.box("pan", pan_x, 0.034, z, 0.887, 0.067, 0.663, CERAMIC, bevel=0.02)
        b.box("bowl", pan_x, 0.072, z, 0.637, 0.016, 0.274, "#8D9A95")
        b.box("rim", pan_x + 0.336, 0.114, z, 0.13, 0.134, 0.333, CERAMIC, bevel=0.026)
        for sign in (-1, 1):
            for j in range(-2, 3):
                b.box("grip", pan_x + j * 0.112, 0.073, z + sign * 0.228,
                      0.024, 0.011, 0.131, "#CFD8D3")
        valve_x = back - 0.088
        b.rod("flush", (valve_x, 0.02, z), (valve_x, 0.93, z), 0.021, CHROME)
        b.box("valve", valve_x, 0.94, z, 0.137, 0.167, 0.132, STEEL)
        b.box("paper", pan_x - 0.15, 0.781, z + 0.543, 0.246, 0.23, 0.167, CERAMIC)
