"""操场主席台。使用 node tools/model.mjs stadium 从网页总图读取估算尺度。"""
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
from stadium import wings, stage, stairs, grounds, hoops, gym, drainage

config = SimpleNamespace(**json.loads(sys.argv[sys.argv.index('--') + 1]))
bpy.ops.wm.read_factory_settings(use_empty=True)
bpy.context.preferences.filepaths.save_version = 0
scene = bpy.context.scene
scene.name = '田径场 · 主席台'
scene.unit_settings.system = 'METRIC'
for i, (label, module) in enumerate([
    ('两翼校舍及铁窗', wings), ('舞台和挑檐', stage), ('室外双梯', stairs), ('场地设施', grounds),
    ('六场篮架', hoops), ('体育馆外部', gym), ('精英大道排水', drainage)
], 1):
    collection = bpy.data.collections.new(f'{i:02} · {label}')
    scene.collection.children.link(collection)
    module.build(lambda name: Part(name, collection), config)

for screen in bpy.data.screens:
    for area in screen.areas:
        if area.type == 'VIEW_3D':
            space = area.spaces.active
            space.shading.color_type = 'VERTEX'
            space.shading.show_cavity = True
            space.overlay.show_overlays = False
            space.region_3d.view_location = Vector((0, -3, 3.6))
            space.region_3d.view_rotation = Vector((.13, -1, -.13)).to_track_quat('-Z', 'Y')
            space.region_3d.view_distance = 31

dest = HERE.parent / 'web/assets/stadium'
build = HERE / 'build'
for folder in [dest, build]:
    folder.mkdir(exist_ok=True, parents=True)
bpy.ops.wm.save_as_mainfile(filepath=str(build/'stadium.blend'), compress=True)
out = dest/'stadium.glb'
bpy.ops.export_scene.gltf(filepath=str(out), export_format='GLB', export_animations=False,
                          export_yup=True, export_vertex_color='ACTIVE', export_texcoords=False)
blob = out.read_bytes()
meta = dict(schema=1, id='stadium', name='操场、球场与体育馆外部', bytes=len(blob),
            sha256=hashlib.sha256(blob).hexdigest(), plan=vars(config))
(dest/'manifest.json').write_bytes((json.dumps(meta, ensure_ascii=False, indent=2)+'\n').encode())
print('stadium.glb', len(blob), 'bytes')
