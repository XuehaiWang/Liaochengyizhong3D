"""只读本机 LCYZ 的三组网格。仅由 --local 启用，不载入旧场景或运行旧脚本。"""
from pathlib import Path
import json
import os

if __name__ == '__main__':
    import sys
    sys.path.insert(0, str(Path(__file__).resolve().parent))

import bpy
import numpy as np
import kit as k


def install():
    folder = Path(os.environ.get('LCYZ_ART', k.HOME.parents[2]/'LCYZ_old'/'Art'/'Blender'))
    sources = json.loads((folder/'titles'/'sources.json').read_text(encoding='utf8'))
    from plaques import ROWS
    if {e['school'] for e in sources.values()} != {school for row in ROWS for school in row}:
        raise ValueError('高校清单有变，请核对本机牌墙工程')

    # 两组牌匾保留同一版的底板深度、题字笔画与字腔，以及金属分隔线和铆钉。
    read_groups(folder/'WestGate.generated.blend', ('12_Awards','12_Lettering'))
    read_groups(folder/'WestGate.art.blend', ('90_Artist',))
    k.layer('12_Awards')
    return len(sources)


def read_groups(path, names):
    with bpy.data.libraries.load(str(path), link=False) as (source, target):
        if not set(names).issubset(source.collections):
            raise ValueError(f'{path.name} 缺少 {names}')
        target.collections = list(names)
    for coll in target.collections:
        art = coll.name == '90_Artist'
        k.layer('12_School' if art else coll.name)
        seen = set()
        for obj in coll.objects:
            if obj.type != 'MESH':
                continue
            mesh = obj.data
            mat = obj.active_material.name
            seen.add(mat)
            # 读网格局部坐标，外层的校区平移缩放由当前的 place() 统一处理。
            pts = np.empty((len(mesh.vertices),3),np.float32)
            mesh.vertices.foreach_get('co',pts.ravel())
            colors = mesh.color_attributes['Tone']
            tint = np.empty((len(pts),4),np.float32)
            colors.data.foreach_get('color',tint.ravel())
            faces = [tuple(f.vertices) for f in mesh.polygons]
            if art:
                # 旧库金色网格混有梁枋和旧字。只留下徽章圆边，校名由两版共用。
                mask = pts[:,1] < k.W['end']+.1
                mask &= pts[:,1] > .75
                replace = np.cumsum(mask)-1
                faces = [tuple(int(replace[i]) for i in f) for f in faces if all(mask[i] for i in f)]
                pts,tint = pts[mask],tint[mask]
                if mat == 'gold':
                    mat = 'foil'
            if not faces:
                raise ValueError(f'缺少有效的 {obj.name} 几何')
            k.geo(mat,pts.tolist(),faces,tint[:,0].tolist())
        if coll.name == '12_Lettering' and not {'etch','scarlet','sealBlue','foil','ivory','maroon'} <= seen:
            raise ValueError('本机题字不完整')
        if art and not {'gold','seal','white','ink','vermilion'} <= seen:
            raise ValueError('本机校名或校徽不完整')
        bpy.data.collections.remove(coll)
    # 只保留写入当前生成器的几何。旧材质、贴图与文件路径均不随工程保存。
    bpy.data.orphans_purge(do_recursive=True)


if __name__ == '__main__':
    # 在空场景中单独提取。候选文件留在本机，复核后再更新建模源。
    install()
    arrays = {}
    for (layer, material), (xyz, faces, tint, uv) in k.cache.items():
        if layer not in ('12_Awards', '12_Lettering', '12_School') or uv:
            raise ValueError(f'不属于牌匾或校徽的构件 {layer}.{material}')
        key = layer + '.' + material
        arrays[key+'.xyz'] = np.asarray(xyz, dtype='<f4')
        arrays[key+'.tone'] = np.asarray(tint, dtype='<f4')
        arrays[key+'.sizes'] = np.asarray([len(face) for face in faces], dtype='<u2')
        arrays[key+'.indices'] = np.asarray([i for face in faces for i in face], dtype='<u4')
    dest = k.BUILD / 'local' / 'plaques.npz'
    dest.parent.mkdir(exist_ok=True)
    np.savez_compressed(dest, **arrays)
    print(dest, len(arrays)//4, 'meshes')
