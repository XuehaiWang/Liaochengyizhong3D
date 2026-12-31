"""尾部各节曲线、环纹与关节。"""
from math import cos, sin, pi, tau
from mathutils import Vector
from .coat import smooth, white, orange, rust


# 尾根向后，越过臀部后向侧面翘起。各节有重叠，转动时不露缝。
POINTS = [(.00,-.185,.244),(.00,-.25,.251),(.01,-.302,.278),(.025,-.341,.327),
        (.04,-.36,.382),(.06,-.373,.434),(.093,-.371,.476),(.136,-.354,.493),
        (.173,-.325,.479),(.19,-.299,.445)]


def build(make_joint, body):
    parent = body
    for i,(a,b) in enumerate(zip(POINTS,POINTS[1:])):
        joint = make_joint('tail'+str(i),a,parent)
        a,b = Vector(a),Vector(b)
        r = .030 + .007*sin(pi*i/9) - .005*(i/9)**3
        def ringed(x,y,z):
            u = (Vector((x,y,z))-a).dot(b-a)/(b-a).length_squared
            t = i + u
            tone = orange.lerp(rust,.9*smooth(.5+1.5*cos(t*pi*1.36)))
            return tone.lerp(white,smooth((t-7.36)*3))
        # 圆截面沿尾轴扫掠，两端各用半球封口，摇尾时保持相邻关节相接。
        axis = (b-a).normalized()
        u = axis.cross(Vector((1,0,0))).normalized()
        v = axis.cross(u)
        sections = []
        for center, angles in ((a,range(-4,1)), (b,range(5))):
            for j in angles:
                centerline = center + axis * (r*sin(j*pi/8))
                sections.append([centerline + (u*cos(tau*i/16)+v*sin(tau*i/16))*r*cos(j*pi/8)
                                 for i in range(1 if abs(j)==4 else 16)])
        joint.rings(sections, ringed)
        parent = joint
