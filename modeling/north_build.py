"""西门内前庭、地理园、停车棚和连廊。独立导出，不改动西门、教学楼或运动区。"""
from pathlib import Path
import hashlib
import json
import sys
from types import SimpleNamespace

import bpy
from mathutils import Vector

HERE = Path(__file__).resolve().parent
sys.path.insert(0, str(HERE))
from south.mesh import Part
from north import display, flowers, inscription, garden, stones, shelter, bridge

plan = json.loads(sys.argv[sys.argv.index('--')+1])
bpy.ops.wm.read_factory_settings(use_empty=True)
bpy.context.preferences.filepaths.save_version = 0
scene = bpy.context.scene
scene.name = '前庭、地理园、停车棚与跨街连廊'
scene.unit_settings.system = 'METRIC'
for label, module, key in [
    ('01 · 屏体与独柱', display, 'screen'), ('02 · 花盆与花冠', flowers, 'screen'),
    ('03 · 楼顶校名', inscription, 'letters'), ('04 · 地理园', garden, 'grove'),
    ('04b · 置石', stones, 'grove'), ('05 · 车棚与临街设备', shelter, 'shelter'), ('06 · 两层连廊', bridge, 'link')
]:
    collection = bpy.data.collections.new(label)
    scene.collection.children.link(collection)
    module.build(lambda name: Part(name, collection), SimpleNamespace(**plan[key]))

for screen in bpy.data.screens:
    for area in screen.areas:
        if area.type == 'VIEW_3D':
            view = area.spaces.active
            view.shading.color_type = 'VERTEX'
            view.shading.show_cavity = True
            view.overlay.show_overlays = False
            view.region_3d.view_location = Vector((46.7, 0, 5))
            view.region_3d.view_rotation = Vector((1, -.28, -.1)).to_track_quat('-Z', 'Y')
            view.region_3d.view_distance = 16

dest = HERE.parent/'web/assets/north'
build = HERE/'build'
for folder in [dest, build]:
    folder.mkdir(exist_ok=True, parents=True)
bpy.ops.wm.save_as_mainfile(filepath=str(build/'north.blend'), compress=True)
out = dest/'north.glb'
bpy.ops.export_scene.gltf(filepath=str(out), export_format='GLB', export_animations=False,
                          export_yup=True, export_vertex_color='ACTIVE', export_texcoords=False)
blob = out.read_bytes()
meta = dict(schema=1, id='north', name=scene.name, bytes=len(blob),
            sha256=hashlib.sha256(blob).hexdigest(), plan=plan)
(dest/'manifest.json').write_bytes((json.dumps(meta, ensure_ascii=False, indent=2)+'\n').encode())
print('north.glb', len(blob), 'bytes')
