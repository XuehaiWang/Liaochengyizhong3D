"""东弯道跳远区和南侧器械。尺寸按航拍比例估计。"""
from math import sin, cos, exp
from random import Random
from south.mesh import tint


def sandpit(part,p):
    bed=part('JumpSand')
    rim=part('JumpRim')
    x,z=p.sand[0]-p.x,p.sand[1]-p.z
    w,d=p.sandWidth,p.sandLength
    rng=Random(1942)
    # 粗耙痕、落点浅坑，靠包边处略低。行序由北到南，顶面朝上。
    prev=[]
    for j in range(75):
        row=[]
        for i in range(37):
            a,b=i/36-.5,j/74-.5
            u,v=a*w,b*d
            noise=rng.uniform(-.008,.008)
            bowls=exp(-((u-.16)**2+(v-.52)**2)*3)+exp(-((u+.31)**2+(v-.18)**2)*7)
            edge=max(abs(a),abs(b))**2*4
            h=.142+noise+.009*cos(17*u+sin(2*v))+.012*sin(4*v)-.026*bowls-.014*edge
            c=tint('ddbf91',1+noise*8-.27*edge-.118*bowls)
            row.append(bed.point((x+u,z+v,h),c))
            if i and j:
                bed.face([prev[i-1],row[i-1],row[i],prev[i]],True)
        prev=row
    dark,clay=tint('52413c'),tint('ac6452')
    paint=tint('eee5cd')
    for s in (-1,1):
        rim.box(x+s*(w/2+.043),z,.116,.095,d+.16,.094,dark,.009)
        rim.box(x,z+s*(d/2+.04),.116,w,.09,.094,dark,.007)
        for i in range(10):
            rim.box(x+s*(w/2+.15),z+(i-4.5)*d/10,.102,.122,d/10-.008,.051,clay,.005)
        rim.box(x+s*.647,z+d*.5+15.65,.09,.051,31,.012,paint)
    rim.box(x,z+d/2+1.82,.097,1.26,.41,.026,dark)
    rim.box(x,z+d/2+1.84,.115,1.223,.209,.014,paint)
    rim.box(x,z+d/2+1.682,.115,1.223,.096,.014,tint('a43324'))
    bed.finish()
    rim.finish()


def exercise(part,p):
    frame=part('ExerciseSteel')
    x,z=p.bars[0]-p.x,p.bars[1]-p.z
    green,silver,cap=tint('287266'),tint('aca897'),tint('dfb65f')
    # 三档单杠和相邻的两组肋木。
    for i in range(4):
        u=x+i*1.64
        height=1.86+min(i,2)*.29
        frame.turn(u,z,[(0,.092),(.14,.092),(.18,.056),(height+.10,.056)],green,12)
        frame.turn(u,z,[(height+.1,.062),(height+.13,.061),(height+.158,.027)],cap,12)
        if i<3:
            for dx in (0,1.64):
                frame.turn(u+dx,z,[(height-.051,.069),(height+.051,.069)],cap,12)
            frame.tube([(u+t,z,height) for t in (0,1.64)],.019,silver,10)
    for j in range(3):
        u=x+7.6+j*1.27
        frame.turn(u,z,[(.01,.091),(.17,.091),(.218,.061),(2.7,.061)],green,12)
        frame.oval(u,z,2.7,.066,.066,.056,cap)
        if j<2:
            for i in range(9):
                frame.tube([(u+t,z,.38+i*.267) for t in (0,1.27)],.023,silver,10)
    frame.finish()


def build(part,p):
    sandpit(part,p)
    exercise(part,p)
