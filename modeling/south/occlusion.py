"""九龙池石材的短距离环境遮蔽。"""
from math import cos, sin, sqrt
from mathutils import Vector
from mathutils.bvhtree import BVHTree


def shade(part, mesh, ao):
    # 短距离环境遮蔽。只压暗被周围网格遮住的凹处，向阳面由当前光照决定。
    tree = BVHTree.FromPolygons(part.v,part.faces)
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
        part.c[i] = tuple(t*max(.29,1-shadow*.098) for t in part.c[i][:3])+(1.,)
