"""六角亭的攒尖屋面和宝顶。"""
from math import pi
from .mesh import tint, arc, spline, sheet
from .timber import red, dark


# 顶端由内凹的六段瓦坡收拢，连续脊线向外起翘。
def pt(t,u,h=0):
    r = 2.93*(1-t)+.057*t
    y = 3.445+2.84*(.17*t+.37*t*t+.46*t**4)+.721*abs(u)**4*(1-t)**3
    return (.866025*r,.5*r*u,y+h)


def build(part, end, R):
    cap = part('Spire')
    for j in range(15):
        u = -1+(j+.5)*2/15
        sheet(cap,lambda t,v,h:pt(t,u+v,h),0,1,15,1/15,tint('b36032',R(.78,1.09)))
        for k in range(9):
            cap.tube([pt((k+i*.5)/9,u,.019) for i in range(3)],
                     lambda t:(.055+.011*t)*(1-.88*(k+t)/9),tint('d17c3e',R(.83,1.07)),8)
        cap.tube([pt(0,u,.018),pt(-.014,u,.018)],.068,tint('bd6835'),10)
        cap.tube([pt(0,u-.065,-.122),pt(0,u+.065,-.122)],.075,red,6)
        if j%2==0:
            cap.tube([pt(i/12,u,-.143) for i in range(13)],.051,dark,7)
    spine = [pt(i/30,1,.063) for i in range(31)]
    cap.tube(spine,.085,tint('a8552d'),10)
    cap.tube(spline([pt(.036,1,.059),pt(0,1,.08),pt(-.046,1,.136),pt(-.085,1,.36)]),
             lambda t:.095-.08*t,tint('d18a46'),10)
    cap.finish([(s*6.82,end,0,a+pi/6) for s in [-1,1] for a in arc(6)])
    bead = part('Finial')
    bead.turn(0,0,[(6.09,.185),(6.23,.229),(6.3,.185),(6.32,.113),(6.401,.17),
                   (6.55,.152),(6.63,.08),(6.79,.055),(6.86,.014)],tint('bd7037'))
    bead.finish([(s*6.82,end,0,0) for s in [-1,1]])
