"""学生桌椅及桌面物品。"""
from .settings import METAL, DARK, PAPER, INK, COVERS
from .books import _books


def _student(b, rng, x, z, index):
    # 双柱钢制桌架及面向学生的敞口书斗
    top = rng.choice(("#E3D8BB", "#F1E9D5", "#D8CFBC", "#E4DDD1"))
    b.box("desk", x, .749, z, .431, .033, .599, top, bevel=.006)
    b.box("edging", x, .725, z, .424, .017, .595, "#827E72")
    b.box("tray", x-.006, .575, z, .362, .019, .532, METAL)
    b.box("modesty", x-.179, .65, z, .018, .136, .532, METAL)
    for side in (-1, 1):
        dz = z+side*.255
        b.box("traywall", x-.006, .65, dz, .354, .136, .016, METAL)
        b.box("deskleg", x, .307, dz, .056, .558, .033, DARK)
        b.box("deskfoot", x, .02, dz, .394, .04, .037, DARK)
    if index % 3 != 1:
        b.box("textbook", x+.007, .605, z-.075, .268, .041, .224, PAPER)
        b.box("spine", x+.145, .605, z-.075, .009, .042, .224, rng.choice(COVERS))

    # 公开课照片中可见浅灰色椅背和提手孔。轻微偏移，保证相邻两排之间没有交叠。
    cx, cz = x+rng.uniform(.382, .405), z+rng.uniform(-.024, .024)
    b.box("seat", cx, .438, cz, .331, .031, .367, "#858A84", bevel=.006)
    for h, size in ((.657, .21), (.809, .034)):
        b.box("chairback", cx+.166, h, cz, .028, size, .36, "#868B88", bevel=.006)
    for s in (-1,1):
        b.box("chairgrip", cx+.166, .777, cz+s*.121, .028, .03, .118, "#868B88")
    for side in (-1, 1):
        dz = cz+.147*side
        b.box("chairleg", cx-.121, .214, dz, .025, .423, .025, DARK)
        b.box("chairpost", cx+.131, .37, dz, .027, .74, .027, DARK)
        b.box("seatbrace", cx, .405, dz, .306, .04, .033, DARK)
    b.box("footbar", cx-.121, .145, cz, .022, .022, .316, METAL)
    if index % 6 in (0, 3):
        textile = rng.choice((INK, "#5D6474", "#3A6282", "#88493B"))
        b.box("satchel", cx+.072, .567, cz, .133, .222, .262, textile, bevel=.023)
        b.box("pouch", cx-.009, .535, cz, .04, .124, .228, METAL)
    if index % 7 in (0, 1, 4):
        _books(b, rng, x-.083, .766, z+.171, rng.randint(2, 6))
    if index % 3 != 2:
        a = rng.uniform(-.18, .18)
        b.box("notebook", x+.035, .772, z-.078, .237, .012, .29, PAPER, angle=a)
        b.box("crease", x+.035, .779, z-.078, .234, .002, .007, "#CABF9D", angle=a)
        b.rod("pen", (x+.071, .785, z-.147), (x-.052, .785, z-.188),
              .005, COVERS[index % len(COVERS)], sides=5)
    if index % 5 == 1:
        b.rod("flask", (x+.108, .766, z+.184), (x+.108, .98, z+.184), .039, "#86B9BE")
        b.rod("lid", (x+.108, .98, z+.184), (x+.108, 1.006, z+.184), .041, DARK)
