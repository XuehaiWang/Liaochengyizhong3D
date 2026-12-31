"""台口、屏框与女儿墙。彩旗、主持台和运动会临时布景不常设。"""
from south.mesh import tint


def build(part,p):
    wall,deck,metal=part('StagePlaster'),part('DeckStone'),part('StageMetal')
    bone,white=tint('ebe6d7'),tint('fbf7e9')
    lemon,lip=tint('efdfa9'),tint('b19c87')
    red,dark,iron=tint('892135'),tint('282831'),tint('636969')
    f=p.front
    # 台基浅色面砖，勒脚在梯段上保持连续。
    wall.box(0,(f+p.back)/2,p.deck/2-.075,2*p.wing,p.back-f,p.deck-.15,lemon)
    wall.box(0,f-.018,.44,2*p.wing,.056,.815,red)
    wall.box(0,f-.033,.887,2*p.wing,.073,.087,tint('aa4550'))
    wall.box(0,f-.026,p.deck-.235,2*p.wing,.073,.226,red)
    # 侧窗收进梯段的下半程，窗台不切进踏步。
    for x in (-4.54,0,4.54):
        wall.box(x,f-.062,2.073,2.32,.06,1.135,tint('d3b885'))
        metal.box(x,f-.113,2.073,2.135,.057,.959,dark)
        for j in range(-6,7):
            metal.box(x+.156*j,f-.201,2.073,.032,.041,.948,iron)
        for t in (-1,1):
            metal.box(x+t*1.046,f-.175,2.073,.067,.085,1.013,iron)
            metal.box(x,f-.179,2.073+t*.466,2.135,.087,.073,iron)
            metal.box(x,f-.214,2.073+t*.218,2.126,.04,.033,iron)
        deck.box(x,f-.134,1.51,2.383,.317,.088,lip,.014)
    deck.box(0,(p.back+f)/2-.052,p.deck-.093,2*p.wing+.08,p.back-f+.125,.186,tint('c1ad9f'),.017)
    # 台口至幕布为整片可活动的台面。侧墙形成遮挡，前后立柱与灯槽按进深放样。
    end=p.curtain
    rear=end+.14
    side_length=rear-p.post
    side_z=(rear+p.post)/2
    wall.box(0,(p.back+rear)/2,5.862,21.38,p.back-rear,5.69,bone)
    metal.box(0,end+.075,5.427,16.86,.128,4.57,tint('42444a'),.024)
    for sign in (-1,1):
        x=sign*9.055
        wall.box(x,side_z,5.82,.85,side_length,5.56,bone,.024)
        deck.box(sign*8.61,side_z,3.18,.112,side_length,.238,tint('827771'))
        for z in (p.post+.15,side_z,end-.35):
            wall.box(x,z,5.90,1.14,.53,5.69,white,.026)
            deck.box(x,z,3.23,1.16,.568,.34,tint('857973'),.015)
            wall.box(x,z,8.392,1.32,.84,.281,bone,.025)
        # 侧门保持关闭，门楣格栅、压边和小把手均位于墙前。
        door=end-2.17
        metal.box(sign*8.57,door,4.317,.153,1.11,2.51,dark)
        for k in range(7):
            metal.box(sign*8.487,door,4.76+k*.084,.092,.78,.027,iron)
        metal.box(sign*8.436,door-.34,4.12,.071,.059,.33,iron,.015)
        wall.box(sign*10.23,side_z,3.338,1.02,side_length,.56,bone)
        metal.box(sign*10.23,side_z,3.633,1.055,side_length,.056,red)
        metal.tube([(sign*9.64,p.post-.36,8.73),(sign*9.64,p.post-.36,8.18),
                    (sign*9.64,p.post+.38,7.90),(sign*9.64,p.post+.38,3.34)],.082,tint('d8d3bf'))
        for i in range(4):
            z=3.11+i*(end-4.76)/3
            metal.box(sign*4.57,z,8.516,1.29,.271,.061,iron)
            metal.box(sign*4.57,z,8.474,1.2,.244,.035,white)
    # 顶棚随舞台延伸，前檐条屏不变，保留原尺度的压条与包边。
    center=(p.back+.73)/2
    depth=p.back-.56
    wall.box(0,center,8.724,19.22,depth-.29,.326,bone,.032)
    metal.box(0,center,9.024,19.59,depth,.413,red,.026)
    metal.box(0,center,9.254,19.68,depth+.06,.093,tint('b44b4b'),.022)
    for i in range(-97,98):
        metal.box(i*.1,.627,9.014,.041,.069,.388,tint('b13b46'))
    for k in range(-20,21):
        metal.box(k*.478,center,9.315,.038,depth-.04,.043,tint('974751'))
    for k in range(-16,17):
        metal.box(k*.563,center,8.552,.018,depth-.87,.019,lip)
    for z in (p.post+.15,side_z,end-.35):
        wall.box(0,z,8.454,18.4,.331,.241,tint('ddd4c5'),.018)
    metal.box(0,1.013,8.237,18.75,.417,1.059,dark,.027)
    for y in (7.727,8.758):
        metal.box(0,.805,y,18.855,.178,.055,iron)
    for i in range(-8,9):
        metal.box(i*1.052,1.369,8.193,.072,.326,.78,iron)
    wall.finish(ao=.95)
    deck.finish(ao=.43)
    metal.finish(ao=.34)
