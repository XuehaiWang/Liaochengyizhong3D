"""端景树池和修剪树冠。"""
from math import cos, sin, pi, sqrt
from .mesh import tint, spline


def build(part, R):
    # 石砌树池保留原有通道。照片只用于估计树形和大致比例。
    pot = part('Planter')
    for s in [-1,1]:
        pot.box(s*1.185,0,.193,.21,4.68,.26,tint('bcb5a8'),.015)
        pot.box(0,2.23*s,.193,2.15,.22,.26,tint('c3bbae'),.015)
    pot.box(0,0,.15,2.16,4.24,.143,tint('525634'))
    pot.turn(0,1.91,[(.075,1.29),(.324,1.29),(.324,1.09),(.221,1.09),(.075,1.09)],tint('b8b4a8'),44)
    pot.turn(0,1.91,[(.16,1.097),(.303,1.097)],tint('494d2d'),44)
    pot.finish([(0,14.36*s,0,0 if s==1 else pi) for s in [-1,1]])
    pine = part('Topiary')
    pine.tube(spline([(0,0,.12),(.08,0,1.2),(-.08,0,2.06),(.01,0,2.9)]),lambda t:.123-.088*t,tint('504233'))
    poses = []
    for i in range(11):
        a = 2.38*i
        y = 1.02+.18*i
        r = .88-.067*i
        x,z = r*cos(a),r*sin(a)
        pine.tube([(0,0,y-.45),(.5*x,.5*z,y-.18),(x,z,y)],lambda t:.061-.038*t,tint('564c3b'),8)
        poses.append((x,z,y,.55-.014*i))
    poses.extend([(0,0,3.01,.53),(0,-1.44,.63,.58),(0,1.49,.57,.6)])
    for x,z,y,r in poses:
        pine.oval(x,z,y,r*.97,r*.91,r*.786,tint('456632'),14,9)
        for i in range(33):
            a = 2.4*i
            t = R(-.7,1)
            u = r*sqrt(1-t*t)*cos(a)
            v = r*sqrt(1-t*t)*sin(a)
            pine.oval(x+.82*u,z+.78*v,y+.6*r*t,r*.214,r*.225,r*R(.14,.23),
                      tint('557136',.93+.39*t+R(-.19,.22)),7,4)
    pine.finish([(0,14.36*s,0,0 if s==1 else pi) for s in [-1,1]])
