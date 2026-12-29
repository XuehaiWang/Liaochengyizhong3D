"""Exterior and public-space modules, metres in the web scene's Y-up frame."""
from math import pi
from zhumeng import shell

BASE, RISE = .53, 3.82
TILE, PALE = '#e8e6dd', '#f9f6ed'
BRONZE, INK, FRAME = '#bf9861', '#334744', '#40575a'
SILVER, CHARCOAL = '#a8afaa', '#424847'
MINT, STONE = '#92aeb0', '#777973'


def classroom(b):
    """与筑梦楼共用门窗构件。陈设独立于墙体。"""
    shell.room_frame(b)
    shell.outer(b)


def panel(b, x, z, w, d, color=TILE, *, solid=True):
    with b.finish('ceramic'):
        b.box('wall', x, 1.81, z, w, 3.62, d, color, solid=solid)
    b.box('foot', x, .072, z, w+.018, .144, d+.018, '#575d5c')


def wall(b, a, c, z, along_x=True):
    if along_x:
        panel(b, (a+c)/2, z, c-a, .20)
    else:
        panel(b, z, (a+c)/2, .20, c-a)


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


def opening(b,x,z,w,along_x=True):
    """不透明端跨的节奏窗。走廊、教室和门厅的视窗单独开洞。"""
    def part(u,y,l,width,h,d,color):
        if along_x:
            b.box('trim',x+u,y,z+l,width,h,d,color)
        else:
            b.box('trim',x+l,y,z+u,d,h,width,color)
    part(0,1.981,0,w+.15,2.23,.115,FRAME)
    for k in (-1,1):
        part(w*.25*k,1.985,.005,w*.5-.051,2.072,.124,'#779295')
    part(0,2.49,0,w,.06,.154,FRAME)
    part(0,.834,0,w+.21,.086,.297,PALE)


def window_row(b,a,c,z,n,side=False):
    for j in range(n):
        u=a+(j+.5)*(c-a)/n
        w=(c-a)/n*.695
        if side:
            opening(b,z,u,w,False)
        else:
            opening(b,u,z,w)


def front(b, width, right, depth, is_ground):
    """入口两面。门扇在运行时按人与门的距离移动。"""
    s=-1 if right else 1
    start=width if right else 0

    def face(side,limit):
        def p(k,u,y,v,w,h,d,metal,solid=False):
            if side:
                b.box(k,start+v*s,y,u,d,h,w,metal,solid=solid)
            else:
                b.box(k,start+s*u,y,v,w,h,d,metal,solid=solid)
        if is_ground:
            for u,t in ((.425,.85),((limit+6.54)/2,limit-6.54)):
                with b.finish('ceramic'):
                    p('jamb',u,1.81,-.168,t,3.62,.559,PALE,True)
                p('base',u,.103,-.17,t,.206,.595,STONE)
            p('lintel',3.69,3.165,-.166,5.70,.91,.555,TILE)
            for i in (0,1,4,5):
                u=1.32+.95*i
                with b.finish('glass'):
                    p('glass',u,1.347,-.367,.92,2.61,.024,'#8fa5ae',True)
                p('warning',u,1.132,-.369,.95,.047,.055,'#e8be43')
                for delta in (-.46,.46):
                    p('stile',u+delta,1.348,-.372,.052,2.69,.111,SILVER)
                p('kick',u,.042,-.366,.95,.084,.104,SILVER)
            with b.finish('glass'):
                p('transom',3.69,2.481,-.367,1.844,.414,.024,'#86a5a5')
            for u in (1.796,3.69,5.586):
                p('transom bar',u,2.481,-.37,.052,.405,.11,SILVER)
            p('head',3.692,2.69,-.364,5.703,.081,.125,SILVER)
            p('rail',3.692,2.259,-.364,5.703,.062,.125,SILVER)
            p('sill',3.692,.007,-.305,5.71,.02,.664,STONE)
        else:
            # 门厅上方按校方近照做浅色面砖、竖向分格、蓝灰色窗下墙。
            for y,h in ((.49,.98),(3.285,.67)):
                p('parapet',limit/2,y,.10,limit,h,.202,TILE,y<1)
            count=3 if limit>11 else 2
            pitch=limit/count
            for j in range(count):
                u=(j+.5)*pitch
                with b.finish('glass'):
                    p('pane',u,1.965,.092,pitch,1.973,.024,'#89aeb1')
                p('apron',u,.538,-.029,pitch-.35,.697,.082,'#a2afc0')
                p('rail',u,2.412,.091,pitch,.069,.13,FRAME)
                for k in (-.25,0,.25):
                    p('frame',u+k*pitch,1.965,.090,.072,2.006,.125,FRAME)
                with b.finish('ceramic'):
                    p('pier',u-pitch/2,1.808,.049,.624,3.616,.497,PALE)
                if j==1:
                    p('louvre',pitch,1.864,-.216,.365,3.448,.052,'#514548')
                    for k in range(26):
                        p('slat',pitch,.212+k*.132,-.248,.367,.053,.054,'#805654')
            p('pier',limit-.15,1.81,.049,.30,3.62,.495,PALE)
            p('ledge',limit/2,.989,.077,limit,.078,.38,PALE)

    face(False,depth[0])
    face(True,depth[1])
    for u in (1.21,depth[0]-1.21):
        b.box('floor trim',start+s*u,.002,depth[1]/2,.091,.005,depth[1]-.49,'#778078')
    b.box('floor trim',start+s*depth[0]*.5,.003,depth[1]-.35,depth[0]-2.36,.004,.085,'#76746a')


