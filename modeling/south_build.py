"""圆梦楼南庭。局部坐标为东、南、高，入 Blender 时翻转南轴。
只导出手工放样几何和顶点色。廊、亭、石雕、睡莲共用网格，水面由网页实时反射。
"""
import hashlib
import json
import random
from pathlib import Path
from math import cos, sin, tau, pi, exp, sqrt, atan2

import bpy
import bmesh
from mathutils import Vector, noise
from mathutils.bvhtree import BVHTree

HERE = Path(__file__).resolve().parent
BUILD = HERE / 'build'
DEST = HERE.parent / 'web/assets/south'
for folder in (BUILD, DEST):
    folder.mkdir(exist_ok=True, parents=True)
bpy.ops.wm.read_factory_settings(use_empty=True)
scene = bpy.context.scene
scene.name = '圆梦楼南庭 · 双廊石池'
scene.unit_settings.system = 'METRIC'
bpy.context.preferences.filepaths.save_version = 0
rng = random.Random(1942)
R = rng.uniform
def tint(code, k=1):
    return tuple(min(1, ((v / 255 + .055) / 1.055)**2.4*k) for v in bytes.fromhex(code)) + (1.,)


def arc(n):
    return [i*tau/n for i in range(n)]


def kind(title):
    global collection
    collection = bpy.data.collections.new(title)
    scene.collection.children.link(collection)


def spline(pts, per=4):
    p = [Vector(v) for v in pts]
    steps = []
    for i in range(len(p)-1):
        a,b,c,d = p[max(i-1,0)],p[i],p[i+1],p[min(i+2,len(p)-1)]
        for j in range(per):
            t = j/per
            steps.append((2*b+(c-a)*t+(2*a-5*b+4*c-d)*t*t+(-a+3*b-3*c+d)*t**3)*.5)
    return [*steps,p[-1]]


