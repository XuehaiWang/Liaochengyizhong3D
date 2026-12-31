"""头部、耳廓、眼睛和胡须。"""
from math import cos, sin, tau
from mathutils import Vector
from .coat import rgb, smooth, white, orange, rust, ginger, dark, pink, rose


def mask(x, y, z):
    # 橘色额纹与鼻梁白焰，左右花色略有不同。
    t = z-.342
    edge = abs(x+.006)-.025 + t*.52
    front = smooth((y-.223)*26)
    bib = max(smooth((-t-.031)*42), front*smooth(-edge*100))
    stripes = cos(x*142 + (y-.238)*24 + sin(t*53))
    mark = max(smooth((stripes-.29)*2.0)*smooth((t-.023)*27),
               smooth((cos((t+.4*y)*148)-.1)*2)*smooth((abs(x)-.086)*75))
    return orange.lerp(rust,.76*mark).lerp(white,bib)


def cheek(p):
    x,y,z = p
    return Vector((x*(1.06-.14*z/.112),y,z))


def build(joint, body):
    head = joint('head', (0,.18,.299), body)
    head.oval((0,.232,.343), (.119,.108,.109), mask, 56, 32, shape=cheek)
    for sign in (-1,1):
        s = sign
        ear = joint('earL' if s<0 else 'earR', (s*.077,.217,.405),head)
        # 外耳沿弧线收尖，内侧另铺粉色耳廓。
        def auricle(inner):
            for i in range(9):
                t = i/8
                x = s*(.073+.036*t)
                y = .22-.018*t+(.026*(1.-t)+.007 if inner else 0.)
                z = .394+.113*t if not inner else .416+.074*t
                w = (.065 if not inner else .042)*(1-t)**.78
                for_ring = 1 if i==8 else 18
                yield [Vector((x+w*cos(tau*j/for_ring), y+w*.47*sin(tau*j/for_ring),z)) for j in range(for_ring)]
        ear.rings(auricle(False), lambda x,y,z: ginger.lerp(rust,smooth((z-.435)*15)))
        ear.rings(auricle(True), lambda x,y,z: pink.lerp(rose,smooth((z-.444)*17)))
        head.oval((s*.033,.322,.313), (.046,.032,.031),white,20,12)
        # 眼睑、虹膜、瞳仁、角膜亮点共用眨眼轴。
        eye = joint('eyeL' if s<0 else 'eyeR', (s*.056,.327,.359),head)
        for dx,dy,dz,rx,ry,rz,col in [
                (0,-.004,.002,.029,.014,.028,dark),
                (0,0,0,.024,.013,.024,rgb('86a94b')),
                (-.002,.005,.001,.015,.011,.022,rgb('192824')),
                (-.008,.015,.011,.006,.0035,.006,white),
                (.006,.016,-.007,.0025,.002,.0025,white)]:
            eye.oval((s*.056+dx,.327+dy,dz+.359),(rx,ry,rz),col,16,10)
        for j in range(3):
            z=.315-.007*j
            head.spindle((s*.042,.346,z),(s*(.159-.007*j),.344-.012*j,z+.017-.018*j),.00104,white,6)
            head.oval((s*(.042+.006*(j%2)),.353,z),(.0019,.0015,.0017),rust,7,5)
        head.spindle((0,.35,.31),(s*.013,.351,.302),.0015,dark,6)
    head.oval((0,.322,.293),(.029,.024,.016),white)
    head.oval((0,.352,.323),(.015,.009,.010),rose,18,10,
              shape=lambda p:Vector((p.x*(1+p.z*49),p.y,p.z)))
    head.oval((0,.358,.326),(.009,.003,.0035),pink,12,6)
