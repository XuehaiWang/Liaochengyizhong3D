"""网格放样、顶点色和关节坐标。"""
import bpy
from math import cos, sin, pi, tau
from mathutils import Vector


class Part:
    def __init__(self, name, origin, parent=None):
        self.origin = Vector(origin)
        self.verts, self.faces, self.colors = [], [], []
        self.name, self.parent = name, parent

    def rings(self, rings, paint):
        """截面逆时针排列。极点只保存一次，缝合相邻环。"""
        last = []
        for ring in rings:
            this = []
            for p in ring:
                this.append(len(self.verts))
                self.verts.append(p - self.origin)
                self.colors.append(paint(*p) if callable(paint) else paint)
            if last:
                n = max(len(last), len(this))
                for j in range(n):
                    a, b = last[j % len(last)], last[(j+1) % len(last)]
                    c, d = this[(j+1) % len(this)], this[j % len(this)]
                    self.faces.append(tuple(dict.fromkeys((a,b,c,d))))
            last = this

    def oval(self, center, scale, paint, sides=16, rows=10, axis=(0,0,1), shape=None):
        origin = Vector(center)
        q = Vector((0,0,1)).rotation_difference(Vector(axis).normalized())
        def ring(i):
            phi = pi * (i/rows-.5)
            for j in range(1 if i in (0,rows) else sides):
                u = tau*j/sides
                point = Vector((scale[0]*cos(phi)*cos(u),scale[1]*cos(phi)*sin(u),scale[2]*sin(phi)))
                yield origin + q @ (shape(point) if shape else point)
        self.rings((ring(i) for i in range(rows+1)), paint)

    def spindle(self, a, b, radius, paint, sides=12):
        a, b = Vector(a), Vector(b)
        self.oval((a+b)*.5, (radius,radius,(a-b).length*.5),paint,sides,8,b-a)

    def finish(self, scene, mat):
        mesh = bpy.data.meshes.new(self.name)
        mesh.from_pydata(self.verts, [], self.faces)
        mesh.update()
        mesh.shade_smooth()
        color = mesh.color_attributes.new(name='Coat', type='BYTE_COLOR', domain='POINT')
        for value, tone in zip(color.data, self.colors):
            value.color_srgb = (*tone,1.)
        mesh.color_attributes.active_color = color
        mesh.materials.append(mat)
        self.obj = bpy.data.objects.new(self.name, mesh)
        scene.collection.objects.link(self.obj)
        if self.parent:
            self.obj.parent = self.parent.obj
            self.obj.location = self.origin - self.parent.origin
        else:
            self.obj.location = self.origin
