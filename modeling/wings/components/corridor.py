"""楼板、走廊与阳台侧栏。"""
from zhumeng import shell
from .settings import TILE, PALE, BRONZE, STONE


def deck(b, x0, z0, x1, z1, accent):
    x,z = (x0+x1)/2, (z0+z1)/2
    w,d = x1-x0, z1-z0
    with b.finish('terrazzo'):
        b.box('floor', x, -.103, z, w, .206, d, '#d7d1bd')
    with b.finish('ceiling'):
        b.box('ceiling', x, 3.559, z, w, .098, d, '#f2f1eb')
    if w > 15:
        for edge in (z0+.34,z1-.34):
            b.box('edge', x, .001, edge, w, .004, .104, accent)
            b.box('edge', x, .001, edge+.10, w, .004, .021, '#bc9866')
        count=round(w/4.6)
        for j in range(count):
            X=x0+(j+.5)*w/count
            shell.strip_light(b,X,z,1.21)
            if j:
                b.box('beam',X-w/count/2,3.41,z,.233,.22,d,PALE)
    else:
        for xstep in range(max(1,round(w/4.4))):
            for zstep in range(max(1,round(d/4.35))):
                X=x0+w*(xstep+.5)/max(1,round(w/4.4))
                Z=z0+d*(zstep+.5)/max(1,round(d/4.35))
                shell.strip_light(b,X,Z)


def balcony(b, a, c, z, bays, accent, along_x=True):
    """整层朝院落敞开的浅色栏板、金属扶手与立柱。"""
    def box(name,x,y,v,w,h,d,color,solid=False):
        if along_x:
            b.box(name,x,y,z+v,w,h,d,color,solid=solid)
        else:
            b.box(name,z+v,y,x,d,h,w,color,solid=solid)
    step=(c-a)/bays
    box('rail base',(a+c)/2,.424,0,c-a,.848,.182,'#e6e2d6',True)
    box('cap',(a+c)/2,.864,0,c-a,.102,.253,'#f8f4eb')
    box('skirt',(a+c)/2,.098,0,c-a,.185,.205,STONE)
    for y in (.993,1.207):
        box('handrail',(a+c)/2,y,0,c-a,.052,.052,'#50605c')
    for i in range(bays+1):
        u=a+step*i
        with b.finish('ceramic'):
            box('post',u,1.816,0,.464,3.632,.558,PALE,True)
        box('plinth',u,.49,0,.495,.98,.589,accent)
        box('cap',u,1.023,0,.506,.082,.6,BRONZE)
        if i==bays:
            break
        n=round(step/.48)
        for j in range(n):
            box('strut',u+(j+.5)*step/n,1.052,0,.028,.292,.036,'#5b6866')
    box('head',(a+c)/2,3.374,0,c-a+.34,.345,.492,TILE)
