"""檐底与收边。"""
from math import cos, sin, pi
from mathutils import Vector
from kit import Z, geo, layer, slab
from .profile import fillet


def soffit(cx,cy,w,d,z):
    # The front edge is fluted in both photos. The underside grades toward the wall.
    layer('11_Soffit')
    for i in range(4):
        direction=i*pi/2
        u=Vector((cos(direction),sin(direction),0))
        n=u.cross(Z)
        L,D=(w,d) if i%2==0 else (d,w)
        o=Vector((cx,cy,z))+n*(D*.5-.043)
        count=round(L/.039)
        for k in range(count):
            a=L*((k+.5)/count-.5)
            fillet('limewash',o+u*a-Z*.079,u,n,L/count-.00036,.124,.041,.0018,1. if k%2 else .95,.74)
        for level,H,depth,m,t in [(-.014,.024,.012,'pointing',.62),(-.154,.018,.005,'limewash',.89),(-.176,.023,-.031,'limewash',.68)]:
            fillet(m,o+Z*level+n*depth,u,n,L-.071,H,.089,.003,t,.73)
    # Subdivided receiver for actual ray-cast occlusion gradients.
    a,b=40,58
    verts=[(cx+(i/a-.5)*(w-.124),cy+(j/b-.5)*(d-.124),z-.177) for j in range(b+1) for i in range(a+1)]
    f=[]
    for j in range(b):
        for i in range(a):
            k=j*(a+1)+i;f.append((k,k+a+1,k+a+2,k+1))
    geo('limewash',verts,f,.86)
    slab('pointing',cx-w/2+.068,cx+w/2-.068,cy-d/2+.068,cy+d/2-.068,z-.022,.146)
