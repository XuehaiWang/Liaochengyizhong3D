"""六块球场共用一副篮架网格。外观参考校内远景，五金、护套及网结为示意。"""
from math import cos, sin, pi, tau
from south.mesh import tint


def build(part, p):
    court, h = p.hoops, p.hoopHardware
    poses = [(court['x']+i*court['dx']-p.x,
              court['z']+j*court['dz']+s*(h['baseline']+h['post'])-p.z,
              0, 0 if s == -1 else pi)
             for i in (-1, 1) for j in (-1, 0, 1) for s in (-1, 1)]
    board, rim, y = h['post']+h['board'], h['post']+h['rim'], h['height']
    metal, pane = part('HoopSteel'), part('HoopPane')
    cord, hoop = part('HoopCord'), part('HoopRing')
    jade, dark, mint = map(tint, ['247668', '1e4743', '629688'])
    paint, rubber = tint('f1eddb'), tint('303c3a')
    bolt, vermilion = tint('beb9a5'), tint('e45729')

    # 相邻两端的架背只隔约 74 厘米。收进原底座边界，留出背靠背安装缝。
    metal.box(0,0,.192,.61,.678,.25,tint('999084'),.024)
    metal.box(0,0,.32,.56,.602,.048,dark,.01)
    for s in (-1,1):
        for t in (-1,1):
            metal.turn(.225*s,.245*t,[(.338,.029),(.377,.029),(.382,.022)],bolt,6)
        metal.tube([(.21*s,-.22,.34),(.062*s,-.02,.84)],.034,dark)
    metal.box(0,0,1.639,.175,.205,2.63,jade,.014)
    metal.box(0,.034,1.018,.30,.346,1.26,tint('20594f'),.026)
    for a in (.44,.54,1.49,1.59):
        metal.box(0,.034,a,.31,.356,.031,mint,.009)
    for a in (1.775,2.09,2.75):
        metal.box(0,0,a,.204,.239,.088,dark,.009)
        metal.tube([(-.116,0,a),(.116,0,a)],.024,bolt,6)
    # 上下两根挑梁，斜拉杆分到篮板后框两侧。
    metal.tube([(0,-.011,2.71),(0,.075,2.87),(0,.21,2.99),(0,.49,3.055),(0,board-.067,y)],.094,jade,12)
    metal.tube([(0,.016,2.08),(0,.93,3.046)],.056,jade,10)
    for s in (-1,1):
        metal.tube([(.074*s,.06,2.748),(.65*s,board-.09,3.735)],.03,dark)
        metal.tube([(.063*s,.078,2.10),(.65*s,board-.09,3.133)],.04,jade)
        metal.box(.65*s,board-.069,3.454,.074,.082,.965,jade,.009)
        for a in (3.129,3.727):
            metal.box(.65*s,board-.08,a,.108,.136,.101,dark,.009)
            metal.tube([(.65*s,board+.02,a),(.65*s,board+.042,a)],.022,bolt,6)
    metal.box(0,board-.072,3.129,1.38,.085,.079,dark,.008)
    # 有厚度的透光板材、护边和白色标框分开，避免远看成一整块实墙。
    pane.box(0,board,3.479,1.786,.036,1.042,tint('82b2a7'),.005)
    for s in (-1,1):
        metal.box(.898*s,board,3.48,.049,.078,1.106,jade,.007)
        metal.box(0,board,3.48+s*.53,1.814,.078,.052,jade,.006)
        for u,w,v,hh,t in [(0,1.716,3.48,.491,.037),(0,.589,y+.238,.219,.044)]:
            metal.box(u+s*(w-t)/2,board+.022,v,t,.006,hh*2,paint)
            metal.box(u,board+.022,v+s*hh,w,.006,t,paint)
        metal.box(.682*s,board,2.946,.473,.093,.064,rubber,.01)
    hoop.box(0,board+.047,y,.207,.061,.244,vermilion,.008)
    hoop.box(0,board+.157,y,.137,.194,.028,vermilion,.005)
    for s in (-1,1):
        hoop.tube([(.065*s,board+.068,y-.086),(.111*s,rim-.201,y)],.012,vermilion)
        for v in (-.075,.081):
            hoop.tube([(.064*s,board+.075,y+v),(.064*s,board+.088,y+v)],.014,bolt,6)
    def polar(a, r, drop):
        return r*cos(a), rim+r*sin(a), y-drop
    hoop.tube([polar(i*tau/48,.232,0) for i in range(49)],.014,vermilion,10)
    # 编绳左右交叉，各层同一结点共位，网口向下收腰后再略向外张。
    rings = [(.223,.024),(.19,.113),(.153,.20),(.119,.277),(.112,.349),(.129,.435)]
    for i in range(12):
        a = i*tau/12
        hoop.tube([polar(a-.051,.232,0),polar(a,.223,.031),polar(a+.051,.232,0)],.005,vermilion,6)
        for s in (-1,1):
            cord.tube([polar(a+s*j*pi/12,r,v) for j,(r,v) in enumerate(rings)],.0047,paint,5)
    for mesh in (metal, pane, cord, hoop):
        mesh.finish(poses)
