"""园路、压石、台阶和排水篦子。"""
from .mesh import tint


def build(part):
    floor = part('Paving')
    floor.box(0,-1,.037,18.8,40.42,.066,tint('cec7bf'))
    floor.finish()
    edging = part('Border')
    for s in [-1,1]:
        edging.box(2.115*s,0,.072,.21,17.82,.008,tint('5e5c5f'))
        edging.box(4.792*s,-2.31,.073,.204,30.27,.009,tint('646266'))
        for z,w in [(8.99,.2),(12.02,.173)]:
            edging.box(0,z*s,.072,9.62,w,.008,tint('525661'))
        for sign in [-1,1]:
            edging.box(s*3.455,sign*5.94,.073,2.469,.158,.009,tint('84838a'))
        # 双廊外沿压石和低台阶。
        edging.box(s*6.82,-2.55,.157,3.8,30.1,.23,tint('aea9a3'),.016)
        edging.box(s*6.82,-2.55,.278,3.43,30.1,.022,tint('847b71'))
        edging.box(s*5.064,-2.55,.278,.25,30.05,.024,tint('978f83'))
    edging.finish()
    drain = part('Grate')
    drain.box(0,0,0,.26,.45,.007,tint('323034'))
    for i in range(12):
        drain.box(0,-.22+i*.04,.006,.26,.019,.008,tint('88898a'))
    for u in [-.123,0,.123]:
        drain.box(u,0,.007,.014,.45,.009,tint('807e7a'))
    drain.finish([(s*4.36,z,.077,0) for s in [-1,1] for z in [-7,-3.9,3.9,7]]+[(0,-11.6,.077,0)])
