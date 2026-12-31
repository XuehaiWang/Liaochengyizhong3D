"""地理园。榫头、抱箍、瓦脊、经圈及刻度按园景尺度估计。"""
from math import sin, cos, pi
from random import Random
from south.mesh import tint, arc


def joinery(part,s):
    iron=tint('46453b')
    bright=tint('a99876')
    wood=tint('8c5033')
    joint=part('Collar')
    for y in [.617,2.523]:
        joint.turn(0,0,[(y,.112),(y+.061,.112)],iron,24)
        for a in arc(4):
            joint.tube([(.109*cos(a),.109*sin(a),y+.03),(.128*cos(a),.128*sin(a),y+.03)],.017,bright,6)
    for side in [-1,1]:
        for u in [-.04,.04]:
            joint.box(u,side*.1,2.701,.036,.045,.224,iron,.005)
        joint.tube([(0,side*.131,2.74),(0,side*.105,2.74)],.024,bright,6)
    poses=[]
    for i in range(8):
        a=s.start+(s.end-s.start)*i/7
        for r in [s.inner,s.outer]:
            poses.append((s.x+r*cos(a),s.z+r*sin(a),0,a))
    joint.finish(poses)
    braces=part('KneeTimber')
    # 内、外柱之间的短木撑，净空留在中间。
    for side in [-1,1]:
        braces.shell([[(side*u,t,h) for u,h in [(.915,2.24),(.826,2.24),(.392,2.707),(.559,2.707)]]
                      for t in [-.062,.062]],wood,False)
    braces.finish([(s.x+5.64*cos(a),s.z+5.64*sin(a),0,a)
                   for a in [s.start+(s.end-s.start)*i/7 for i in range(8)]])
    cap=part('RafterEnds')
    for r in (s.inner,s.outer):
        cap.box(r,0,3.037,.176,.164,.042,iron)
        for t in [-.064,.064]:
            cap.box(r,t,3.09,.133,.019,.129,iron)
            cap.tube([(r,t,3.107),(r,t*1.26,3.107)],.017,bright,6)
    for side,r in [(-1,4.147),(1,7.163)]:
        cap.box(r,0,3.14,.036,.135,.235,tint('69412d'),.008)
        cap.box(r+.022*side,0,3.213,.013,.098,.026,tint('b38967'))
    cap.finish([(s.x,s.z,0,s.start-.03+(s.end-s.start+.06)*i/49) for i in range(50)])


def pavilion(part,s):
    roof=part('PavilionTiles')
    rng=Random(809)
    # 坡面瓦行在四角收窄。斜脊用搭接筒瓦压住各排接缝。
    for k in range(13):
        def line(u,offset,dy):
            r=2.41-2.345*u+offset
            return r,3.31+1.31*u+dy
        lo,hi=k/13,(k+1)/13
        a,y=line(lo,.015,.062)
        b,Y=line(hi,0,.018)
        n=max(1,round(2*a/.254))
        for i in range(n):
            rows=[]
            for r,h in [(a,y),(b,Y)]:
                left=r*(2*i/n-1)
                right=r*(2*(i+1)/n-1)
                rows.append([(left+.002,r,h),(left+.022,r,h+.019),(right-.018,r,h+.019),
                             (right-.003,r,h),(right-.003,r,h-.032),(left+.002,r,h-.032)])
            roof.shell(rows,tint(rng.choice(['ad5539','be6949','c87457','ab553f','b65f43'])),False)
        roof.tube([(a,a,y+.026),(b,b,Y+.023)],lambda t:.099-.029*t,tint('97452e'),10)
    for h,w in [(3.285,4.83),(3.217,4.69)]:
        roof.box(0,w/2-.044,h,w,.09,.063,tint('6e402e'))
    for i in range(-7,8):
        roof.box(i*.274,2.114,3.214,.102,.425,.134,tint('80402d'),.008)
    roof.finish([(*s.pavilion,0,i*pi/2) for i in range(4)])
    peak=part('PavilionRidge')
    peak.turn(0,0,[(4.61,.223),(4.7,.146),(4.75,.095),(4.84,.055)],tint('904731'),16)
    peak.finish([(*s.pavilion,0,0)])
    post=part('PavilionClamps')
    iron=tint('58503c')
    for h in [.635,2.665]:
        post.turn(0,0,[(h,.128),(h+.066,.128)],iron,20)
        for a in arc(4):
            post.tube([(.124*cos(a),.124*sin(a),h+.032),(.145*cos(a),.145*sin(a),h+.032)],
                      .015,tint('b59a68'),6)
    post.finish([(s.pavilion[0]+x,s.pavilion[1]+z,0,0) for x in [-1.5,1.5] for z in [-1.5,1.5]])
    beam=part('PavilionTimber')
    beam.box(0,1.5,2.974,3.56,.185,.168,tint('7a442a'),.012)
    for side in [-1,1]:
        beam.shell([[(side*u,t,h) for u,h in [(1.49,2.45),(1.38,2.45),(.91,2.915),(1.12,2.915)]]
                    for t in [1.44,1.56]],tint('7e4a32'),False)
    beam.finish([(*s.pavilion,0,i*pi/2) for i in range(4)])


def globe(part,s):
    metal=tint('907244')
    zinc=tint('c7b78e')
    pivot=part('Meridian')
    def rim(a,r):
        # 与球体的 YXZ 转角共面。轴倾 0.39 弧度。
        return r*cos(a)*cos(-.82),-r*cos(a)*sin(-.82),1.75+r*sin(a)
    pivot.tube([rim(a,.949) for a in [*arc(96),0]],.025,metal,8)
    for j in range(120):
        a=j*pi/60
        pivot.tube([rim(a,.968),rim(a,1.008 if j%5==0 else .984)],.006,zinc,5)
    for sign in [-1,1]:
        pivot.tube([rim(pi/2-.39,r*sign) for r in [.844,.975]],.067,metal,16)
    pivot.turn(0,0,[(.63,.155),(.681,.155),(.742,.114),(.812,.114)],metal,32)
    for a in arc(8):
        pivot.turn(.435*cos(a),.435*sin(a),[(.618,.025),(.648,.025)],zinc,6)
    pivot.finish([(*s.globe,0,0)])
    tiles=part('GlobeStone')
    for j in range(28):
        a=j*pi/14
        tiles.shell([[(r*cos(t),r*sin(t),y) for r,y in [(.682,.353),(1.535,.353),(1.535,.365),(.682,.365)]]
                     for t in [a+.003,a+pi/14-.003]],tint('ae6051',1-.075*(j%4)),False)
    tiles.finish([(*s.globe,0,0)])


def build(part,s):
    joinery(part,s)
    pavilion(part,s)
    globe(part,s)
