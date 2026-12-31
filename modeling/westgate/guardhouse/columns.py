"""红柱及柱脚。"""
from math import cos, sin, pi
from kit import B, geo, layer, post
from .settings import x, rng


def columns():
    layer('10_Posts')
    def column(x,y,low,high,r):
        # Smooth continuous cylinder with cylindrical UV, light falloff at cap and shoe.
        levels=[(0,.947,.47),(.008,.989,.58),(.035,1,.72),(.13,1,.88),(.32,.999,.97),
                (.63,.992,1),(1.13,.989,1),(high-low-.37,.98,.96),(high-low-.12,.972,.67),(high-low,.97,.39)]
        v=[];f=[];ts=[];uv=[];N=56
        offset=rng.random()
        for k,(dz,R,t) in enumerate(levels):
            for i in range(N+1):
                angle=i*2*pi/N
                v.append((x+r*R*cos(angle),y+r*R*sin(angle),low+dz))
                ts.append(t*(.96+.04*sin(angle*3+offset*4)))
                uv.append((offset+i/N,dz/1.54+offset))
                if i and k:
                    a=len(v)-N-3;f.append((a,a+1,a+N+2,a+N+1))
        geo('lacquer',v,f,ts,uv)
    for a in (x,x+B['width']):
        column(a,9.24,-.006,2.337,.127)
        post('pointing',a,9.24,-.009,.021,.133,48,.62)
        post('oxblood',a,9.24,2.257,.036,.141,48,.6)
    for i in range(8):
        a=(i+.5)*pi/4
        column(B['cx']+1.96*cos(a),B['cy']+1.96*sin(a),3.196,4.696,.112)
