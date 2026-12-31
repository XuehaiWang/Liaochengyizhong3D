"""写入有骨架、反向绑定矩阵和顶点色的自包含 glTF 2.0。"""
import json
import struct
import hashlib
import numpy as np
from rig import JOINTS, skin


def export(folder, v, normal, color, faces, fibres):
    payload = bytearray()
    views, accessors = [], []
    def add(data, kind, component, normalize=False, bounds=False):
        data = np.ascontiguousarray(data,{5120:'i1',5121:'u1',5123:'<u2',5125:'<u4',5126:'<f4'}[component])
        view = len(views)
        views.append(dict(buffer=0, byteOffset=len(payload), byteLength=data.nbytes))
        if component==5120 and kind=='VEC3':
            # glTF 要求每个顶点 4 字节对齐，法线尾部填零。
            data=np.pad(data,((0,0),(0,1)))
            views[-1].update(byteLength=data.nbytes,byteStride=4,target=34962)
        payload.extend(data.tobytes())
        payload.extend(bytes(-len(payload)%4))
        a = dict(bufferView=view,componentType=component,count=len(data),type=kind)
        if normalize:
            a['normalized'] = True
        if bounds:
            a.update(min=data.min(0).tolist(), max=data.max(0).tolist())
        accessors.append(a)
        return len(accessors)-1

    # 将镜像的四视图基准转向网页 -Z。正交变换保持绕序。
    ids, weights = skin(v,faces)
    rgb = np.clip(np.rint(color*4095),0,4095)/4095
    rgba = np.column_stack([np.rint(rgb*65535),np.full(len(v),65535)])
    attrs = dict(POSITION=add(v,'VEC3',5126,bounds=True),
                 NORMAL=add(np.rint(normal*127),'VEC3',5120,True),
                 COLOR_0=add(rgba,'VEC4',5123,True),
                 JOINTS_0=add(ids,'VEC4',5121),
                 WEIGHTS_0=add(weights,'VEC4',5121,True))
    indices = add(faces.ravel(),'SCALAR',5123 if len(v)<65535 else 5125)
    nodes = []
    matrices = []
    for i,(name,parent,xyz) in enumerate(JOINTS):
        delta = np.array(xyz)
        matrix = np.eye(4)
        matrix[3,:3] = -delta
        matrices.append(matrix)
        if parent>=0:
            nodes[parent].setdefault('children',[]).append(i)
            delta -= JOINTS[parent][2]
        nodes.append(dict(name=name,translation=delta.tolist()))
    nodes.append(dict(mesh=0,skin=0,name='Walker'))
    skins = [dict(joints=list(range(len(JOINTS))),skeleton=0,
                  inverseBindMatrices=add(matrices,'MAT4',5126))]
    primitive = dict(attributes=attrs,indices=indices,material=0)
    gltf = dict(asset={'version':'2.0'},scene=0,scenes=[dict(nodes=[0,len(JOINTS)])],nodes=nodes,
                meshes=[dict(primitives=[primitive])],skins=skins,
                materials=[dict(doubleSided=True,pbrMetallicRoughness=dict(metallicFactor=0,roughnessFactor=.81))],
                buffers=[dict(byteLength=len(payload))],accessors=accessors,bufferViews=views)
    gltf['extensionsUsed']=['KHR_mesh_quantization']
    gltf['extensionsRequired']=['KHR_mesh_quantization']
    doc = json.dumps(gltf,separators=(',',':')).encode()
    doc += b' '*(-len(doc)%4)
    data = (struct.pack('<4sIII4s',b'glTF',2,28+len(doc)+len(payload),len(doc),b'JSON')+doc+
            struct.pack('<I4s',len(payload),b'BIN\0')+payload)
    manifest = dict(id='person',name='校园漫游人物',schema=1,bytes=len(data),vertices=len(v),
                    triangles=len(faces),hairGuides=fibres,sha256=hashlib.sha256(data).hexdigest())
    folder.mkdir(parents=True,exist_ok=True)
    (folder/'person.glb').write_bytes(data)
    (folder/'manifest.json').write_text(json.dumps(manifest,ensure_ascii=False,indent=2)+'\n',encoding='utf8')
    print(manifest)
