"""建筑盒体的顶点、面和倒角。"""
from mathutils import Vector


# Right-handed Y-up box corners. The sign tests in the bevel code keep every
# polygon facing out, including at the eight corner triangles.
CORNERS = [Vector((sx, sy, sz)) for sx in (-1, 1) for sy in (-1, 1) for sz in (-1, 1)]
FACES = [(0, 1, 3, 2), (4, 6, 7, 5), (0, 4, 5, 1),
         (2, 3, 7, 6), (0, 2, 6, 4), (1, 5, 7, 3)]


def chamfer(w, h, d, inset):
    dims = (w/2, h/2, d/2)
    pts = [Vector([s[j] * (dims[j] if j == i else dims[j]-inset) for j in range(3)])
           for s in CORNERS for i in range(3)]
    faces = []
    for k, face in enumerate(FACES):
        faces.append([3*j+k//2 for j in face])
    for k in range(8):
        faces.append([k*3, k*3+1, k*3+2])
        for axis in range(3):
            n = k ^ (4 >> axis)
            if k >= n:
                continue
            i, j = (axis+1) % 3, (axis+2) % 3
            faces.append([3*k+i, 3*n+i, 3*n+j, 3*k+j])
    for face in faces:
        a, b, c = (pts[j] for j in face[:3])
        if (b-a).cross(c-a).dot(a) < 0:
            face.reverse()
    return pts, faces
