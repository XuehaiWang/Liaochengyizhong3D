"""Blender 4.5 后台读取本机第四版。原文件、发丝与高分辨率贴图均不改写。"""
from pathlib import Path
import sys

import bpy
import numpy as np

here = Path(__file__).resolve().parent
sys.path.insert(0,str(here))
from rig import split_arm, smooth
from glb import export
from garment import shirt, tailor, fabric_normals


def read(seq, key, width, dtype='f4'):
    a = np.empty(len(seq)*width,dtype=dtype)
    seq.foreach_get(key,a)
    return a.reshape(-1,width)


def unit(a):
    return a/np.maximum(np.linalg.norm(a,axis=-1,keepdims=True),1e-9)


def web(a):
    return np.column_stack((-a[:,0],a[:,2],a[:,1]))


def cluster(m):
    # 同一单元内的点取均值，法线取母版的平均方向，避免小三角折痕。
    v = web(read(m.vertices,'co',3))
    n = web(read(m.vertices,'normal',3))
    layer = m.color_attributes['快速预览']
    assert layer.domain=='POINT'
    c = read(layer.data,'color',4)[:,:3]
    x,y,z = v.T
    arm = (split_arm(v)>0)&(y>.67)&(y<1.14)
    face = (y>1.46)&(z<-.036)
    region = np.select([face,y>1.425,arm&(y<.88),y<.139,arm,y>.85],[1,2,3,4,5,6],default=0)
    cell = np.array([.014,.00215,.0046,.0058,.008,.009,.011],'f4')[region]
    ix,iy,iz = np.floor(v/cell[:,None]).astype('i4').T
    key = (region.astype('i8')<<30)+(iy<<19)+(ix<<9)+iz
    cloth = shirt(v)
    # 仅焊合母版 UV 接缝处的重合点。用微米单位给三轴各留 20 位。
    u,h,w = np.rint(v[cloth]*1e6).astype('i8').T
    key[cloth] = (h << 40) + (u << 20) + w
    _,inv = np.unique(key,return_inverse=True)
    inv=inv.ravel()
    den = np.bincount(inv)
    def avg(a):
        return np.stack([np.bincount(inv,u)/den for u in a.T],axis=1)
    p,normal,color = avg(v),unit(avg(n)),avg(c)
    assert len(m.loops)==len(m.polygons)*3
    faces=inv[read(m.loops,'vertex_index',1,'i4').reshape(-1,3)]
    a,b,d=faces.T
    faces=faces[(a!=b)&(b!=d)&(a!=d)]
    _,order=np.unique(np.sort(faces,axis=1),axis=0,return_index=True)
    faces=faces[np.sort(order)]
    p,normal,color,faces=tailor(p,normal,color,faces,read)
    # 袖下和裤缝在重建时可能焊接，去掉跨臂接触区的膜。
    tags=(split_arm(p)>0)&(p[:,1]>.66)
    cross=(np.ptp(tags[faces].astype('i1'),axis=1)>0)&(p[faces,1].max(1)<1.065)
    faces=faces[~cross]
    # 删除退化小岛上未引用的点，并按首次使用排列以便连续读取。
    used,idx,rev=np.unique(faces.ravel(),return_index=True,return_inverse=True)
    perm=idx.argsort()
    used=used[perm]
    faces=perm.argsort()[rev].reshape(-1,3)
    p,normal,color=p[used],normal[used],color[used]
    p[:,1]-=p[:,1].min()
    normal=unit(fabric_normals(p,unit(normal),faces))
    return p,normal,color,faces


