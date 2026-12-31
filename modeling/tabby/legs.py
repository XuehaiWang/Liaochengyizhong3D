"""前后腿的关节和白爪。"""
from math import cos
from mathutils import Vector
from .coat import smooth, white, cream, orange, rust


# 四肢的静置轴朝下，网页按地面高度和落脚点求两段关节角。
LEG_LENGTH = .107


def build(joint, body):
    for s in (-1,1):
        for front in (True,False):
            suffix = ('F' if front else 'H') + ('L' if s<0 else 'R')
            x, y = s*.064, (.151 if front else -.154)
            hip = Vector((x,y,.223))
            knee = hip-Vector((0,0,LEG_LENGTH))
            ankle = knee-Vector((0,0,LEG_LENGTH))
            thigh = joint('hip'+suffix,hip,body)
            shank = joint('shin'+suffix,knee,thigh)
            paw = joint('paw'+suffix,ankle,shank)
            def coat(x,y,z):
                return orange.lerp(rust, .68*smooth((cos(139*z+13*x)-.3)*2))
            thigh.oval((x,y,.194),(.046,.054 if front else .066,.095),coat,20,18)
            thigh.spindle(hip,knee-Vector((0,0,.023)),.040,coat)
            shank.oval((x,y,knee.z-.042),(.033,.034,.070),lambda x,y,z:
                       coat(x,y,z).lerp(white,smooth((.069-z)*80)),18,14)
            paw.oval((x,y+.011,ankle.z-.005),(.037,.046,.024),white)
            for toe in (-1,0,1):
                paw.oval((x+.018*toe,y+.037-.006*abs(toe),ankle.z-.012),(.015,.023,.016),cream.lerp(white,.8),10,7)
