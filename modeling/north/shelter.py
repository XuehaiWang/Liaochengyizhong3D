"""02:02 沿红楼的外机、出线盒、挂线和车棚檐口。各模块复用相同的安装点。"""
from math import sin, cos, pi
from south.mesh import tint, arc, spline


def condensers(part,s):
    case=part('Condenser')
    dark,steel,paint,brass=map(tint,['364244','66665a','c8c5ae','977353'])
    # 风扇网片前凸，右侧为检修盖。用同一套网格装到窗间墙。
    case.box(0,-.172,0,.72,.025,.624,paint,.007)
    case.tube([(-.068,-.183,0),(-.068,-.199,0)],.259,dark,28)
    for r in [.088,.17,.238,.265]:
        case.tube([(-.068+r*cos(a),-.209,r*sin(a)) for a in [*arc(32),0]],.0055,paint,4)
    for a in arc(10):
        case.tube([(-.068,-.212,0),(-.068+.252*cos(a),-.212,.252*sin(a))],.005,paint,4)
    case.tube([(-.068,-.199,0),(-.068,-.217,0)],.049,steel,16)
    case.box(.235,-.186,0,.006,.007,.58,steel)
    for i in range(4):
        case.box(.289,-.188,-.234+i*.03,.081,.008,.013,dark)
    case.box(.289,-.186,.21,.087,.01,.068,steel)
    for x in [-.27,.27]:
        case.box(x,.164,-.494,.071,.045,.401,steel)
        case.tube([(x,-.099,-.363),(x,-.099,-.316)],.019,brass,6)
        case.tube([(x,.12,-.644),(x,.163,-.644)],.021,brass,6)
    # 包扎管与小口径排水软管在支架后折回。
    case.tube(spline([(.36,.061,-.074),(.449,.058,-.116),(.471,.026,-.338),
                      (.401,.046,-.553),(.281,.184,-.659)]),.029,paint,7)
    for y in [-.243,-.117]:
        case.tube([(.368,.046,y),(.419,.046,y)],.022,brass,8)
    case.finish([(104.31+j*2.688,s.wall-.338,2.197+i*3.55,0) for i in range(3) for j in range(15)])


def harness(part):
    wire,black,rust,metal=map(tint,['252729','363532','804627','63635b'])
    joint=part('Junction')
    joint.box(0,0,0,.34,.223,.547,metal,.017)
    joint.box(0,-.122,0,.308,.035,.514,black,.007)
    joint.box(0,-.148,0,.29,.026,.489,metal)
    for x in [-.119,.119]:
        for y in [-.21,.21]:
            joint.tube([(x,-.167,y),(x,-.144,y)],.014,rust,6)
    for i in range(3):
        joint.tube([(i*.089-.089,0,-.27),(i*.089-.089,0,-.331)],.027,black)
        joint.tube(spline([(i*.089-.089,0,-.322),(i*.105-.106,-.04,-.41),
                           (-.24+i*.063,-.13,-.52),(-.409,-.13,-.078)]),.013,wire,6)
    joint.finish([(98.58,52.89,4.13,0),(101.44,52.89,4.14,0),
                  (118.16,56.689,4.15,0),(131.46,56.689,4.14,0)])
    drop=part('CableBundle')
    for j in range(3):
        z=52.857-.042*j
        path=[(98.4,z,4.12),(97.99,z,4.158),(97.82,z-.15,4.37),(97.23,z-.39,4.07)]
        for i in range(36):
            a=-i*pi/10
            path.append((96.96+.34*cos(a),z-.42-i*.005,3.94+.43*sin(a)))
        path.extend([(96.64,52.16,4.18),(94,51.87,4.01),(92.65,49.72,3.74-j*.107),
                     (91.21,46.44,3.81-j*.14),(89.42,44.18,4.03-j*.062)])
        drop.tube(spline(path,3),.019,wire,6)
    for x in [93.52,95.18,96.9,97.72]:
        drop.tube([(x,53.34,4.633),(x,52.42,4.5),(x,52.42,4.02)],.026,metal,6)
    for x in [104.18,117.7,131,142.61]:
        drop.tube([(x,56.108,3.82),(x+.28,56.11,3.49),(x+.369,56.44,3.51),
                   (x+.175,56.77,3.81),(x+.175,56.81,4.65)],.018,wire,6)
    drop.finish()


def rafters(part,s):
    clips=part('ShelterClips')
    rust,metal,flange=map(tint,['81563e','62665d','8d9186'])
    for x in [-.065,.065]:
        for z in [-.065,.065]:
            clips.turn(x,z,[(.145,.017),(.176,.017)],rust,6)
    clips.box(0,0,.29,.106,.106,.264,metal,.005)
    for side in [-1,1]:
        clips.box(0,side*.055,.415,.119,.014,.033,rust)
        clips.box(0,side*.058,2.08,.188,.015,.147,metal)
        for x in [-.061,.061]:
            clips.tube([(x,side*.067,2.085),(x,side*.078,2.085)],.016,flange,6)
    clips.finish([(s.x+s.len*(i/s.bays-.5),s.z+t,0,0)
                  for i in range(s.bays+1) for t in [s.span/2-.65,-s.span/2+.48]])
    eave=part('EaveSteel')
    # 檐口包边和分段搭接，靠后的低侧做接水槽。
    r=s.span/2
    eave.box(0,r+.05,3.127,s.len+.27,.035,.147,metal)
    eave.box(0,r+.067,3.194,s.len+.3,.056,.026,flange)
    eave.box(0,-r-.062,2.626,s.len,.221,.041,metal)
    eave.box(0,-r-.173,2.69,s.len,.024,.156,flange)
    eave.box(0,-r+.025,2.679,s.len,.024,.134,flange)
    for i in range(s.bays+1):
        x=s.len*(i/s.bays-.5)
        eave.box(x,r+.078,3.126,.061,.022,.148,flange)
        eave.tube([(x,r+.088,3.135),(x,r+.111,3.135)],.018,rust,6)
        eave.tube([(x,-r+.114,2.762),(x,-r+.109,2.58),(x,-r-.196,2.58),
                   (x,-r-.196,2.747)],.017,metal,6)
        if i%4==0:
            eave.tube([(x,-r-.088,2.62),(x,-r-.088,.286),(x,-r-.28,.127)],.058,metal,10)
    eave.finish([(s.x,s.z,0,0)])


def build(part,s):
    rafters(part,s)
    condensers(part,s)
    harness(part)
