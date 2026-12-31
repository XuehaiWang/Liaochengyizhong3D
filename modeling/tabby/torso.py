"""躯干、脊背条纹和腹侧白绒。"""
from math import cos, sin, exp
from mathutils import Vector
from .coat import smooth, white, orange, rust, ginger


def saddle(x, y, z):
    # 脊背深色，腹部白绒，条纹向腹侧逐渐变尖。
    t = z - .217
    tone = orange.lerp(ginger, smooth(t*6))
    stripe = cos(89*y + 34*abs(x) + 1.3*sin(28*y) + .4*sin(64*x))
    band = smooth((stripe-.24)*2.1)*smooth((t+.022)*14)
    tone = tone.lerp(rust, max(.84*band, .53*exp(-(x/.016)**2)*smooth(t*9)))
    return tone.lerp(white, smooth((.194-z+.012*sin(28*y)+.067*smooth((y-.106)*19))*24))


def waist(p):
    x, y, z = p
    return Vector((x*(1-.13*exp(-((y+.012)/.07)**2)), y, z+.014*cos(y*18)))


def build(joint):
    body = joint('body', (0,0,.229))
    body.oval((0,0,.227), (.113,.251,.114), saddle, 64, 26, shape=waist)
    body.oval((0,.163,.246), (.098,.094,.117), saddle, 32, 20, (.0,.28,1))
    body.oval((0,.201,.229), (.073,.063,.10), white, 20, 12, (.0,.25,1))
    return body
