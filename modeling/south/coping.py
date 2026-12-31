"""池壁、压顶和提示牌。"""
from .mesh import tint


def wall(part, R):
    wall = part('Coping')
    for s in [-1,1]:
        for layer in range(4):
            for i in range(23):
                z = -8.565+(i+.5)*17.13/23
                wall.box(s*1.83,z,.119+.093*layer,.293,17.13/23-.005,.09,tint('a99a89',R(.79,1.12)))
            for i in range(6):
                wall.box((i-2.5)*.66,s*8.726,.119+.093*layer,.654,.319,.09,tint('ae9f8d',R(.8,1.12)))
        for i in range(19):
            wall.box(s*1.83,(i-9)*.9,.471,.366,.894,.088,tint('d7c6ae',R(.87,1.04)),.009)
        for i in range(4):
            wall.box((i-1.5)*1.006,s*8.727,.471,1,.352,.088,tint('d7c6ae',R(.92,1.05)),.008)
    wall.finish()


def plaque(part):
    notice = part('Plaque')
    for x in [-.39,.39]:
        notice.tube([(x,0,.27),(x,0,1.12)],.018,tint('574f42'))
    notice.box(0,0,1.22,.92,.043,.49,tint('dfd3ba'),.007)
    notice.box(0,-.023,1.22,.879,.008,.45,tint('d69d54'))
    notice.finish([(1.177,-2.359,-.044,-.17)])
