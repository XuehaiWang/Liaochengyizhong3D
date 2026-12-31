"""睡莲叶片和疏密分布。"""
from math import cos, sin, sqrt
from .mesh import tint


def build(part, R):
    pads = part('Lily')
    # 单片叶由叶心向外放射，在蒂部留缺口；不同叶片略有翘边。
    for j in range(6):
        turn = j*1.5
        cx,cz = (.083*cos(turn),.083*sin(turn)) if j else (0,0)
        r = R(.043,.083) if j else .08
        center = pads.point((cx,cz,.005+j*.002),tint('89953e'))
        for k in range(21):
            a = .16+5.97*k/20
            u = a+turn
            v = r*(1+.032*sin(7*a))
            q = pads.point((cx+cos(u)*v,cz+sin(u)*v,.009+.004*sin(3*a)+j*.002),
                           tint(['617d41','95a759','678c44','729652','5b7737','869047'][j],R(.84,1.13)))
            if k:
                pads.face([center,q,q-1],True)
    poses = []
    for x,z,w,d,n in [(-.81,-7.14,.53,.6,28),(.75,-7.07,.57,.6,29),(-.87,-5.68,.42,.45,16),
                      (.73,-5.52,.66,.79,43),(-.59,5.36,.7,.63,29),(.56,6.47,.71,.64,29),(.06,7.32,.5,.5,13)]:
        for i in range(n):
            a,r = i*2.4+R(-.37,.37),sqrt(i/n)*R(.73,1.26)
            poses.append((x+w*r*cos(a),z+d*r*sin(a),.369+R(.001,.009)+.037*(1-r)**4,a))
    pads.finish(poses)
