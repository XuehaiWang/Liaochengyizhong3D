"""九龙池和双廊的截面工具、顶点色与网格输出。"""
import bpy, bmesh
from math import cos, sin, pi, tau
from mathutils import Vector
from .occlusion import shade


def tint(code, k=1):
    return tuple(min(1, ((v / 255 + .055) / 1.055)**2.4*k) for v in bytes.fromhex(code)) + (1.,)


def arc(n):
    return [i*tau/n for i in range(n)]


def spline(pts, per=4):
    p = [Vector(v) for v in pts]
    steps = []
    for i in range(len(p)-1):
        a,b,c,d = p[max(i-1,0)],p[i],p[i+1],p[min(i+2,len(p)-1)]
        for j in range(per):
            t = j/per
            steps.append((2*b+(c-a)*t+(2*a-5*b+4*c-d)*t*t+(-a+3*b-3*c+d)*t**3)*.5)
    return [*steps,p[-1]]


def sheet(part, fn, a, b, n, w, color):
    # 沿坡面拼合有厚度的弯板
    part.shell([[fn(t,-w,-.094),fn(t,w,-.094),fn(t,w,0),fn(t,-w,0)] for t in
                [a+(b-a)*i/n for i in range(n+1)]],color,False)


class Part:
    def __init__(self, name, collection):
        self.collection = collection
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
            shade(self, mesh, ao)
        colors.data.foreach_set('color',[v for c in self.c for v in c])
        mesh.color_attributes.active_color = colors
        for x,z,h,a in poses:
            ob = bpy.data.objects.new(self.name,mesh)
            self.collection.objects.link(ob)
            ob.location = (x,-z,h)
            ob.rotation_euler.z = -a
