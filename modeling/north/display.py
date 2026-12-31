"""P01 单柱屏。屏面留给网页的防眩玻璃，背板、检修百叶和排水压边按同类设施推定。"""
from math import sin, cos
from south.mesh import arc, tint


def build(part, s):
    shell = part('ScreenHousing')
    w, h, a = s.width, s.height, s.bottom
    y, top = a + h/2, a+h
    edge, seal, frame, dark = map(tint, ['a6a9a4','202423','6f7879','353e42'])
    shell.turn(0,0,[(.043,.82),(.18,.82),(.22,.77),(.24,.67)], tint('847f74'),48)
    shell.turn(0,0,[(.24,.59),(.295,.59),(.315,.55),(.34,.455),(.61,.45),
                    (.625,.412),(a-.13,.412),(a-.11,.5),(a+.09,.5)], frame,48)
    for u in arc(12):
        shell.turn(.514*cos(u),.514*sin(u),[(.295,.036),(.348,.036),(.369,.027)],dark,6)
    for level in [.59,1.02,a-.15]:
        shell.turn(0,0,[(level,.426),(level+.038,.426)],edge,48)
    shell.box(0,0,a-.133,.91,1.34,.145,dark,.024)
    shell.box(0,0,y,.484,w+.152,h+.158,tint('596260'),.032)
    shell.box(-.239,0,y,.054,w+.058,h+.058,seal,.014)
    for side in [-1,1]:
        shell.box(-.024,side*(w/2+.083),y,.552,.112,h+.227,edge,.018)
        shell.box(-.018,0,y+side*(h/2+.074),.564,w+.202,.103,edge,.012)
        shell.box(.26,side*(w/2-.125),y,.064,.06,h,frame)
        for j in range(10):
            b=a+.2+j*(h-.4)/9
            shell.tube([(-.306,side*(w/2+.08),b),(-.294,side*(w/2+.08),b)],.012,dark,6)
    shell.box(.019,0,top+.138,.665,w+.384,.045,frame,.008)
    shell.box(-.303,0,top+.111,.022,w+.384,.05,edge)
    # 检修口分成十扇，横肋和立肋跨缝。
    for k in range(5):
        u=(k-2)*w/5
        for sign in [-1,1]:
            cy=y+sign*h/4
            shell.box(.254,u,cy,.031,w/5-.053,h/2-.066,tint('797f7f'),.009)
            shell.box(.279,u+.63,cy,.044,.069,.18,dark,.009)
            shell.box(.279,u,cy-.8,.028,.95,.42,dark)
            for j in range(8):
                shell.box(.301,u,cy-.968+j*.048,.046,.95,.019,frame)
            for off in [-.73,.73]:
                shell.box(.285,u-.751,cy+off,.059,.054,.147,edge)
        shell.box(.308,u-w/10,y,.126,.075,h+.05,dark)
    for level in [a+.06,y,top-.06]:
        shell.box(.367,0,level,.111,w+.06,.095,frame)
    for sign in [-1,1]:
        shell.tube([(.29,0,a-.165),(.377,sign*1.41,a+.085)],.067,dark,8)
    shell.finish([(s.x,s.z,0,0)])
