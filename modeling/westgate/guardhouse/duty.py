"""值班室内部陈设。"""
import math
from mathutils import Vector
from kit import B, Z, box, geo, layer, slab, rod
from .settings import x, y, WEST, SOUTH
from .profile import fillet


def duty():
    # Only the visible shell is resolved. A removable plain desk and seat give
    # a depth cue through the windows, with no claim about actual furnishings.
    layer('10_Duty')
    a=x+.139;b=x+B['width']-.118
    c=y+.14;d=y+B['depth']-.129
    def receiver(origin,right,up,W,H,nu,nv,light):
        vs=[];fs=[];ts=[]
        for j in range(nv+1):
            for i in range(nu+1):
                p=origin+right*(W*i/nu)+up*(H*j/nv)
                vs.append(tuple(p));ts.append(light(*p))
                if i and j:
                    offset=len(vs)-nu-3
                    fs.append((offset,offset+1,offset+nu+2,offset+nu+1))
        geo('plasterWarm',vs,fs,ts)
    X=Vector((1,0,0));Y=Vector((0,1,0))
    # Continuous wall shading catches the fall-off from the two windows.
    # Clockwise around the room when seen from above, facing inward.
    def skylight(x,y,z):
        west=math.exp(-((y-11.78)/2.64)**2-((z-1.47)/1.46)**2)
        south=math.exp(-((x-12.74)/2.2)**2-((z-1.33)/1.66)**2)
        return min(.88,.24+.39*west+.24*south)
    receiver(Vector((b-.016,d-.018,.03)),-Y,Z,d-c-.018,2.22,32,14,skylight)
    receiver(Vector((a,d-.018,.03)),X,Z,b-a-.016,2.22,24,14,skylight)
    for j in range(10):
        for i in range(7):
            l=a+(b-a)*i/7+.001;r=a+(b-a)*(i+1)/7-.001
            lo=c+(d-c)*j/10+.001;hi=c+(d-c)*(j+1)/10-.001
            receiver(Vector((l,lo,.022)),X,Y,r-l,hi-lo,7,7,
                     lambda x,y,z:.57+.18*math.exp(-((y-11.95)/1.9)**2)+.016*((i+j)%3))
    # Plaster over the blind returns, with a skirting and a recessed ceiling.
    slab('limewash',a,b,c,d,2.276,.028,.66)
    for z,h,m,t in [(2.266,2.251,'linen',.86),(.115,.095,'ash',.68),(2.244,.052,'pointing',.69)]:
        slab(m,a,b,d-(.03 if m!='linen' else .013),d,z,h,t)
        slab(m,b-(.03 if m!='linen' else .013),b,c,d,z,h,t)
    for l,r in ((a,B['door'][0]),(B['door'][1],b)):
        slab('ash',l,r,c-.015,c+.017,.115,.094,.75)
    slab('ash',a-.015,a+.015,c,d,.115,.094,.75)
    # Sill returns into the room, including the shallow corner bay.
    for l,r,lo,hi in WEST:
        slab('pointing',x+.041,x+.197,l,r,lo-.002,.03,.91)
    for l,r,lo,hi in SOUTH:
        if lo>.1:slab('pointing',l,r,y+.049,y+.19,lo-.002,.03,.91)
    # A single worktop, separate edge band, recessed pedestal and framed chair.
    layer('10_Furniture')
    q=a+.485;v=12.15
    fillet('laminate',(q-.379,v,.748),Vector((0,-1,0)),Vector((-1,0,0)),2.17,.041,.756,.007)
    box('deskEdge',q,v,.716,.749,2.146,.026)
    box('deskEdge',q-.296,v,.484,.027,2.046,.445,.85)
    for k in (-1,1):
        box('laminate',q,v+k*1.004,.366,.694,.044,.677,.87)
        box('deskEdge',q,v+k*1.004,.052,.696,.047,.058,.74)
    # A plain seat pulled back far enough for the top rail to clear the sill.
    p=q+.82;v+=.317
    for j in (-1,1):
        for i in (-1,1):
            rod('frame',(p+.224*i,v+.221*j,.025),(p+.19*i,v+.189*j,.445),.013,12)
        rod('frame',(p+.19,v+.189*j,.422),(p+.282,v+.189*j,1.059),.013,12)
        rod('frame',(p-.16,v+.189*j,.392),(p+.16,v+.189*j,.392),.011,12)
    fillet('painted',(p,v-.234,.46),X,-Y,.468,.067,.467,.016)
    for t in range(4):
        z=.805+t*.071
        fillet('painted',(p+.217+t*.012,v,z),-Y,-X,.471,.073,.051,.005,.97)
    rod('frame',(p+.287,v-.223,1.058),(p+.287,v+.223,1.058),.014,16)
