"""地理园中心置石，按原占地塑造层理。轮廓示意，不在石面杜撰题刻。"""
from math import cos, sin, exp
from random import Random
from mathutils import noise
from south.mesh import tint, arc


def build(part,s):
    rock=part('GardenRock')
    rng=Random(27)
    for k,(dx,dz,h,r) in enumerate(s.stones):
        a=rng.random()*5
        flutes=[(rng.uniform(-1,1),rng.uniform(-1,1)) for j in range(42)]
        # 连续纵向凹槽穿过横向的层理，底面加宽并埋入花坛。
        beds=[(.0,1),(.11,1.07),(.21,1.025),(.26,.95),(.27,.84),(.295,.846),
              (.319,1.01),(.367,1.05),(.423,.92),(.496,.882),(.56,.915),
              (.598,.785),(.603,.636),(.633,.69),(.67,.847),(.711,.804),
              (.794,.78),(.872,.643),(.917,.633),(.96,.49),(.993,.28),(1,.06)]
        def field(u,v,w):
            return noise.noise((u+13.7*k,v,w),noise_basis='PERLIN_NEW')
        # 不同石块的切面错开，顶部向一侧偏移，避免各石同高处分层。
        lean=rng.uniform(-.23,.18)
        rows=[]
        for t,scale in beds:
            contour=[]
            t=t+.16*sin(t*3.14)*sin(a)
            for j,u in enumerate(arc(len(flutes))):
                f,g=flutes[j]
                ph=u+.34*t
                ridge=.16*cos(3*u+a)+.11*sin(5*u-a+t)+.064*sin(11*u+t*.67)+f*.075
                groove=.23*exp(-13*(1+cos(6*u+a+t*.83)))
                radius=r*scale*(.91+ridge-groove+.038*g*sin(t*26))
                radius*=1+.22*field(3*cos(u),3*sin(u),t*5)+.125*field(7*cos(u),7*sin(u),t*11)
                x=s.x+dx+cos(ph)*radius+r*t*(.29*sin(a+3*t)+lean)
                z=s.z+dz+sin(ph)*radius+.17*r*t*cos(a+2*t)
                y=.14+h*t+radius*(.155*sin(ph+a)+.06*f+.086*field(x*7,z*7,t*4))
                contour.append((x,z,y))
            rows.append(contour)
        def pigment(x,z,y):
            patches=field(3*x,3*z,2*y)
            color='7a725f' if patches>.21 else '665f52' if patches<-.27 else '76756a'
            return tint(color,1+.33*patches+.19*field(x*7,z*7,y*9))
        rock.shell(rows,pigment,True)
    rock.finish(ao=.51)
