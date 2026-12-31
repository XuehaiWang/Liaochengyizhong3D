"""圆梦楼南庭。局部坐标为东、南、高，入 Blender 时翻转南轴。
只导出手工放样几何和顶点色。廊、亭、石雕、睡莲共用网格，水面由网页实时反射。
"""
import hashlib
import json
import random
from pathlib import Path
import sys
from functools import partial

import bpy
from mathutils import Vector

HERE = Path(__file__).resolve().parent
sys.path.insert(0, str(HERE))
from south import rockery, swan, coping, lilies, paving, planters
from south import arcade, benches, tiles, pavilion, spire
from south.mesh import Part

BUILD = HERE / 'build'
DEST = HERE.parent / 'web/assets/south'
for folder in (BUILD, DEST):
    folder.mkdir(exist_ok=True, parents=True)
bpy.ops.wm.read_factory_settings(use_empty=True)
scene = bpy.context.scene
scene.name = '圆梦楼南庭 · 双廊石池'
scene.unit_settings.system = 'METRIC'
bpy.context.preferences.filepaths.save_version = 0


def kind(title):
    """创建构件工厂，固定使用本组集合。"""
    collection = bpy.data.collections.new(title)
    scene.collection.children.link(collection)
    return partial(Part, collection=collection)


def build():
    # 保持各构件的随机取样顺序，复刻石纹、树形与瓦色。
    R = random.Random(1942).uniform
    rockery.build(kind('01 · 湖石'), R)
    swan.build(kind('02 · 汉白玉天鹅'))

    pool = kind('03 · 池壁与睡莲')
    coping.wall(pool, R)
    lilies.build(pool, R)
    coping.plaque(pool)

    paving.build(kind('04 · 园路'))
    planters.build(kind('05 · 端景'), R)

    corridor = kind('06 · 双廊')
    arcade.build(corridor)
    benches.build(corridor)
    tiles.build(kind('06B · 屋面'), R)

    tower = kind('07 · 攒尖亭')
    end = 14.15
    pavilion.build(tower, end)
    spire.build(tower, end, R)


build()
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
