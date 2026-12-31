"""汉白玉天鹅及底座。"""
from math import cos, sin, pi, atan2
from .mesh import tint, arc, spline


def build(part):
    bird = part('Swan')
    marble = tint('f4f2ed')
    # 素石雕刻，颈部沿曲线渐细，喙与额头成一线。翅膀从胸口向上兜起。
    # 从腹底到喙尖一次放样，颈根和前胸共用连续的石面。
    body = [(-.057,.097,.129,.076),(-.057,.129,.243,.111),(-.043,.187,.302,.159),
            (-.028,.251,.299,.171),(-.017,.298,.285,.166),(.01,.346,.242,.134),
            (.12,.394,.122,.079),(.17,.425,.059,.055),(.144,.462,.049,.048),
            (.117,.527,.043,.044),(.131,.602,.043,.043),(.172,.648,.045,.045),
            (.226,.666,.047,.046),(.263,.661,.054,.057),(.299,.649,.059,.061),
            (.337,.627,.049,.052),(.352,.609,.032,.035),(.374,.586,.023,.03),
            (.404,.563,.013,.017),(.41,.56,.005,.009)]
    # 上半段截面转向颈线法线，避免弯颈内侧折回。
    rows = []
    path = spline(body,4)
    for i,(x,y,r,b) in enumerate(path):
        a = max(0,min(1,(i-28)/8))
        tx,ty,_,_ = path[min(i+1,len(path)-1)]-path[max(i-1,0)]
        angle = a*atan2(-tx,ty)
        rows.append([(x+cos(angle)*r*cos(t),b*sin(t),y+sin(angle)*r*cos(t)) for t in arc(28)])
    bird.shell(rows,marble)
    for s in [-1,1]:
        bird.oval(.315,s*.054,.645,.009,.006,.008,tint('aeaaa3'),10,6)
        rows = []
        for j in range(34):
            u = (j+.05)/33.1
            shape = sin(pi*u)**.55
            section = []
            for t in arc(68):
                # 同一石料上刻出来的浅弧槽，和上扬的翼尖渐次收拢。
                groove = max(0,cos(15.5*sin(t)+3*u))**2*max(0,cos(t))
                relief = (.049*cos(t)-.019*groove)*shape
                section.append((.211-.592*u,s*(.044+.103*shape+.026*u+relief),
                                .211+.312*u**2+.138*shape*sin(t)))
            rows.append(section)
        bird.shell(rows,marble)
    for y,w,h,c in [(.018,.69,.036,'c9c5bd'),(.046,.647,.023,'c4bfb8'),(.068,.608,.021,'ebe7e1'),(.094,.558,.03,'e6e0d9')]:
        bird.box(0,0,y,w,w*.92,h,tint(c),.006)
    bird.finish([(s*1.824,z,.515,pi if s>0 else 0) for s in [-1,1] for z in (-6.86,-5.16,-3.46,3.46,5.16,6.86)],ao=.19)
