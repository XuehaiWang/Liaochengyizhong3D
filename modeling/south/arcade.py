"""双廊立柱、柱脚和梁架。"""
from .mesh import tint
from .timber import bay, red, dark


def build(part):
    columns = part('Lacquer')
    columns.turn(0,0,[(.35,.127),(.5,.127),(.59,.123),(2.72,.121),(2.89,.127),(3.13,.129)],tint('b52b22'))
    columns.turn(0,0,[(2.92,.141),(2.98,.158),(3.09,.158)],tint('84281d'))
    columns.finish([(s*6.82+t*1.46,-16.98+j*bay,0,0) for s in [-1,1] for t in [-1,1] for j in range(10)])
    foot = part('Plinth')
    foot.turn(0,0,[(.282,.179),(.321,.184),(.34,.174),(.433,.167),(.463,.15),(.47,.137)],tint('928d88'))
    foot.finish([(s*6.82+t*1.46,-16.98+j*bay,0,0) for s in [-1,1] for t in [-1,1] for j in range(10)])
    frame = part('Timber')
    for s in [-1,1]:
        frame.box(s*1.46,0,3.046,.197,30.41,.268,red,.008)
        frame.box(s*1.46,0,2.869,.16,30.04,.053,dark)
        frame.box(s*1.97,0,3.134,.143,30.08,.168,red)
        frame.box(s*1.975,0,3.207,.16,30.09,.044,dark)
        for i in range(10):
            z = (i-4.5)*bay
            frame.tube([(s*1.46,z,2.52),(s*.92,z,2.99)],.072,red,4,False)
            for k in [-1,1]:
                frame.tube([(s*1.46,z,2.6),(s*1.46,z+k*.52,2.98)],.073,red,4,False)
            if s==1:
                frame.box(0,z,3.013,3.28,.172,.205,red,.009)
                frame.box(0,z,3.4,.15,.15,.62,dark)
                for t in [-1,1]:
                    frame.tube([(1.57*t,z,3.12),(0,z,3.73)],.111,red,4,False)
    frame.box(0,0,3.685,.193,30.08,.193,dark)
    frame.finish([(s*6.82,-2.545,0,0) for s in [-1,1]])
