"""楼板、走廊与临院栏墙。"""
from zhumeng import shell
from .settings import TILE, PALE, BRONZE, RISE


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
    """追梦楼、圆梦楼各层外廊和天井侧廊共用同一截面。"""
    def box(name,x,y,v,w,h,d,color,solid=False):
        if along_x:
            b.box(name,x,y,z+v,w,h,d,color,solid=solid)
        else:
            b.box(name,z+v,y,x,d,h,w,color,solid=solid)

    step = (c-a)/bays
    mid = (a+c)/2
    with b.finish('porcelain'):
        box('tiled apron', mid, .5, 0, c-a, 1, .25, '#f6f5f4', True)
    with b.finish('ceramic'):
        box('head', mid, 3.374, 0, c-a+.34, .345, .492, TILE)
    for i in range(bays+1):
        u = a+step*i
        with b.finish('ceramic'):
            box('post', u, 1.816, 0, .464, 3.632, .558, PALE, True)
        box('plinth', u, .49, 0, .495, .98, .589, accent)
        box('cap', u, 1.023, 0, .506, .082, .6, BRONZE)
        if along_x and i in (0, bays):
            # 端柱外侧布置排水管，接头穿过楼板边带。
            pipe = z+.366
            b.rod('rainwater pipe', (u, 0, pipe), (u, RISE, pipe), .059, '#aaa9a1', sides=12)
            for y in (.47, 2.91):
                b.box('wall clamp', u, y, z+.322, .167, .046, .104, '#666962')
                b.rod('collar', (u, y-.028, pipe), (u, y+.028, pipe), .067, '#767469', sides=12)
            b.rod('coupling', (u, 3.38, pipe), (u, 3.54, pipe), .071, '#c3c1b3', sides=12)
        if i < bays:
            _guardrail(b, u+.232, z, step-.464, along_x)


def _guardrail(b, start, z, span, along_x):
    # BV1u44y1c7uR 的护栏近景。圆管落在两级圆形底座上，间距与管径为估计值。
    steel = '#b6bfc3'

    def point(u, y):
        return (u, y, z) if along_x else (z, y, u)

    def upright(u, lo, hi, radius, color):
        b.rod('rail mount', point(u, lo), point(u, hi), radius, color, sides=16, smooth=True)

    with b.finish('metal'):
        b.rod('round rail', point(start, 1.32), point(start+span, 1.32), .032,
              steel, sides=20, smooth=True)
        # 天井两端的短跨约为南廊的一半，保持相近的立柱间距。
        intervals = max(1, round((span-.32)/1.5))
        for j in range(intervals+1):
            u = start+.16+(span-.32)*j/intervals
            upright(u, 1, 1.007, .061, '#6f7878')
            upright(u, 1.007, 1.02, .056, '#d4d8d7')
            upright(u, 1.02, 1.032, .036, '#939e9e')
            upright(u, 1.032, 1.313, .024, steel)