def comb(p,normal,color,faces,meshes):
    # 以头心为原点，测原发丝的方向包络，覆盖头皮、补回发量和分缝。
    center=np.array([.001,1.604,.006])
    def angles(d):
        a=unit(d)
        return np.int32(np.around(90+np.degrees(np.arcsin(a[...,1])))), np.int32(np.around(np.degrees(np.arctan2(a[...,0],-a[...,2]))))%360
    rng=np.random.default_rng(1942)
    radius=np.zeros((181,360))
    strokes=[]
    for o in meshes:
        count=o.get('根数',0)
        if not count or '短须' in o.name:
            continue
        v=web(read(o.data.vertices,'co',3)).reshape(count,-1,3,3).mean(2)
        brow='眉毛' in o.name or '睫' in o.name
        if not brow:
            np.maximum.at(radius,angles(v-center),np.linalg.norm(v-center,axis=2))
        grey='灰' in o.name or '银' in o.name
        length=5 if brow else 6
        ratio=.185 if brow else (.013 if '额顶' in o.name or '分缝' in o.name else .005)
        pick=rng.choice(len(v),max(1,round(count*ratio)),replace=False)
        lines=v[pick][:,np.linspace(0,v.shape[1]-1,length).astype(int)]
        strokes.append((lines,brow,grey))
    for _ in range(3):
        slices=np.stack([np.roll(radius,(i,j),(0,1)) for i in [-1,0,1] for j in [-1,0,1]])
        smooth_r=slices.sum(0)/np.maximum((slices>0).sum(0),1)
        radius=np.where(radius>0,.5*(radius+smooth_r),smooth_r)
    idx=np.where(p[:,1]>1.493)[0]
    d=p[idx]-center
    dr=np.linalg.norm(d,axis=1)
    cap=radius[angles(d)]
    offset=np.minimum(np.maximum(cap-dr-.0012,0),.014)
    hair=smooth(.12,.028,color[idx,0])*smooth(.082,.105,cap)*smooth(.028,.011,cap-dr)
    p[idx]+=unit(d)*(offset*hair)[:,None]
    normal[idx]=unit(normal[idx]+unit(d)*hair[:,None]*.68)
    color[idx]=color[idx]*(1-.4*hair[:,None])+np.array([.009,.008,.007])*hair[:,None]
    parts=[(p,normal,color,faces)]
    start=len(p)
    total=0
    for lines,brow,grey in strokes:
        m,k,_=lines.shape
        total+=m
        d=lines-center
        dr=np.linalg.norm(d,axis=2)
        dirs=unit(d)
        if not brow:
            r=radius[angles(d)]
            lines=lines+dirs*np.clip(r-dr-.0003,-.0002,.005)[...,None]
        width=(.00038 if brow else .00062)*np.linspace(1,.07,k)[None,:,None]
        edge=unit(np.cross(dirs,np.gradient(lines,axis=1)))*width
        verts=np.stack([lines+edge,lines-edge],axis=2).reshape(-1,3)
        norm=np.repeat(dirs.reshape(-1,3),2,axis=0)
        col=np.array([.11,.102,.092] if grey else [.016,.012,.01])
        if brow:col=np.array([.027,.019,.016])
        colors=np.broadcast_to(col,verts.shape)
        j=np.arange(m*k*2).reshape(m,k,2)[:,:-1,0].ravel()
        tris=np.vstack([np.stack([j,j+1,j+2],1),np.stack([j+1,j+3,j+2],1)])
        parts.append((verts,norm,colors,tris+start))
        start+=len(verts)
    return (*[np.concatenate(q) for q in zip(*parts)],total)


meshes=[o for o in bpy.context.scene.objects if o.type=='MESH']
body=max(meshes,key=lambda o:len(o.data.vertices))
p,n,c,f,fibres=comb(*cluster(body.data),meshes)
assert np.all(np.isfinite(p)) and 1.7<p[:,1].max()<1.76
# 0.1 mm 坐标网格。法线统一量化后单位化，在远景保留原有皱褶。
p=np.rint(p*10000)/10000
n=unit(np.rint(n*256))
n[np.linalg.norm(n,axis=1)<.1]=(0,1,0)
export(here.parents[1]/'web/assets/person',p,n,c,f,fibres)
