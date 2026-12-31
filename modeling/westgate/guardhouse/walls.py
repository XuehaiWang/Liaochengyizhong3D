"""值班室外墙、门窗洞口和砖缝。"""
import math
from kit import Z
from .settings import rng
from .profile import face, fillet
from .windows import sash


def wall(side,openings,start,end):
    o,u,n=face(side)
    def at(a,z,d):return o+u*(a if side else -a)+Z*z+n*d
    def piece(m,a,b,lo,hi,d,depth,bevel=0,t=1.,back=1.):
        if b-a<.001 or hi-lo<.001:return
        fillet(m,at((a+b)/2,(hi+lo)/2,d),u,n,b-a,hi-lo,depth,bevel,t,back)
    def spans(a,b,low,high):
        # Cut every leaf, including the backing, at the same rough openings.
        for l,r,s,t in openings:
            if l>=b or r<=a or low>=t or high<=s:continue
            if a<l:yield a,l
            a=max(a,r)
        if a<b:yield a,b
    levels=sorted({0,2.325,*[h for bay in openings for h in bay[2:]]})
    for a,b in zip(levels,levels[1:]):
        for l,r in spans(start,end,a,b):
            piece('pointing',l,r,a,b,-.0075,.129,t=.9)
    # Each tile has a free top edge. Mortar returns at the corners and reveals.
    course=.071
    pitch=.17
    for j in range(33):
        lo=round(j*course,5)
        # Course-aligned reveals avoid splitting tiles far away from a window.
        cut=[lo,round((j+1)*course,5)]
        for l,h in zip(cut,cut[1:]):
            for a,b in spans(start,end,l,h):
                s=start-(j%2)*pitch*.5
                while s<b-.001:
                    aa,bb=max(s,a),min(s+pitch,b)
                    if bb>aa+.01:
                        fade=1-.23*math.exp(-lo/.19)-.18*max(0,(lo-1.99)/.32)
                        tint=fade*rng.uniform(.958,1.005)
                        dark=rng.uniform(.85,.95)
                        piece('slip',aa+.0022,bb-.0022,l+.002,h-.002,
                              rng.uniform(.0018,.0036),.014,.0016,[dark*tint,dark*tint,tint,tint],.58)
                    s+=pitch
    for i,(l,r,s,t) in enumerate(openings):
        sash(side,l,r,s,t,at,u,n,i)
    # Narrow plaster contact line against the soffit.
    piece('pointing',start,end,2.257,2.302,.015,.045,.003,.56)
