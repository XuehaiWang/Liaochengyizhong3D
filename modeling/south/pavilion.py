"""端部六角亭的基座、梁柱、坐凳和围栏。"""
from math import cos, sin, pi
from .mesh import tint, arc
from .timber import red, dark, brown


def build(part, end):
    pavilion = part('Pavilion')
    pavilion.turn(0,0,[(.071,2.59),(.22,2.59),(.25,2.63),(.285,2.63)],tint('b2aba0'),36)
    for j,a in enumerate(arc(6)):
        x,z = 1.95*cos(a),1.95*sin(a)
        pavilion.turn(x,z,[(.28,.193),(.47,.163)],tint('92918b'))
        pavilion.turn(x,z,[(.44,.133),(3.38,.128)],tint('ab2920'))
        pavilion.turn(x,z,[(3.05,.142),(3.14,.175),(3.25,.19)],red)
        b = a+pi/3
        X,Z = 1.95*cos(b),1.95*sin(b)
        for h,r in [(3.22,.16),(3.012,.056)]:
            pavilion.tube([(x,z,h),(X,Z,h)],r,red,4,False)
        pavilion.tube([(x,z,3.17),(0,0,5.3)],.114,red,6)
        if j in (0,2,3,5):
            for h,r in [(.672,.179),(1.03,.053)]:
                pavilion.tube([(x,z,h),(X,Z,h)],r,brown,4,False)
            for k in range(1,8):
                u = k/8
                pavilion.tube([(x+(X-x)*u,z+(Z-z)*u,.65),(x+(X-x)*u,z+(Z-z)*u,1.047)],.025,dark,5)
    pavilion.finish([(s*6.82,end,0,0) for s in [-1,1]])