def call_panel(b, x, z):
    """走廊侧的呼梯面板示意。箭头仅作图案，不表示楼层或运行状态。"""
    b.box('call plate shadow', x, 1.22, z+.012, .235, .582, .039, INK)
    with b.finish('metal'):
        b.box('call plate', x, 1.22, z+.038, .22, .57, .035, '#8f9996', bevel=.008)
    b.box('button panel', x, 1.22, z+.057, .174, .419, .012, '#34403f')
    for sign in (-1, 1):
        h = 1.22 + sign*.10
        b.rod('fastener', (x, 1.22+sign*.249, z+.054),
              (x, 1.22+sign*.249, z+.058), .009, CHARCOAL)
        b.rod('button bezel', (x, h, z+.062), (x, h, z+.078), .062, BRONZE, sides=16)
        with b.finish('metal'):
            b.rod('button', (x, h, z+.077), (x, h, z+.084), .049, '#dedfd3', sides=16)
        for side in (-1, 1):
            b.rod('chevron', (x+side*.025, h-sign*.011, z+.085),
                  (x, h+sign*.015, z+.085), .005, '#273a38', sides=6)
    b.block(x, z+.045, .235, .09)


def lift_front(b, x, z):
    """石材门套内的双扇门。收口、门缝和导轨均属示意。"""
    # 背衬在两边各退 12 毫米，和立框侧面错开，避免斜看时共面闪烁。
    b.box('frame bed', x, 1.343, z+.035, 2.21, 2.686, .115, '#524d49')
    b.box('lintel', x, 2.56, z+.117, 2.234, .29, .113, '#918778', bevel=.012)
    for side in (-1, 1):
        b.box('jamb', x+side*1.0235, 1.2025, z+.117, .187, 2.405, .113,
              '#897f73', bevel=.012)
    b.box('reveal', x, 1.205, z+.10, 1.862, 2.41, .046, '#2a3736')
    with b.finish('metal'):
        for side in (-1, 1):
            b.box('leaf', x+side*.424, 1.166, z+.13, .831, 2.27, .048,
                  '#b5bfbe' if side < 0 else '#aab5b6', bevel=.008)
            b.box('rail', x+side*.882, 1.17, z+.154, .077, 2.34, .08,
                  '#c7c9c2', bevel=.006)
        b.box('head rail', x, 2.364, z+.154, 1.842, .067, .08, SILVER, bevel=.006)
        b.box('sill', x, .013, z+.169, 1.862, .026, .315, SILVER, bevel=.005)
    # 胶边齐门面，避免斜看时一侧的金属厚度把中缝完全挡住。
    b.box('meeting seal', x, 1.166, z+.143, .026, 2.27, .03, '#253230')
    for depth in (.184, .225):
        b.box('guide', x, .026, z+depth, 1.69, .004, .015, INK)
    b.block(x, z+.055, 2.234, .282)
    call_panel(b, x+1.336, z)