class Part:
    def __init__(self, name):
        self.name, self.v, self.c, self.faces, self.smooth = name, [], [], [], []

    def face(self, points, smooth=False):
        self.faces.append(points)
        self.smooth.append(smooth)

    def point(self, p, color):
        self.v.append((p[0],-p[1],p[2]))
        self.c.append(color)
        return len(self.c)-1

    def shell(self, rows, c, smooth=True, caps=True):
        last = None
        for row in rows:
            line = [self.point(p,c(*p) if callable(c) else c) for p in row]
            if last is None:
                if caps:
                    self.face(line[::-1])
            else:
                for j in range(len(line)):
                    self.face([last[j-1],last[j],line[j],line[j-1]],smooth)
            last = line
        if caps:
            self.face(last)

    def box(self,x,z,h,w,d,y,c,b=0):
        def ring(o,H):
            X,Z = w/2-o,d/2-o
            f = max(.0001,b-o)
            corners = [(X-f,Z),(-X+f,Z),(-X,Z-f),(-X,-Z+f),(-X+f,-Z),(X-f,-Z),(X,-Z+f),(X,Z-f)]
            return [(x+u,z+v,H) for u,v in (corners if b else [(X,Z),(-X,Z),(-X,-Z),(X,-Z)])]
        hi,lo = h+y/2,h-y/2
        rows = [ring(b*.96,lo),ring(0,lo+b),ring(0,hi-b),ring(b*.96,hi)] if b else [ring(0,lo),ring(0,hi)]
        self.shell(rows,c,False)

    def oval(self,x,z,h,a,b,d,c,n=16,m=10):
        rows = []
        for j in range(m+1):
            t = (j/m-.5)*(pi-.04)
            rows.append([(x+a*cos(t)*cos(u),z+b*cos(t)*sin(u),h+d*sin(t)) for u in arc(n)])
        self.shell(rows,c)

    def turn(self,x,z,profile,c,n=24):
        self.shell([[(x+cos(a)*r,z+sin(a)*r,y) for a in arc(n)] for y,r in profile],c)

    def tube(self,pts,r,c,n=10,rounded=True):
        pts = [Vector(p) for p in pts]
        last,rows = None,[]
        for i,p in enumerate(pts):
            along = (pts[min(i+1,len(pts)-1)]-pts[max(i-1,0)]).normalized()
            if last is None:
                last = Vector((0,1,0)) if abs(along.y)<.94 else Vector((1,0,0))
            across = along.cross(last).normalized()
            last = across.cross(along).normalized()
            rad = r(i/(len(pts)-1)) if callable(r) else r
            rows.append([p+rad*(cos(a)*last+sin(a)*across) for a in arc(n)])
        self.shell(rows,c,rounded)

    def finish(self, poses=((0,0,0,0),), ao=0):
        mesh = bpy.data.meshes.new(self.name)
        mesh.from_pydata(self.v,[],self.faces)
        bm = bmesh.new()
        bm.from_mesh(mesh)
        bmesh.ops.recalc_face_normals(bm,faces=bm.faces[:])
        if self.name=='Limestone':
            # 在真正的断口处分开法线，保留沉积层之间细小的缺角。
            for e in bm.edges:
                e.smooth = e.calc_face_angle(0) < .76
        bm.to_mesh(mesh)
        bm.free()
        mesh.polygons.foreach_set('use_smooth',self.smooth)
        mesh.update()
        colors = mesh.color_attributes.new(name='Shade',type='BYTE_COLOR',domain='POINT')
        if ao:
            # 短距离环境遮蔽。只压暗被周围网格遮住的凹处，向阳面由当前光照决定。
            tree = BVHTree.FromPolygons(self.v,self.faces)
            rays = []
            for i in range(36):
                y = (i+.5)/18-1
                r = sqrt(1-y*y)
                rays.append(Vector((cos(2.4*i)*r,sin(2.4*i)*r,y)))
            for i,v in enumerate(mesh.vertices):
                n = v.normal
                q = v.co + n*.002
                shadow = 0
                for ray in rays:
                    dot = n.dot(ray)
                    if dot < .05:
                        continue
                    dist = tree.ray_cast(q,ray,ao)[3]
                    if dist is not None:
                        shadow += dot*(1-dist/ao)
                self.c[i] = tuple(t*max(.29,1-shadow*.098) for t in self.c[i][:3])+(1.,)
        colors.data.foreach_set('color',[v for c in self.c for v in c])
        mesh.color_attributes.active_color = colors
        for x,z,h,a in poses:
            ob = bpy.data.objects.new(self.name,mesh)
            collection.objects.link(ob)
            ob.location = (x,-z,h)
            ob.rotation_euler.z = -a


kind('01 · 湖石')
rock = Part('Limestone')
def stone(x,z,base,w,d,h,a=0,plate=False,shade=1):
    # 依照池北向南的照片，分别刻出立石、基岩、带断口的薄板与伏石。
    offset,phase,lean = R(0,60),R(0,6),R(-.12,.12)
    rg = [.97,.94,1.,1.,.97,.99,.98,.98] if plate else [.87,.98,.96,1,.932,.92,.95,.83]
    steps = [(.01,.05),(.22,.014),(.52,.015),(.82,.027)]
    steps += list(zip(rg,[.052,.14,.29,.4,.59,.73,.87,.941]))
    steps += [(.87 if plate else .63,.976),(.51,.988),(.3,1),(.12,1),(.01,1)]
    if w+d>1.85:
        steps = [x for u,v in zip(steps,steps[1:]) for x in (u,((u[0]+v[0])*.5,(u[1]+v[1])*.5))]+[steps[-1]]
    def field(u,v,t):
        return noise.noise(Vector((u+offset,v,t)),noise_basis='PERLIN_NEW')
    rows = []
    for rad,y in steps:
        row = []
        for t in arc(54 if w+d>1.65 else 24):
            u,v = cos(t),sin(t)
            k = (abs(u)**3.45+abs(v)**3.45)**(-1/3.45)
            cut = .094*sin(4*t+phase)+.066*cos(7*t+phase)+.043*sin(11*t+phase)
            # 竖裂纹在层间跳移，小片石以水平剥蚀为主。
            seam = abs(sin(6*t+phase+.22*sin(19*t)+.6*y))
            cut -= .139*max(0,1-4*seam)
            cut += (.058 if plate else .063)*field(u*23,v*23,y*(.45 if plate else 8))
            erosion = .26*y if plate else y
            q = rad*k*(1+cut+.12*field(u*3,v*3,erosion*2)+.079*field(u*9,v*9,erosion*6))
            X,Z = .5*w*(u*q+lean*(y-.4)),.5*d*(v*q+.08*sin(phase)*y)
            ripple = .065*field(3*X,3*Z,3*y)+.033*field(10*X,10*Z,7*y)
            H = base+h*(y+.067*X+.085*Z*sin(phase)+ripple)+(.029*cos(t*6+phase)+(.014 if plate else .03)*field(X*12,Z*16,y*13))*rad
            row.append((x+X*cos(a)-Z*sin(a),z+X*sin(a)+Z*cos(a),H))
        rows.append(row)
    def color(u,v,y):
        vein = field(u*2,v*2,y*4)
        s = .86+.16*field(9*u,9*v,7*y)+.13*vein+.1*field(u*4,v*3,y*16)
        c = 'b6947d' if vein<-.347 else 'ece6e0' if plate else 'd8cfc9'
        return tint(c,s*shade*min(1,.54+(y-.27)*1.72))
    rock.shell(rows,color)

