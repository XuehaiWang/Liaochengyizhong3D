"""双廊两侧的靠背长椅。"""
from math import pi
from .timber import bay, dark, brown


def build(part):
    seat = part('Bench')
    for x in [-.169,0,.169]:
        seat.box(x,0,.659,.158,bay-.17,.082,brown,.009)
    for y in [.864,1.11]:
        seat.box(.183,0,y,.071,bay-.2,.07,brown,.008)
    for k in range(15):
        seat.box(.183,(k-7)*.197,.977,.042,.047,.225,brown)
    for z in [-1.16,1.16]:
        seat.box(0,z,.449,.153,.152,.37,dark)
        seat.box(0,z,.58,.424,.156,.076,brown)
        seat.box(.183,z,.894,.08,.08,.511,brown)
    seat.finish([(s*6.82+t*1.46,-16.98+(j+.5)*bay,0,0 if t==1 else pi)
                 for s in [-1,1] for t in [-1,1] for j in range(9) if j%3!=1])
