"""体育馆外部。以网页入口的尺寸放置扶手、挑檐下构件和雨水管。"""
from math import pi
from south.mesh import tint


def build(part, p):
    west, east, north, south = p.gym
    x, z = (west+east)/2-p.x, (north+south)/2-p.z
    a, b = west-p.x, north-p.z
    dark, zinc, shade = map(tint, ['405554','a8afaa','354143'])
    cream, green = tint('d4c7b6'), tint('4b8077')
    west_step, front = p.gymWestSteps, p.gymNorthSteps
    high, low = west_step['height'], west_step['grade']
    # 西面台阶两侧，扶手沿踏步走向转折回落。
    rail = part('GymRail')
    start = a-west_step['landing']-west_step['count']*west_step['tread']
    top = a-west_step['landing']
    for s in (-1,1):
        v = z+s*(west_step['width']/2-.093)
        for u,h in ((start+.11,low+.143),(top+.05,high),(a-.56,high)):
            rail.turn(u,v,[(h-.02,.085),(h+.032,.085),(h+.058,.039),(h+.93,.031)],zinc,12)
            rail.turn(u,v,[(h+.13,.037),(h+.27,.037)],green,12)
        for level in (.48,.94):
            rail.tube([(start+.11,v,low+.143+level),(top+.05,v,high+level),
                       (a-.56,v,high+level)],.034,zinc)
    # 北侧高阶中央分流扶手，底座锚在各级踏面上。
    end = b-front['landing']
    tread, count = front['tread'], front['count']
    foot = end-count*tread
    rise = (front['height']-low)/count
    for s in (-1,1):
        u = x+s*2.29
        for j in (0,3,6,9,12,15,18,21):
            v,h = foot+(j+.5)*tread,low+(j+1)*rise
            rail.turn(u,v,[(h-.006,.094),(h+.045,.094),(h+.067,.039),(h+.954,.032)],dark,10)
            rail.turn(u,v,[(h+.06,.042),(h+.15,.042)],zinc,10)
        for level in (.44,.962):
            rail.tube([(u,foot+.5*tread,low+rise+level),(u,end-.5*tread,front['height']+level),
                       (u,end+.42,front['height']+level)],.038,zinc,12)
        rail.turn(u,end+.42,[(front['height']-.01,.037),(front['height']+.966,.037)],dark,10)
    rail.finish()
    # 管身沿西墙和北墙。下口弯出墙脚，管卡与接头独立。
    pipe = part('GymDownpipe')
    pipe.tube([(-.47,0,.205),(-.33,0,.253),(-.25,0,.397),(-.25,0,20.28),(-.14,0,20.5)],.084,cream,14)
    for h in (.39,1.1,3.7,5.8,8.9,11.37,13.6,16.2,18.7,20.27):
        pipe.turn(-.25,0,[(h-.052,.092),(h-.041,.102),(h+.035,.102),(h+.046,.092)],zinc,14)
        pipe.box(-.115,0,h,.24,.049,.047,dark)
    pipe.tube([(-.471,0,.204),(-.484,0,.2)],.071,shade,12)
    pipe.finish([(a,z+s*18.73,0,0) for s in (-1,1)] +
                [(x-25.47,b,0,pi/2),(x+20.13,b,0,pi/2)])
    # 列柱和水平线脚旁的小百叶。深色内衬只露在片与片之间。
    vent = part('GymLouvers')
    vent.box(-.027,0,0,.06,1.605,1.043,shade,.012)
    for s in (-1,1):
        vent.box(-.083,.817*s,0,.147,.082,1.156,cream,.008)
        vent.box(-.089,0,.548*s,.16,1.71,.086,cream,.01)
    for j in range(11):
        h = (j-5)*.089
        vent.shell([[(-.06,t,h+.041),(-.157,t,h-.012),(-.157,t,h-.036),(-.06,t,h+.017)]
                    for t in (-.794,.794)],zinc,False)
    vent.box(-.149,0,0,.045,.04,1.037,dark)
    vent.finish([(a,z+s*16.4,6.19,0) for s in (-1,1)]+[(x-22.95,b,6.19,pi/2)])
    canopy = part('GymCanopy')
    # 雨棚下的横肋、暗边与成组条灯。
    for j in range(-6,7):
        t=z+j*2.95
        canopy.box(a-1.65,t,3.854,2.84,.117,.1,cream,.009)
        if abs(j)<=2:
            canopy.box(a-1.64,t+.3,3.837,1.242,.204,.118,shade,.008)
            canopy.box(a-1.64,t+.3,3.773,1.19,.163,.04,tint('f8ebc1'),.007)
    for j in range(-3,4):
        canopy.box(x+j*2,b-2.2,10.571,.166,3.341,.175,cream,.012)
    canopy.box(a-2.95,z,3.848,.121,40.14,.085,dark,.01)
    canopy.box(x,b-3.901,10.563,14.18,.114,.202,cream,.01)
    canopy.finish()