# 主峰上下分层，石隙保留透空。北端水面上方有一块平挑石板。
for item in [
    (.23,-3.03,.25,1.18,1.03,.58),(-.27,-2.86,.33,.7,.68,.47),
    (.13,-3.18,.74,1.73,1.18,.31,.24,True),(.44,-3.04,.98,.38,.4,.45),
    (.18,-3.01,.99,.35,.41,.27),(-.64,-2.45,.46,.53,.48,.39),
    (-.61,-1.74,.26,1.2,1.53,1.31,-.11),(-.46,-1.78,1.29,.96,.99,.62,.23),
    (-.91,-1.87,.36,.71,.72,.67),(.79,-1.21,.21,.71,1.09,1.01,.4),
    (.57,-1.27,1.15,1.0,.97,.49,-.2,True),(.37,-.45,.24,1.44,1.12,1.59),
    (-.76,-.58,.23,.84,1.12,1.56,.3),(-1.17,-.33,.27,.53,.71,.78),
    (.11,-.59,1.69,2.16,1.57,.51,.05,False,.93),
    (.05,-.71,2.07,2.45,1.56,.24,.07,True),(.69,-1.04,2.24,.89,1.56,.19,.28,True),
    (-.1,-.63,2.22,1.97,1.16,.25,-.06,True),(.38,-.53,2.40,1.07,.97,1.18,-.17),
    (-.195,-.37,2.38,.47,.66,.64,.26),(.74,-.48,2.55,.63,.69,1.13,-.31),
    (.54,-.44,3.41,.68,.59,.28,.09,True),(-.81,.76,.23,.91,1.26,1.64),
    (-.8,1.23,1.45,.97,1.13,.74),(-.72,1.42,2,1.19,.83,.27,-.1,True),
    (.55,.88,.23,1.16,1.88,.98),(.46,1.08,1.02,1.2,1.16,.87,.49),
    (.75,1.13,1.75,1.46,1.33,.27,.25,True),(.96,1.2,1.92,.56,.75,.48),
    (-.15,2.04,.23,1.6,1.46,.69),(-.21,2.43,.81,1.93,1.62,.31,-.29,True),
    (-.52,2.37,1.01,.84,.94,.66),(.57,2.1,.79,.76,.66,.6),
    (.29,3.12,.22,1,.9,.64),(.37,3.26,.73,1.19,1.23,.24,-.13,True),
    (.78,3.44,.88,.4,.34,.39),(.2,3.36,.9,.54,.51,.23),
]:
    stone(*item)
for i in range(35):
    t = i*2.4
    stone(1.26*cos(t),2.53*sin(t),.23,R(.16,.47),R(.16,.54),R(.2,.48),t)
