"""主立面与门厅。"""
from .settings import TILE, PALE, FRAME, SILVER, STONE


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
