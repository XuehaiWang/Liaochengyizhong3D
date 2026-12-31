"""老校区橘白猫。Blender 米制、+Y 向前，父子节点的原点就是关节。"""
from pathlib import Path
import hashlib
import json
import sys

import bpy
from mathutils import Vector

HERE = Path(__file__).resolve().parent
sys.path.insert(0, str(HERE))
from tabby import torso, head, collar, legs, tail
from tabby.mesh import Part

BUILD = HERE / 'build'
DEST = HERE.parent / 'web/assets/cat'
for folder in (BUILD, DEST):
    folder.mkdir(parents=True, exist_ok=True)
bpy.ops.wm.read_factory_settings(use_empty=True)
bpy.context.preferences.filepaths.save_version = 0
scene = bpy.context.scene
scene.name = '西门 · 橘白猫'
scene.unit_settings.system = 'METRIC'
mat = bpy.data.materials.new('Tabby')
mat.use_nodes = True
nodes = mat.node_tree.nodes
fur = nodes.new('ShaderNodeVertexColor')
fur.layer_name = 'Coat'
bsdf = nodes.get('Principled BSDF')
bsdf.inputs['Roughness'].default_value = .78
mat.node_tree.links.new(fur.outputs['Color'], bsdf.inputs['Base Color'])


def build():
    # 按父节点在前的顺序注册，所有网格完成后再绑定对象。
    parts = []

    def joint(name, origin, parent=None):
        node = Part(name, origin, parent)
        parts.append(node)
        return node

    body = torso.build(joint)
    head.build(joint, body)
    collar.build(body)
    legs.build(joint, body)
    tail.build(joint, body)
    for part in parts:
        part.finish(scene, mat)


build()
scene.camera = None
for screen in bpy.data.screens:
    for area in screen.areas:
        if area.type == 'VIEW_3D':
            space = area.spaces.active
            space.shading.type = 'SOLID'
            space.shading.color_type = 'VERTEX'
            space.overlay.show_overlays = False
            space.region_3d.view_location = (0,0,.25)
            space.region_3d.view_distance = 1.24
            space.region_3d.view_rotation = Vector((-.61,-1,-.39)).to_track_quat('-Z','Y')
bpy.ops.wm.save_as_mainfile(filepath=str(BUILD/'cat.blend'),compress=True)
out = DEST/'cat.glb'
bpy.ops.export_scene.gltf(filepath=str(out),export_format='GLB',export_animations=False,
                          export_yup=True,export_vertex_color='ACTIVE',export_texcoords=False)
blob = out.read_bytes()
meta = dict(schema=1,id='cat',name='橘白猫',bytes=len(blob),sha256=hashlib.sha256(blob).hexdigest(),
            legLength=legs.LEG_LENGTH,tailJoints=len(tail.POINTS)-1)
(DEST/'manifest.json').write_bytes((json.dumps(meta,ensure_ascii=False,indent=2)+'\n').encode())
print('cat.glb',len(blob),'bytes')