rock.finish(ao=.88)

kind('02 · 汉白玉天鹅')
bird = Part('Swan')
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
kind('03 · 池壁与睡莲')
wall = Part('Coping')
for s in [-1,1]:
    for layer in range(4):
        for i in range(23):
            z = -8.565+(i+.5)*17.13/23
            wall.box(s*1.83,z,.119+.093*layer,.293,17.13/23-.005,.09,tint('a99a89',R(.79,1.12)))
        for i in range(6):
            wall.box((i-2.5)*.66,s*8.726,.119+.093*layer,.654,.319,.09,tint('ae9f8d',R(.8,1.12)))
    for i in range(19):
        wall.box(s*1.83,(i-9)*.9,.471,.366,.894,.088,tint('d7c6ae',R(.87,1.04)),.009)
    for i in range(4):
        wall.box((i-1.5)*1.006,s*8.727,.471,1,.352,.088,tint('d7c6ae',R(.92,1.05)),.008)
wall.finish()

pads = Part('Lily')
# 单片叶由叶心向外放射，在蒂部留缺口；不同叶片略有翘边。
for j in range(6):
    turn = j*1.5
    cx,cz = (.083*cos(turn),.083*sin(turn)) if j else (0,0)
    r = R(.043,.083) if j else .08
    center = pads.point((cx,cz,.005+j*.002),tint('89953e'))
    for k in range(21):
        a = .16+5.97*k/20
        u = a+turn
        v = r*(1+.032*sin(7*a))
        q = pads.point((cx+cos(u)*v,cz+sin(u)*v,.009+.004*sin(3*a)+j*.002),
                       tint(['617d41','95a759','678c44','729652','5b7737','869047'][j],R(.84,1.13)))
        if k:
            pads.face([center,q,q-1],True)
poses = []
for x,z,w,d,n in [(-.81,-7.14,.53,.6,28),(.75,-7.07,.57,.6,29),(-.87,-5.68,.42,.45,16),
                  (.73,-5.52,.66,.79,43),(-.59,5.36,.7,.63,29),(.56,6.47,.71,.64,29),(.06,7.32,.5,.5,13)]:
    for i in range(n):
        a,r = i*2.4+R(-.37,.37),sqrt(i/n)*R(.73,1.26)
        poses.append((x+w*r*cos(a),z+d*r*sin(a),.369+R(.001,.009)+.037*(1-r)**4,a))
pads.finish(poses)
notice = Part('Plaque')
for x in [-.39,.39]:
    notice.tube([(x,0,.27),(x,0,1.12)],.018,tint('574f42'))
notice.box(0,0,1.22,.92,.043,.49,tint('dfd3ba'),.007)
notice.box(0,-.023,1.22,.879,.008,.45,tint('d69d54'))
notice.finish([(1.177,-2.359,-.044,-.17)])

kind('04 · 园路')
floor = Part('Paving')
floor.box(0,-1,.037,18.8,40.42,.066,tint('cec7bf'))
floor.finish()
edging = Part('Border')
for s in [-1,1]:
    edging.box(2.115*s,0,.072,.21,17.82,.008,tint('5e5c5f'))
    edging.box(4.792*s,-2.31,.073,.204,30.27,.009,tint('646266'))
    for z,w in [(8.99,.2),(12.02,.173)]:
        edging.box(0,z*s,.072,9.62,w,.008,tint('525661'))
    for sign in [-1,1]:
        edging.box(s*3.455,sign*5.94,.073,2.469,.158,.009,tint('84838a'))
    # 双廊外沿压石和低台阶。
    edging.box(s*6.82,-2.55,.157,3.8,30.1,.23,tint('aea9a3'),.016)
    edging.box(s*6.82,-2.55,.278,3.43,30.1,.022,tint('847b71'))
    edging.box(s*5.064,-2.55,.278,.25,30.05,.024,tint('978f83'))
edging.finish()
drain = Part('Grate')
drain.box(0,0,0,.26,.45,.007,tint('323034'))
for i in range(12):
    drain.box(0,-.22+i*.04,.006,.26,.019,.008,tint('88898a'))