def washroom_front(b, x, z, accent):
    """保留现有门扇和九道百叶，只表现外侧。"""
    b.box('frame bed', x, 1.233, z+.045, 1.532, 2.466, .128, '#293b39')
    for side in (-1, 1):
        b.box('jamb', x+side*.737, 1.198, z+.117, .076, 2.396, .094,
              FRAME, bevel=.006)
    b.box('lintel', x, 2.438, z+.117, 1.55, .084, .094, FRAME, bevel=.006)
    b.box('door', x, 1.19, z+.116, 1.361, 2.34, .046, '#91ada5', bevel=.007)
    b.box('inset trim', x, 1.521, z+.139, .992, 1.485, .01, '#69867d')
    b.box('inset', x, 1.521, z+.145, .966, 1.459, .01, '#afc6bb', bevel=.004)
    b.box('vent surround', x, .407, z+.143, 1.15, .49, .018, FRAME)
    b.box('vent recess', x, .407, z+.153, 1.106, .446, .008, '#263937')
    for i in range(9):
        height = .211+i*.049
        b.box('louver', x, height, z+.165, 1.111, .026, .02, accent)
        b.box('louver lip', x, height+.011, z+.176, 1.111, .006, .005, '#abc2b4')
    b.box('lever plate', x+.542, 1.052, z+.149, .073, .171, .021, INK, bevel=.005)
    with b.finish('metal'):
        b.rod('lever spindle', (x+.542, 1.096, z+.158), (x+.542, 1.096, z+.21),
              .024, SILVER, sides=12)
        b.box('lever', x+.477, 1.096, z+.213, .18, .035, .036, '#c2c6bb', bevel=.009)
        b.box('sill', x, .009, z+.144, 1.402, .018, .187, STONE, bevel=.004)
    b.rod('lock', (x+.542, 1.014, z+.159), (x+.542, 1.014, z+.167), .015, BRONZE)
    b.block(x, z+.08, 1.562, .205)
    b.block(x+.477, z+.20, .18, .062)


def amenity(b,kind,x,z,width,accent):
    """保留走廊侧实墙。门面作为独立构件逐层放置，未知隔间不填充。"""
    wall(b,x-width/2,x+width/2,z-.102)
    if kind=='unknown':
        # 考场图有斜线或留白的区域，只表现不可穿过的墙面。
        b.box('dado',x,.578,z+.01,width,.91,.047,accent)
        b.box('cap',x,1.06,z+.014,width,.055,.071,STONE)


def notice(b, x, z, face, accent):
    """Indicative lobby display, without inventing the text of school notices."""
    def patch(depth, u, y, width, height, thickness, color):
        b.box('display', x+face*depth, y, z+u, thickness, height, width, color)
    patch(.04, 0, 1.72, 4.16, 1.73, .087, '#63554c')
    patch(.095, 0, 1.72, 4.09, 1.66, .045, '#ac493c')
    patch(.104, 0, 2.47, 3.93, .031, .035, BRONZE)
    for i in range(5):
        u=(i-2)*.767
        patch(.124, u, 1.641, .636, .96, .018, '#ede1c8')
        patch(.133, u, 1.984, .483, .089, .016, accent)
        for j in range(8):
            patch(.136, u, 1.827-j*.077, .52 if j%3 else .435, .014, .015, '#b5a285')
    patch(.126, 0, 1.72, 4.063, .02, .003, '#fff2cc')
