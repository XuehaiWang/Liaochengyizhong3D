"""双廊瓦坡、檐头和屋脊。"""
from math import pi
from .mesh import tint, sheet
from .timber import bay, dark


def height(x):
    return 3.215+.91*(1-x/2.085)**1.25


def slope(x,z,h):
    return (x,z,height(x)+h)


def build(part, R):
    # 一段坡面由筒瓦、板瓦、错开的瓦接头、椽子及檐头组成。重复铺设整跨。
    roof = part('Tiles')
    sheet(roof,slope,0,2.085,10,bay*.5,tint('a95f37'))

    for i in range(17):
        z = bay*((i+.5)/17-.5)
        for k in range(7):
            low,hi = k*2.085/7,(k+1)*2.085/7
            path = [(u,z,height(u)+.01) for u in (low,(low+hi)*.5,hi)]
            roof.tube(path,lambda t:.056+.017*t,tint('dc8c55',R(.76,1.09)),10)
        roof.tube([(2.055,z,3.215),(2.103,z,3.215)],.064,tint('bc703e'),12)
        roof.tube([(2.098,z,3.215),(2.113,z,3.215)],.046,tint('8b4928'),12)
        roof.tube([(2.107,z,3.215),(2.116,z,3.215)],.025,tint('d28647'),10)
        if i%2==0:
            roof.tube([(u,z,height(u)-.113) for u in [0,.55,1.1,1.55,2.064]],.055,dark,6)
    ridge = part('Ridge')
    for i in range(9):
        ridge.tube([(0,(i-4.5)*bay/9,4.141),(0,(i-3.5)*bay/9,4.141)],lambda t:.095+.013*t,tint('c07b4d',R(.85,1.06)),16)
    ridge.finish([(s*6.82,-16.98+(k+.5)*bay,0,0) for s in [-1,1] for k in range(9)])
    roof.finish([(s*6.82,-16.98+(k+.5)*bay,0,a) for s in [-1,1] for a in [0,pi] for k in range(9)])