for u in [-.123,0,.123]:
    drain.box(u,0,.007,.014,.45,.009,tint('807e7a'))
drain.finish([(s*4.36,z,.077,0) for s in [-1,1] for z in [-7,-3.9,3.9,7]]+[(0,-11.6,.077,0)])

# 石砌树池保留原有通道。照片只用于估计树形和大致比例。
kind('05 · 端景')
pot = Part('Planter')
for s in [-1,1]:
    pot.box(s*1.185,0,.193,.21,4.68,.26,tint('bcb5a8'),.015)
    pot.box(0,2.23*s,.193,2.15,.22,.26,tint('c3bbae'),.015)
pot.box(0,0,.15,2.16,4.24,.143,tint('525634'))
pot.turn(0,1.91,[(.075,1.29),(.324,1.29),(.324,1.09),(.221,1.09),(.075,1.09)],tint('b8b4a8'),44)
pot.turn(0,1.91,[(.16,1.097),(.303,1.097)],tint('494d2d'),44)
pot.finish([(0,14.36*s,0,0 if s==1 else pi) for s in [-1,1]])
pine = Part('Topiary')
pine.tube(spline([(0,0,.12),(.08,0,1.2),(-.08,0,2.06),(.01,0,2.9)]),lambda t:.123-.088*t,tint('504233'))
poses = []
for i in range(11):
    a = 2.38*i
    y = 1.02+.18*i
    r = .88-.067*i
    x,z = r*cos(a),r*sin(a)
    pine.tube([(0,0,y-.45),(.5*x,.5*z,y-.18),(x,z,y)],lambda t:.061-.038*t,tint('564c3b'),8)
    poses.append((x,z,y,.55-.014*i))
poses.extend([(0,0,3.01,.53),(0,-1.44,.63,.58),(0,1.49,.57,.6)])
for x,z,y,r in poses:
    pine.oval(x,z,y,r*.97,r*.91,r*.786,tint('456632'),14,9)
    for i in range(33):
        a = 2.4*i
        t = R(-.7,1)
        u = r*sqrt(1-t*t)*cos(a)
        v = r*sqrt(1-t*t)*sin(a)
        pine.oval(x+.82*u,z+.78*v,y+.6*r*t,r*.214,r*.225,r*R(.14,.23),
                  tint('557136',.93+.39*t+R(-.19,.22)),7,4)
pine.finish([(0,14.36*s,0,0 if s==1 else pi) for s in [-1,1]])

kind('06 · 双廊')
bay = (130.14-101.27)/9
columns = Part('Lacquer')
columns.turn(0,0,[(.35,.127),(.5,.127),(.59,.123),(2.72,.121),(2.89,.127),(3.13,.129)],tint('b52b22'))
columns.turn(0,0,[(2.92,.141),(2.98,.158),(3.09,.158)],tint('84281d'))
columns.finish([(s*6.82+t*1.46,-16.98+j*bay,0,0) for s in [-1,1] for t in [-1,1] for j in range(10)])
foot = Part('Plinth')
foot.turn(0,0,[(.282,.179),(.321,.184),(.34,.174),(.433,.167),(.463,.15),(.47,.137)],tint('928d88'))
foot.finish([(s*6.82+t*1.46,-16.98+j*bay,0,0) for s in [-1,1] for t in [-1,1] for j in range(10)])
frame = Part('Timber')
red, dark, brown = tint('883326'),tint('49251b'),tint('624133')
for s in [-1,1]:
    frame.box(s*1.46,0,3.046,.197,30.41,.268,red,.008)
    frame.box(s*1.46,0,2.869,.16,30.04,.053,dark)
    frame.box(s*1.97,0,3.134,.143,30.08,.168,red)
    frame.box(s*1.975,0,3.207,.16,30.09,.044,dark)
    for i in range(10):
        z = (i-4.5)*bay
        frame.tube([(s*1.46,z,2.52),(s*.92,z,2.99)],.072,red,4,False)
        for k in [-1,1]:
            frame.tube([(s*1.46,z,2.6),(s*1.46,z+k*.52,2.98)],.073,red,4,False)
        if s==1:
            frame.box(0,z,3.013,3.28,.172,.205,red,.009)
            frame.box(0,z,3.4,.15,.15,.62,dark)
            for t in [-1,1]:
                frame.tube([(1.57*t,z,3.12),(0,z,3.73)],.111,red,4,False)
