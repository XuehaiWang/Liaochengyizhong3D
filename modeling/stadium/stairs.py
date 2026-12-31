"""双侧外梯。由中间向两翼登台，独立踏鼻、斜墙压顶及圆管栏杆。"""
from south.mesh import tint


def build(part,p):
    wall=part('StairPlaster')
    stone=part('StepStone')
    metal=part('StairSteel')
    rise=(p.deck-p.grade)/p.count
    top=p.foot+p.tread*p.count
    red,iron=tint('832336'),tint('545a5b')
    plaster,shade=tint('e6d6a3'),tint('c7b6a6')
    for s in (-1,1):
        # 前部实心梯裙从左右镜像，顶部斜向压边与浅黄侧墙分色。
        for i in range(p.count):
            u=p.foot+(i+.5)*p.tread
            h=p.grade+rise*(i+1)
            wall.box(s*u,.99,(h-.07)*.5,p.tread,1.78,h-.07,tint('99877e'))
            stone.box(s*(u-.017),.997,h-.036,p.tread+.037,1.78,.072,shade,.008)
            for j in (0,1):
                stone.box(s*(u-.106+j*.027),1.01,h+.001,.012,1.60,.003,tint('817974'))
        width=p.wing-top
        wall.box(s*(p.wing+top)/2,.951,(p.deck-.075)*.5,width,p.front,p.deck-.075,plaster)
        stone.box(s*(p.wing+top)/2,.95,p.deck-.038,width,p.front,.076,shade,.008)
        # 斜向放样两端截面，封住锯齿状踏步侧面。
        for u0,u1 in [(p.foot,top),(top,p.wing)]:
            def y(u):
                return min(p.deck,p.grade+(u-p.foot)*rise/p.tread)+.205
            wall.shell([[(s*u,z,h) for z,h in [(-.025,.02),(.146,.02),(.146,y(u)),(-.025,y(u))]]
                        for u in (u0,u1)],plaster,False)
            wall.shell([[(s*u,z,h) for z,h in [(-.067,y(u)-.066),(.181,y(u)-.066),(.181,y(u)+.036),(-.067,y(u)+.036)]]
                        for u in (u0,u1)],red,False)
            for h,r in ((.46,.018),(.88,.034)):
                metal.tube([(s*u,.042,y(u)+h) for u in (u0,u1)],r,iron,10)
        start=p.foot+(.84-y(p.foot)+.062)*p.tread/rise
        wall.shell([[(s*u,z,h) for z,h in [(-.037,.026),(-.019,.026),
                                            (-.019,min(.84,y(u)-.062)),(-.037,min(.84,y(u)-.062))]]
                    for u in (p.foot,start,p.wing)],red,False)
        for u in [p.foot+.038+i*p.tread*3 for i in range(6)]+[top,top+1,p.wing-.04]:
            metal.tube([(s*u,.042,y(u)+a) for a in (0,.88)],.023,iron,8)
            metal.turn(s*u,.042,[(y(u)+.036,.058),(y(u)+.09,.042)],iron,8)
        for z in (.06,.63,1.17,1.77,2.16,2.81,3.34):
            metal.tube([(s*(p.wing-.05),z,h) for h in (p.deck,p.deck+1.085)],.024,iron,8)
        for h in (p.deck+.51,p.deck+1.085):
            metal.tube([(s*(p.wing-.05),z,h) for z in (.042,3.42)],.032,iron)
    wall.finish(ao=.42)
    stone.finish(ao=.36)
    metal.finish(ao=.11)
