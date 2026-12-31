"""教师办公桌椅和桌面设备。"""
from math import cos, sin, pi
from .settings import METAL, DARK, PAPER, INK, COVERS
from .books import _books


def _workstation(b, rng, x, z, side):
    """成对布置工位，side 为教师面向屏风时所在的一侧。"""
    def part(name, u, y, v, width, height, depth, color, bevel=0):
        b.box(name, x+side*u, y, z+side*v, width, height, depth, color, bevel=bevel)

    part("worktop", .378, .755, 0, .722, .044, 1.392, "#D8B784", .009)
    part("pedestal", .395, .361, -.466, .568, .722, .38, "#A47952")
    for j in range(3):
        part("drawer", .69, .142+j*.226, -.466, .028, .213, .356, "#D0AE7A")
        part("drawerhandle", .722, .179+j*.226, -.466, .043, .02, .13, DARK)
    for u in (.087, .67):
        part("leg", u, .37, .63, .045, .734, .045, DARK)
    part("tower", .334, .244, .494, .415, .467, .184, INK)
    part("towerpower", .548, .391, .494, .012, .017, .017, "#5DDFCA")
    part("monitorstand", .234, .799, .038, .19, .044, .28, DARK)
    part("monitorarm", .20, .932, .038, .053, .245, .065, INK)
    part("monitor", .242, 1.113, .038, .047, .33, .568, INK, .008)
    part("display", .268, 1.12, .038, .006, .29, .536, "#334655")
    part("keyboard", .556, .79, .059, .149, .027, .442, INK)
    for row in range(5):
        part("keyrow", .497+row*.028, .806, .073, .018, .006, .386, "#4C595B")
    part("mat", .557, .781, .462, .238, .007, .199, METAL)
    b.ball("mouse", x+.543*side, .798, z+.462*side, .056, .022, .032, INK)
    _books(b, rng, x+.354*side, .777, z-.459*side, rng.randint(3, 7))
    for k in range(5):
        part("file", .139, .91, .349+k*.061, .17, .266, .055, rng.choice(COVERS))
        part("filelabel", .226, .961, .349+k*.061, .005, .111, .036, PAPER)
    # 茶杯、杯把及茶水
    ux, vz = x+.61*side, z-.343*side
    b.rod("cup", (ux, .777, vz), (ux, .905, vz), .044, PAPER, sides=12)
    b.rod("tea", (ux, .905, vz), (ux, .907, vz), .036, "#8C532C", sides=12)
    for h in (.811, .889):
        part("handle", .61, h, -.4, .012, .012, .048, PAPER)
    part("handle", .61, .85, -.42, .012, .079, .012, PAPER)
    # 带滚轮的转椅
    seat = rng.choice(("#36494B", "#405B67", "#465963"))
    part("chair", .986, .45, 0, .444, .092, .481, seat, .034)
    part("back", 1.202, .703, 0, .08, .54, .477, seat, .035)
    part("spindle", .986, .252, 0, .076, .32, .076, INK)
    for j in range(5):
        u, v = .986+.243*cos(2*pi*j/5), .243*sin(2*pi*j/5)
        b.rod("spoke", (x+side*.986, .129, z), (x+side*u, .079, z+side*v), .022, DARK)
        part("caster", u, .043, v, .072, .086, .056, INK)
    for v in (-.226, .226):
        part("armrest", 1, .661, v, .28, .044, .042, INK)
        part("armbrace", 1, .551, v, .034, .183, .035, INK)
