"""楼顶九个独立红字。保留 Blender 转出的定稿三角面，重建不要求本机安装中文字体。"""
from pathlib import Path
import os

import bpy
import numpy as np
from south.mesh import tint


def lettering(text):
    cache=Path(__file__).with_name('school.npz')
    if cache.exists() and not os.getenv('NORTH_SIGN_FONT'):
        with np.load(cache, allow_pickle=False) as data:
            if str(data['text'])!=text:
                raise ValueError('校名变化，需用 NORTH_SIGN_FONT 指定中文字体重新转面')
            return data['verts'],data['faces']
    path=os.getenv('NORTH_SIGN_FONT',r'C:\Windows\Fonts\Noto Sans SC Bold (TrueType).otf')
    font=bpy.data.fonts.load(path)
    verts,faces=[],[]
    for j,char in enumerate(text):
        curve=bpy.data.curves.new('校名','FONT')
        curve.body=char
        curve.font=font
        curve.resolution_u=4
        curve.extrude=.043
        curve.align_x='CENTER'
        obj=bpy.data.objects.new('轮廓',curve)
        bpy.context.scene.collection.objects.link(obj)
        bpy.context.view_layer.update()
        mesh=obj.to_mesh()
        mesh.calc_loop_triangles()
        start=len(verts)
        verts.extend([(j,*v.co) for v in mesh.vertices])
        faces.extend([[start+i for i in t.vertices] for t in mesh.loop_triangles])
        obj.to_mesh_clear()
        bpy.data.objects.remove(obj,do_unlink=True)
    verts=np.array(verts,dtype=np.float32)
    faces=np.array(faces,dtype=np.int32)
    np.savez_compressed(cache,text=text,verts=verts,faces=faces)
    return verts,faces


def build(part, s):
    frame=part('RoofRack')
    sign=part('SchoolName')
    verts,faces=lettering(s.text)
    scale=1.83/float(np.ptp(verts[:,2]))
    spacing=2.54
    mid=(len(s.text)-1)/2
    for j,u,v,d in verts:
        sign.point((s.x-d*1.84,s.z+(j-mid)*spacing+u*scale,s.floor+1.045+v*scale),
                   tint('ef2928' if d>0 else 'bb221f'))
    for tri in faces:
        sign.face(tri.tolist())
    sign.finish()
    steel=tint('565954')
    for j in range(len(s.text)):
        z=s.z+(j-mid)*spacing
        # 一字没有上下笔画，两道长横撑会把它读成三。
        horizontal=s.text[j]=='一'
        for b in [-.43,.43]:
            height=1.86 if horizontal else 2.414
            frame.box(s.x+.124,z+b,s.floor+height/2,.064,.037,height,steel)
            frame.tube([(s.x+.13,z+b,s.floor+height-.16),(s.x+1.44,z+b,s.floor+.09)],.036,steel,6)
            frame.box(s.x+.81,z+b,s.floor+.055,1.53,.134,.11,steel)
        for h in ([1.74] if horizontal else [1.15,2.08]):
            frame.box(s.x+.09,z,s.floor+h,.039,1.36,.03,steel)
    frame.finish()
