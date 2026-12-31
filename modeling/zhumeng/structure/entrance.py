"""东门廊和门厅。"""
from .settings import CHALK, TRIM, LEVEL
from .partitions import strip_light, partitions


def east_porch(b):
    """只有朝向和通往长廊的关系已核实。短檐形制、台阶、空匾均为占位。"""
    for i in range(7):
        run = 2.85-i*.256
        y = -1.046+(i+1)*1.046/7
        b.box('step', 71+run/2, y-.079, 9.65, run, .158, 6.83-i*.17, '#bfa88b')
        b.box('lip', 71+run, y-.015, 9.65, .047, .034, 6.83-i*.17, '#ebe1c9')
    b.box('porch', 72.04, 3.05, 9.65, 2.2, .25, 6.66, CHALK)
    b.box('eaves', 72.12, 3.31, 9.65, 2.38, .265, 6.91, TRIM)
    for j in range(36):
        z = 6.26+j*.193
        b.rod('roof tile', (71, 3.71, z), (73.34, 3.388, z),
              .098, ('#4a7664', '#467063', '#486c5f')[j % 3])
    for z in (7.35, 11.95):
        b.box('light', 72.25, 2.917, z, .26, .034, .246, '#fffdce')
    b.box('blank plaque', 73.089, 2.88, 9.65, .179, .777, 3.98, '#482e26')
    for s in (-1, 1):
        b.box('edge', 73.188, 2.88+s*.34, 9.65, .034, .024, 3.90, '#cca96a')
        b.box('edge', 73.188, 2.88, 9.65+s*1.91, .034, .693, .027, '#cca96a')


def lobby(b):
    # 门厅居南面照片的正中。两侧为推定的过渡开间，不在这里指认班级。
    with b.finish('floor'):
        b.box('slab', 10, -.1, 4, 20, .20, 8, '#dcd6c6')
    b.box('ceiling', 10, 3.555, 4, 20, .08, 8, CHALK)
    partitions(b, width=20)
    for x in (2.5, 17.5):
        b.box('facade', x, LEVEL/2, 7.91, 5, LEVEL, .18, CHALK, solid=True)
        for z in (0, 4.3):
            b.box('pier', x, 1.76, z, .58, 3.52, .58, '#e6dac6', solid=True)
            b.box('foot', x, .16, z, .639, .32, .639, '#615c52')
    for x in (2.5, 7.5, 12.5, 17.5):
        for z in (1.86, 6):
            strip_light(b, x, z)
    for x in (7.3, 12.7):
        b.box('inlay', x, .002, 4, .14, .008, 7.97, '#5c6e64')
