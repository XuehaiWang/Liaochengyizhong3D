"""将烘焙的动作时间轴导入 Blender，生成独立的本地工程，保留可编辑骨骼和握拳形态键。"""
import json
import sys
import bpy
from mathutils import Vector
from pathlib import Path

dest=Path(__file__).resolve().parents[2]/'output/characters'/('person-jump' if '--jump' in sys.argv else 'person-motion')
timeline=json.loads((dest/'timeline.json').read_text(encoding='utf8'))
bpy.ops.wm.read_factory_settings(use_empty=True)
scene=bpy.context.scene
scene.render.fps=timeline['fps']
scene.frame_start=1
scene.frame_end=timeline['length']
bpy.ops.import_scene.gltf(filepath=str(dest/'Walker.glb'),bone_heuristic='BLENDER',import_pack_images=False)
arm=next(o for o in scene.objects if o.type=='ARMATURE')
body=max((o for o in scene.objects if o.type=='MESH'),key=lambda o:len(o.data.vertices))
assert len(arm.data.bones)==16 and len(body.data.vertices)>50000
assert body.data.shape_keys and body.data.color_attributes.active_color
print(len(bpy.data.actions),'actions')
for ref in (arm,body.data.shape_keys):
    a=ref.animation_data
    print(ref.name,a.action.name if a.action else None,[t.name for t in a.nla_tracks])
    assert a.action is not None
    print('range',a.action.frame_range[:])
    assert a.action.frame_range[1]-a.action.frame_range[0]>=timeline['length']-2
    for track in a.nla_tracks:
        track.mute=True
for action in bpy.data.actions:
    action.use_fake_user=True
scene.frame_start=0
scene.frame_end=timeline['length']-1
for marker in timeline['markers']:
    scene.timeline_markers.new(marker['name'],frame=marker['start']-1)
scene.frame_set(0)
bpy.ops.object.select_all(action='DESELECT')
bpy.context.view_layer.objects.active=body
# 开文件后直接播放。相机只跟随垂直位移，跳高或离台不会飞出画面。
cam=bpy.data.objects.new('动作取景',bpy.data.cameras.new('动作取景'))
scene.collection.objects.link(cam)
scene.camera=cam
scene.render.resolution_x=1280
scene.render.resolution_y=960
cam.data.type='ORTHO'
cam.data.ortho_scale=2.87
cam.location=(-1.72,4.3,1.28)
cam.rotation_euler=(-cam.location+Vector((0,0,.035))).to_track_quat('-Z','Y').to_euler()
follow=cam.constraints.new('COPY_LOCATION')
follow.target=arm
follow.subtarget='pelvis'
follow.use_offset=True
follow.use_x=follow.use_y=False
arm.hide_set(True)
arm.show_in_front=False
arm.data.display_type='STICK'
for screen in bpy.data.screens:
    for area in screen.areas:
        if area.type!='VIEW_3D':
            continue
        space=area.spaces.active
        space.shading.type='SOLID'
        space.shading.color_type='VERTEX'
        space.shading.light='STUDIO'
        space.shading.show_specular_highlight=False
        space.overlay.show_floor=False
        space.overlay.show_cursor=False
        space.overlay.show_axis_x=False
        space.overlay.show_axis_y=False
        v=space.region_3d
        v.view_perspective='CAMERA'
        v.view_camera_zoom=6
        v.view_location=(0,0,.95)
        v.view_rotation=Vector((.48,-1,-.09)).to_track_quat('-Z','Y')
        v.view_distance=3.4
        space.clip_start=.003
# 在动态模型上检查表面，不能只检查关键帧数量。
sample={}
for marker in timeline['markers']:
    scene.frame_set(marker['start']+10)
    obj=body.evaluated_get(bpy.context.evaluated_depsgraph_get())
    bounds=[obj.matrix_world@Vector(v) for v in obj.bound_box]
    lo=min(v.z for v in bounds)
    hi=max(v.z for v in bounds)
    sample[marker['name']]=[round(lo,3),round(hi,3)]
print('sample',sample)
assert sample['二段跳'][1]>sample['待机'][1]+.5
assert sample['离台下落'][0]<-.1
start=next(m['start']-1 for m in timeline['markers'] if m['name']=='起跳落地') if '--jump' in sys.argv else 0
scene.frame_set(start)
scene.render.engine='BLENDER_WORKBENCH'
scene.display.shading.color_type='VERTEX'
scene.display.shading.light='STUDIO'
scene.display.shading.show_specular_highlight=False
scene.display.shading.background_type='WORLD'
scene.world=bpy.data.worlds.new('预览环境')
scene.world.color=(.10,.13,.15)
bpy.ops.wm.save_as_mainfile(filepath=str(dest/'Walker.blend'),compress=True)
