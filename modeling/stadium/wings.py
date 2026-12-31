"""主席台两翼。防护铁条、内退窗扇、门斗和雨水管按航拍外观估算。"""
from south.mesh import tint


def build(part, p):
    plaster, metal = part('WingsPlaster'), part('WingsMetal')
    yellow, wine, cap = tint('efd99f'), tint('872837'), tint('661e29')
    sill, steel, bronze = tint('d8c6a4'), tint('565c5d'), tint('413e38')
    dark, lintel = tint('3c3431'), tint('c7b789')
    windows = []
    width = p.half-p.wing
    front = p.front+.29
    depth = p.back-front
    for s in (-1, 1):
        x = s*(p.half+p.wing)/2
        # 窗洞以一圈内凹的窗肩收口，压顶边挂雨水槽。
        plaster.box(x,(front+p.back)/2,3.34,width,depth,6.62,yellow,.03)
        for z in (front-.026,p.back+.026):
            plaster.box(x,z,.492,width+.06,.065,.906,wine)
            plaster.box(x,z,.95,width+.07,.092,.055,cap)
            for y in (3.22,6.25):
                plaster.box(x,z,y,width+.02,.036,.04,lintel)
        plaster.box(s*(p.half+.025),(p.back+front)/2,.49,.068,depth,.91,wine)
        plaster.box(x,(front+p.back)/2,6.60,width+.28,depth+.43,.22,cap,.022)
        metal.box(x,(front+p.back)/2,6.81,width+.28,depth+.39,.36,wine,.019)
        for k in range(91):
            metal.box(x+(k-45)*.11,front-.217,6.812,.043,.074,.39,tint('a24847'))
        for j in range(3):
            u=x+s*(j-1)*3.06
            windows.append((u,front,4.89,0))
            if j!=1:
                windows.append((u,front,1.92,0))
        # 翼楼入口没有内景。顶窗、搪漆门板和把手独立建模。
        plaster.box(x,front-.023,1.45,2.39,.074,2.83,dark)
        for t in (-1,1):
            u=x+t*.515
            metal.box(u,front-.088,1.186,1.003,.051,2.20,tint('828a87'),.012)
            metal.box(u,front-.122,1.76,.834,.044,.84,tint('343e41'))
            metal.box(u,front-.128,2.574,.96,.054,.434,tint('384041'))
            for k in range(3):
                metal.box(u,front-.125,.32+k*.084,.737,.014,.033,steel)
            metal.tube([(x+t*.105,front-v,y) for v,y in [(.12,.93),(.195,.96),(.195,1.32),(.12,1.35)]],.021,sill,8)
        for j in (-1,0,1):
            metal.box(x+1.06*j,front-.147,1.47,.072,.082,2.81,bronze)
        plaster.box(x,front-.21,.11,2.48,.56,.16,sill,.019)
        plaster.box(x,front-.43,2.965,3.03,1.13,.155,lintel,.02)
        metal.box(x,front-.45,3.064,3.10,1.16,.061,steel,.01)
        for t in (-1,1):
            metal.tube([(x+t,front,2.5),(x+t,front-.68,2.886)],.035,steel,8)
            drain=x+t*(width*.5-.18)
            metal.tube([(drain,front-.24,6.53),(drain,front-.126,6.26),
                        (drain,front-.126,.38),(drain,front-.279,.25)],.061,tint('b7af91'))
            for y in (.65,2.71,4.34,6.17):
                metal.box(drain,front-.12,y,.19,.164,.04,steel)
    plaster.finish(ao=.185)
    metal.finish(ao=.23)
    window = part('StandWindow')
    window.box(0,-.012,0,2.27,.05,1.715,dark)
    for t in (-1,1):
        window.box(t*1.14,-.087,.0,.12,.18,1.82,lintel)
        window.box(t*1.056,-.135,0,.062,.073,1.61,bronze)
        window.box(0,-.14,t*.826,2.20,.082,.08,bronze)
        window.box(0,-.207,t*.559,2.22,.04,.046,steel)
    window.box(0,-.105,-.92,2.56,.396,.126,sill,.018)
    window.box(0,-.083,.914,2.43,.197,.112,yellow)
    for k in (-1,0,1):
        window.box(k*.515,-.104,0,.042,.05,1.60,bronze)
    for k in range(-7,8):
        window.box(k*.139,-.188,0,.026,.035,1.68,steel)
    window.box(0,-.111,.235,2.1,.038,.053,bronze)
    window.finish(windows,ao=.31)
    glass=part('StandGlass')
    glass.box(0,-.063,0,2.06,.021,1.585,tint('41555d'))
    glass.finish(windows)
