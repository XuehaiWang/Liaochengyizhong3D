"""道路五金。照片可辨路侧矩形雨水口，位置和井盖纹样按常见做法示意。"""
from math import pi, cos, sin, tau
from south.mesh import tint


def build(part,p):
    drain, lid = part('RoadGrate'), part('RoadCover')
    dark, iron, rim, patina = map(tint, ['242421','524d45','746658','825439'])
    drain.box(0,0,.047,.834,.384,.009,dark)
    for s in (-1,1):
        drain.box(0,s*.186,.053,.846,.042,.017,rim,.003)
        drain.box(s*.406,0,.053,.038,.348,.017,rim,.003)
    for j in range(-8,9):
        drain.box(j*.045,0,.054,.019,.341,.015,iron if j%5 else patina,.003)
    drain.box(0,0,.054,.792,.028,.017,rim,.003)
    drain.finish([(u-p.x,131+s*3.895-p.z,0,0) for u in p.drainX for s in (-1,1)] +
                 [(s*4.842-p.x,v-p.z,0,pi/2) for v in (106.4,119.3) for s in (-1,1)])
    lid.turn(0,0,[(.042,.401),(.052,.399),(.059,.373)],dark,48)
    lid.turn(0,0,[(.057,.349),(.061,.345)],iron,48)
    for r in (.088,.306,.366):
        lid.tube([(r*cos(j*tau/48),r*sin(j*tau/48),.06) for j in range(49)],.006,rim,6)
    for i in range(-4,5):
        for j in range(-4,5):
            x,z = i*.065, j*.065
            if .105 < (x*x+z*z)**.5 < .288:
                s = (-1)**(i+j)
                lid.tube([(x-.015,z-.015*s,.061),(x+.015,z+.015*s,.061)],.006,rim,5)
    for s in (-1,1):
        lid.box(.258*s,0,.063,.029,.064,.004,dark)
    lid.finish([(x-p.x,z-p.z,0,t) for x,z,t in
                [(16.86,132.9,.36),(47.11,128.72,1.56),(73.5,132.96,-.4),
                 (86.1,119.8,.51),(-2.94,114.76,.26),(120.5,130.6,.29)]])
