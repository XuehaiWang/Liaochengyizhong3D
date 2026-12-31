"""独柱周围的小盆花。陶盆共享一份网格，叶和花分簇错开，不放临时立牌。"""
from math import sin, cos
from random import Random
from south.mesh import tint, arc


def bouquet(mesh, rng, petals):
    for j in range(21):
        a=j*2.4
        h=rng.uniform(.39,.58)
        length=rng.uniform(.097,.21)
        green=tint(rng.choice(['638245','475c2c','79893f','416137']))
        mid=(length*.53*cos(a),length*.53*sin(a),h)
        tip=(length*cos(a),length*sin(a),h-.049)
        foot=(.024*cos(a),.024*sin(a),.305)
        l,r=[(mid[0]+d*sin(a),mid[1]-d*cos(a),h-.026) for d in [.038,-.038]]
        idx=[mesh.point(p,green) for p in (foot,l,mid,r,tip)]
        for face in [(0,1,2),(0,2,3),(2,1,4),(2,4,3)]:
            mesh.face([idx[i] for i in face],True)
    for j in range(8):
        u=j*2.4
        r=.129 if j else 0
        x,z=r*cos(u),r*sin(u)
        y=rng.uniform(.52,.62)+(.065 if not j else 0)
        mesh.tube([(0,0,.322),(x*.67,z*.67,y-.1),(x,z,y)],.004,tint('566b35'),4)
        for a in arc(7):
            # 弧面花瓣，中心聚拢、外缘上翘。
            c=tint(rng.choice(petals))
            row=[]
            for t,b,k in [(.007,0,0),(.037,.021,.009),(.058,.013,.024),(.063,0,.027),
                          (.058,-.013,.024),(.037,-.021,.009)]:
                row.append(mesh.point((x+t*cos(a)+b*sin(a),z+t*sin(a)-b*cos(a),y+k+.01*cos(a-u)),c))
            mesh.face(row)
        mesh.oval(x,z,y+.01,.021,.021,.015,tint('efac3b'),7,3)


def build(part, s):
    pot=part('Pot')
    pot.turn(0,0,[(.042,.114),(.062,.124),(.253,.139),(.258,.151),(.293,.151),(.299,.135),(.277,.129)],
             lambda x,z,h:tint('994939',.48+h*2.1),20)
    pot.turn(0,0,[(.275,.132),(.29,.133),(.313,.084)],tint('44372d'),18)
    rng=Random(1138)
    poses=[(s.x+s.radius*cos(a),s.z+s.radius*sin(a),0,rng.random()*6) for a in arc(s.pots)]
    pot.finish(poses)
    for j,colors in enumerate([['f5efdc','fff8e4'],['ae2332','eb4247'],['e3bc44','ee9734']]):
        mesh=part('Petals'+str(j))
        bouquet(mesh,rng,colors)
        mesh.finish([p for i,p in enumerate(poses) if (i//3)%3==j])
