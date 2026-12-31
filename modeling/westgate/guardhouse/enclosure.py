"""亭上层围护。"""
from math import cos, sin, pi
from mathutils import Vector
from kit import B, Z, box, layer


def enclosure():
    # Eight separate open bays. Rails disappear into the round painted posts.
    layer('14_Enclosure')
    for i in range(8):
        angle=i*pi/4
        n=Vector((cos(angle),sin(angle),0))
        u=Z.cross(n)
        center=Vector((B['cx'],B['cy'],0))+n*(1.96*cos(pi/8)-.007)
        def bar(m,z,offset,d,w,h,t=1.,inset=0.):
            p=center+u*offset+n*inset
            box(m,p.x,p.y,z,d,w,h,t,angle)
        for sign in (-1,1):
            bar('oxblood',3.834,.638*sign,.047,.032,1.13)
        for z in (3.29,4.38):
            bar('oxblood',z,0,.055,1.35,.039)
            bar('grille',z+.022,0,.057,1.35,.007)
        for k in range(-9,10):
            bar('grille',3.835,k*.063,.007,.007,1.061,.93)
        for k in range(-8,9):
            bar('grille',3.835+.061*k,0,.006,1.265,.006,.87,-.005)