frame.box(0,0,3.685,.193,30.08,.193,dark)
frame.finish([(s*6.82,-2.545,0,0) for s in [-1,1]])
seat = Part('Bench')
for x in [-.169,0,.169]:
    seat.box(x,0,.659,.158,bay-.17,.082,brown,.009)
for y in [.864,1.11]:
    seat.box(.183,0,y,.071,bay-.2,.07,brown,.008)
for k in range(15):
    seat.box(.183,(k-7)*.197,.977,.042,.047,.225,brown)
for z in [-1.16,1.16]:
    seat.box(0,z,.449,.153,.152,.37,dark)
    seat.box(0,z,.58,.424,.156,.076,brown)
    seat.box(.183,z,.894,.08,.08,.511,brown)
seat.finish([(s*6.82+t*1.46,-16.98+(j+.5)*bay,0,0 if t==1 else pi)
             for s in [-1,1] for t in [-1,1] for j in range(9) if j%3!=1])
kind('06B · 屋面')
# 一段坡面由筒瓦、板瓦、错开的瓦接头、椽子及檐头组成。重复铺设整跨。
roof = Part('Tiles')
def height(x):
    return 3.215+.91*(1-x/2.085)**1.25
def sheet(part, fn, a, b, n, w, color):
    # 沿坡面拼合有厚度的弯板
    part.shell([[fn(t,-w,-.094),fn(t,w,-.094),fn(t,w,0),fn(t,-w,0)] for t in
                [a+(b-a)*i/n for i in range(n+1)]],color,False)

def slope(x,z,h):
    return (x,z,height(x)+h)
sheet(roof,slope,0,2.085,10,bay*.5,tint('a95f37'))

for i in range(17):
    z = bay*((i+.5)/17-.5)
    for k in range(7):
        low,hi = k*2.085/7,(k+1)*2.085/7
        path = [(u,z,height(u)+.01) for u in (low,(low+hi)*.5,hi)]
        roof.tube(path,lambda t:.056+.017*t,tint('dc8c55',R(.76,1.09)),10)
    roof.tube([(2.055,z,3.215),(2.103,z,3.215)],.064,tint('bc703e'),12)
    roof.tube([(2.098,z,3.215),(2.113,z,3.215)],.046,tint('8b4928'),12)
    roof.tube([(2.107,z,3.215),(2.116,z,3.215)],.025,tint('d28647'),10)
    if i%2==0:
        roof.tube([(u,z,height(u)-.113) for u in [0,.55,1.1,1.55,2.064]],.055,dark,6)
ridge = Part('Ridge')
for i in range(9):
    ridge.tube([(0,(i-4.5)*bay/9,4.141),(0,(i-3.5)*bay/9,4.141)],lambda t:.095+.013*t,tint('c07b4d',R(.85,1.06)),16)
ridge.finish([(s*6.82,-16.98+(k+.5)*bay,0,0) for s in [-1,1] for k in range(9)])
roof.finish([(s*6.82,-16.98+(k+.5)*bay,0,a) for s in [-1,1] for a in [0,pi] for k in range(9)])

