"""立面朝向和圆角型材。"""
from mathutils import Vector
from kit import Z, sq, geo
from .settings import x, y


def face(side):
    # Projection towards street is positive. u increases to viewer's right.
    if side:return Vector((0,y,0)),Vector((1,0,0)),Vector((0,-1,0))
    return Vector((x,0,0)),Vector((0,-1,0)),Vector((-1,0,0))


def fillet(m,origin,right,out,w,h,depth,b=0.,t=1.,back=1.):
    """A rectangular extrusion with a two-segment rolled lip, not a shader line."""
    p=Vector(origin)
    b=min(b,w*.36,h*.36,depth*.85)
    rings=[(-depth,0,back)]
    if b:rings.extend([(-b,0,.90),(-b*.293,b*.293,.97)])
    rings.append((0,b,1.))
    v=[];f=[(3,2,1,0)];ts=[]
    for j,(z,r,l) in enumerate(rings):
        for u,k in sq:
            v.append(tuple(p+out*z+right*(u*(w*.5-r))+Z*(k*(h*.5-r))))
            a=t if not isinstance(t,list) else t[len(v)%4-1]
            ts.append(tuple(l*i for i in a) if isinstance(a,tuple) else l*a)
        if j:
            for k in range(4):
                s=(j-1)*4+k;q=(j-1)*4+(k+1)%4
                f.append((s,q,q+4,s+4))
    f.append(tuple(range(len(v)-4,len(v))))
    geo(m,v,f,ts)
