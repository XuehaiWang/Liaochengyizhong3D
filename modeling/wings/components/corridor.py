"""楼板、走廊与临院栏墙。"""
from zhumeng import shell
from .settings import TILE, PALE, BRONZE, STONE, RISE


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


def balcony(b, a, c, z, bays, accent, along_x=True, *, open_rail=False):
    """追梦楼首层南廊用瓷砖矮墙和铁护栏，其余各层沿用柱间窗。"""
    def box(name,x,y,v,w,h,d,color,solid=False):
        if along_x:
            b.box(name,x,y,z+v,w,h,d,color,solid=solid)
        else:
            b.box(name,z+v,y,x,d,h,w,color,solid=solid)

    step = (c-a)/bays
    mid = (a+c)/2
    if open_rail:
        with b.finish('porcelain'):
            box('tiled apron', mid, .5, 0, c-a, 1, .25, '#f6f5f4', True)
    else:
        with b.finish('ceramic'):
            box('apron', mid, .424, 0, c-a, .848, .182, '#dedacf', True)
        box('skirt', mid, .094, 0, c-a, .177, .205, STONE)
    with b.finish('ceramic'):
        box('head', mid, 3.374, 0, c-a+.34, .345, .492, TILE)
    for i in range(bays+1):
        u = a+step*i
        with b.finish('ceramic'):
            box('post', u, 1.816, 0, .464, 3.632, .558, PALE, True)
        box('plinth', u, .49, 0, .495, .98, .589, accent)
        box('cap', u, 1.023, 0, .506, .082, .6, BRONZE)
        if along_x and i in (0, bays):
            # 利用窗间柱布置排水管。接头穿过楼板边带，不穿过玻璃。
            pipe = z+.366
            b.rod('rainwater pipe', (u, 0, pipe), (u, RISE, pipe), .059, '#aaa9a1', sides=12)
            for y in (.47, 2.91):
                b.box('wall clamp', u, y, z+.322, .167, .046, .104, '#666962')
                b.rod('collar', (u, y-.028, pipe), (u, y+.028, pipe), .067, '#767469', sides=12)
            b.rod('coupling', (u, 3.38, pipe), (u, 3.54, pipe), .071, '#c3c1b3', sides=12)
        if i < bays and open_rail:
            _guardrail(b, u+.232, z, step-.464)
        elif i < bays:
            _sash(b, box, u+.232, step-.464)


def _guardrail(b, start, z, span):
    # BV1u44y1c7uR 的护栏近景。圆管落在两级圆形底座上，间距与管径为估计值。
    steel = '#b6bfc3'
    def upright(x, lo, hi, radius, color):
        b.rod('rail mount', (x, lo, z), (x, hi, z), radius, color, sides=16, smooth=True)

    with b.finish('metal'):
        b.rod('round rail', (start, 1.32, z), (start+span, 1.32, z), .032,
              steel, sides=20, smooth=True)
        for j in range(5):
            x = start+.16+(span-.32)*j/4
            upright(x, 1, 1.007, .061, '#6f7878')
            upright(x, 1.007, 1.02, .056, '#d4d8d7')
            upright(x, 1.02, 1.032, .036, '#939e9e')
            upright(x, 1.032, 1.313, .024, steel)


def _sash(b, box, start, span):
    # 玻璃置于柱内，实体压条、窗台滴水边和小扇框各自有深度。
    mid = start + span/2
    count = max(3, round(span/1.06))
    pitch = span/count
    frame, edge = '#375957', '#73867d'
    box('stone sill', mid, .87, 0, span, .094, .354, '#bebbac')
    box('track', mid, .944, 0, span, .064, .143, frame)
    box('lintel', mid, 3.167, 0, span, .09, .149, frame)
    box('transom', mid, 2.444, 0, span, .072, .122, frame)
    for side in (-1, 1):
        box('drip edge', mid, .807, side*.149, span, .034, .04, '#726d61')
        box('runner', mid, .981, side*.052, span, .016, .014, edge)
        box('recess', mid, 3.13, side*.078, span, .022, .027, '#273836')
    for j in range(count+1):
        u = start+j*pitch
        box('mullion', u, 2.049, 0, .069, 2.15, .135, frame)
        if j == count:
            break
        x = u+pitch/2
        with b.finish('glass'):
            box('lower glass', x, 1.692, 0, pitch-.061, 1.444, .013, '#a2bfc1')
            box('fanlight', x, 2.799, 0, pitch-.061, .652, .013, '#95b1ba')
        if j % 3 == 1:
            for side in (-1, 1):
                box('vent stile', x+side*(pitch/2-.052), 2.796, 0,
                    .037, .65, .092, '#567169')
                box('vent rail', x, 2.796+side*.30, 0, pitch-.128, .042, .093, edge)
                box('handle', u+.076, 1.615, side*.047, .029, .16, .042, '#899389')