kind('07 · 攒尖亭')
# 顶端由内凹的六段瓦坡收拢，连续脊线向外起翘。
end = 14.15
pavilion = Part('Pavilion')
pavilion.turn(0,0,[(.071,2.59),(.22,2.59),(.25,2.63),(.285,2.63)],tint('b2aba0'),36)
for j,a in enumerate(arc(6)):
    x,z = 1.95*cos(a),1.95*sin(a)
    pavilion.turn(x,z,[(.28,.193),(.47,.163)],tint('92918b'))
    pavilion.turn(x,z,[(.44,.133),(3.38,.128)],tint('ab2920'))
    pavilion.turn(x,z,[(3.05,.142),(3.14,.175),(3.25,.19)],red)
    b = a+pi/3
    X,Z = 1.95*cos(b),1.95*sin(b)
    for h,r in [(3.22,.16),(3.012,.056)]:
        pavilion.tube([(x,z,h),(X,Z,h)],r,red,4,False)
    pavilion.tube([(x,z,3.17),(0,0,5.3)],.114,red,6)
    if j in (0,2,3,5):
        for h,r in [(.672,.179),(1.03,.053)]:
            pavilion.tube([(x,z,h),(X,Z,h)],r,brown,4,False)
        for k in range(1,8):
            u = k/8
            pavilion.tube([(x+(X-x)*u,z+(Z-z)*u,.65),(x+(X-x)*u,z+(Z-z)*u,1.047)],.025,dark,5)
pavilion.finish([(s*6.82,end,0,0) for s in [-1,1]])
cap = Part('Spire')
def pt(t,u,h=0):
    r = 2.93*(1-t)+.057*t
    y = 3.445+2.84*(.17*t+.37*t*t+.46*t**4)+.721*abs(u)**4*(1-t)**3
    return (.866025*r,.5*r*u,y+h)
for j in range(15):
    u = -1+(j+.5)*2/15
    sheet(cap,lambda t,v,h:pt(t,u+v,h),0,1,15,1/15,tint('b36032',R(.78,1.09)))
    for k in range(9):
        cap.tube([pt((k+i*.5)/9,u,.019) for i in range(3)],
                 lambda t:(.055+.011*t)*(1-.88*(k+t)/9),tint('d17c3e',R(.83,1.07)),8)
    cap.tube([pt(0,u,.018),pt(-.014,u,.018)],.068,tint('bd6835'),10)
    cap.tube([pt(0,u-.065,-.122),pt(0,u+.065,-.122)],.075,red,6)
    if j%2==0:
        cap.tube([pt(i/12,u,-.143) for i in range(13)],.051,dark,7)
spine = [pt(i/30,1,.063) for i in range(31)]
cap.tube(spine,.085,tint('a8552d'),10)
cap.tube(spline([pt(.036,1,.059),pt(0,1,.08),pt(-.046,1,.136),pt(-.085,1,.36)]),
         lambda t:.095-.08*t,tint('d18a46'),10)
cap.finish([(s*6.82,end,0,a+pi/6) for s in [-1,1] for a in arc(6)])
bead = Part('Finial')
bead.turn(0,0,[(6.09,.185),(6.23,.229),(6.3,.185),(6.32,.113),(6.401,.17),
               (6.55,.152),(6.63,.08),(6.79,.055),(6.86,.014)],tint('bd7037'))
bead.finish([(s*6.82,end,0,0) for s in [-1,1]])

for screen in bpy.data.screens:
    for area in screen.areas:
        if area.type=='VIEW_3D':
            space = area.spaces.active
            space.shading.color_type = 'VERTEX'
            space.shading.show_cavity = True
            space.overlay.show_overlays = False
            space.region_3d.view_location = Vector((0,0,1.3))
            space.region_3d.view_rotation = Vector((-.15,-1,-.53)).to_track_quat('-Z','Y')
            space.region_3d.view_distance = 23
bpy.ops.wm.save_as_mainfile(filepath=str(BUILD/'south.blend'),compress=True)
out = DEST/'south.glb'
bpy.ops.export_scene.gltf(filepath=str(out),export_format='GLB',export_animations=False,
                          export_yup=True,export_vertex_color='ACTIVE',export_texcoords=False)
blob = out.read_bytes()
meta = dict(schema=1,id='south',name='圆梦楼南庭 · 九龙池',bytes=len(blob),sha256=hashlib.sha256(blob).hexdigest())
(DEST/'manifest.json').write_bytes((json.dumps(meta,ensure_ascii=False,indent=2)+'\n').encode())
print('south.glb',len(blob),'bytes')
