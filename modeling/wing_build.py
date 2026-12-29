"""Build a linked teaching block from the public plan and shared classroom library."""
import hashlib
import json
from pathlib import Path
import sys

import bpy
from mathutils import Vector

HERE = Path(__file__).resolve().parent
sys.path.insert(0, str(HERE))
from geometry import Builder
from wings import shapes, layout
from zhumeng import shell, study


def build(key):
    plan = layout.layout(key)
    dest = HERE.parent / 'web' / 'assets' / key
    dest.mkdir(parents=True, exist_ok=True)
    (HERE / 'build').mkdir(exist_ok=True)
    bpy.ops.wm.read_factory_settings(use_empty=True)
    bpy.context.preferences.filepaths.save_version = 0
    bpy.context.preferences.filepaths.file_preview_type = 'NONE'
    scene = bpy.context.scene
    scene.unit_settings.system = 'METRIC'
    scene.world = bpy.data.worlds.new('Daylight')
    scene.world.color = (.53, .67, .78)
    scene.name = plan['name']+' · 双街老校区'
    prototypes = {}

    def group(name, parent=scene.collection):
        item = bpy.data.collections.new(name)
        parent.children.link(item)
        return item

    def part(name, fn, *args):
        if name not in prototypes:
            b = prototypes[name] = Builder(name)
            fn(b, *args)
        return prototypes[name]

    part('shell', layout.structure, plan).place(group('00 · 屋面与基座'), '00', 0, plan['base'], 0)
    for i in range(plan['levels']):
        tag = str(i+1)+'F'
        level = group(tag)
        public = group(tag+' · 门厅与南廊', level)
        rooms = group(tag+' · 教室', level)
        kit = group(tag+' · 陈设示意', level)
        y = round(plan['base']+i*plan['level'], 4)
        part('upper' if i else 'ground', layout.interior, plan, i).place(public, tag, 0, y, 0)
        for j, zone in enumerate(plan['zones']):
            if i not in zone['floors']:
                continue
            a, z, c, e = zone['rect']
            # 门面与首层、标准层结构分开，四层复用一套网格。碰撞随同一原点平移。
            if zone['kind'] == 'lift':
                part('lift', shapes.lift_front, 0, 0).place(public, tag, (a+c)/2, y, e)
            elif zone['kind'] == 'wc':
                part('wc', shapes.washroom_front, 0, 0, plan['accent']).place(public, tag, (a+c)/2, y, e)
            if zone['kind'] != 'room':
                continue
            scale = [(c-a)/10, plan['level']/shell.LEVEL, (e-z)/8]
            pose = (tag+'.R'+str(j), c, y, e, True, scale)
            part('room', shapes.classroom).place(rooms, *pose)
            part('desks', study.classroom).place(kit, *pose)
            for name, make, anchor in study.wall_equipment(*pose):
                part(name, make).place(kit, *anchor)
            if key == 'yuanmeng' and i and z == 0:
                # 校方圆梦楼近照可见北墙窗下的室外机，数量和尺寸估算。
                part('ac', shell.aircon).place(rooms, *pose)

    model = dest / (key+'.glb')
    bpy.ops.export_scene.gltf(filepath=str(model), export_format='GLB',
        export_materials='NONE', export_vertex_color='ACTIVE',
        export_active_vertex_color_when_no_material=True, export_normals=True,
        export_yup=True, export_cameras=False, export_lights=False, check_existing=False)
    plan.update(schema=1, sha256=hashlib.sha256(model.read_bytes()).hexdigest(),
                parts={k: dict(at=b.placements, blocks=b.blocks) for k, b in prototypes.items()})
    (dest / 'manifest.json').write_text(json.dumps(plan, ensure_ascii=False, separators=(',', ':'))+'\n',
                                        encoding='utf-8')
    w, d = plan['size']
    for screen in bpy.data.screens:
        for area in screen.areas:
            if area.type == 'VIEW_3D':
                view = area.spaces.active
                view.overlay.show_overlays = False
                view.shading.color_type = 'VERTEX'
                view.shading.show_cavity = True
                view.region_3d.view_location = Vector((w/2, -d/2, 7))
                view.region_3d.view_distance = 68
                view.region_3d.view_rotation = Vector((-1, 1.74, -.92)).to_track_quat('-Z', 'Y')
    bpy.ops.wm.save_as_mainfile(filepath=str(HERE / 'build' / (key+'.blend')), compress=True)
    print(f"{key} · {len(prototypes['room'].placements)} rooms · {model.stat().st_size:,} bytes.")


if __name__ == '__main__':
    build(sys.argv[-1])
