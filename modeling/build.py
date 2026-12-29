"""Run with node tools/model.mjs. One metre per unit, web east = X, north = -Z."""
import hashlib
import json
from math import radians
from pathlib import Path
import sys

import bpy
from mathutils import Vector

HERE = Path(__file__).resolve().parent
sys.path.insert(0, str(HERE))
from geometry import Builder
from zhumeng import facilities, shell, study

DEST = HERE.parent / 'web' / 'assets' / 'zhumeng'
DEST.mkdir(parents=True, exist_ok=True)
(HERE / 'build').mkdir(exist_ok=True)
bpy.ops.wm.read_factory_settings(use_empty=True)
bpy.context.preferences.filepaths.save_version = 0
bpy.context.preferences.filepaths.file_preview_type = 'NONE'
scene = bpy.context.scene
scene.unit_settings.system = 'METRIC'
scene.world = bpy.data.worlds.new('Daylight')
scene.world.color = (.53, .67, .78)
scene.name = '筑梦楼 · 双街老校区'
prototypes = {}
rooms = []
stair_bays = (0, 3)
base, level = shell.BASE, shell.LEVEL


def group(name, parent=scene.collection):
    result = bpy.data.collections.new(name)
    parent.children.link(result)
    return result


def place(name, fn, args, coll, label, x, y, z, north=False):
    if name not in prototypes:
        b = prototypes[name] = Builder(name)
        fn(b, *args)
    prototypes[name].place(coll, label, x, y, z, north)


def steps(b, index):
    shell.partitions(b)
    if index == 0:
        b.box('ground', 5, -.1, 4, 10, .2, 8, '#e2ded3')
    if index == 3:
        b.box('ceiling', 5, 3.55, 4, 10, .08, 8, shell.CHALK)
    shell.strip_light(b, 5, .83)
    facilities.staircase(b, top=index == 3, bottom=index == 0)


skin = group('00 · 屋面与入口')
place('shell', shell.roof_and_base, (), skin, 'roof', 0, base, 0)
place('porch', shell.east_porch, (), skin, 'east', 0, base, 0)
# Six bays between two narrower end sections. The 2025 chart gives relative
# order only. Unlabelled slots stay unfurnished. No permanent exam numbers.
for i in range(4):
    tag = 'L' + str(i+1)
    floor = group(f'0{i+1} · {i+1}F')
    facade = group(tag + ' · 外立面', floor)
    core = group(tag + ' · 双面走廊与楼梯', floor)
    partitions = group(tag + ' · 教室及端跨', floor)
    fitout = group(tag + ' · 陈设推定', floor)
    height = round(base+level*i, 4)
    prefix = 'entry' if i == 0 else 'upper'
    place(prefix+'Hall', shell.corridor, (i == 0,), core, tag, 0, height, 0)
    place(prefix+'Side', shell.side_detail, (i == 0,), facade, tag, 0, height, 0)
    for north in (True, False):
        z = shell.NORTH if north else shell.SOUTH
        row = tag + ('.N' if north else '.S')
        for j in range(6):
            x = 5.5+10*j+(10 if north else 0)
            pose = (row+str(j+1), x, height, z, north)
            if not north and i == 0 and j in (2, 3):
                if j == 2:
                    place('lobby', shell.lobby, (), core, *pose)
                    place('southEntry', shell.outer, (False, True), facade, row, 30.5, height, z)
                    rooms.append([i, 25.5, 45.5, 'S', 'lobby'])
                continue
            place('windowWall', shell.outer, (), facade, *pose)
            if i and not (north and j in stair_bays):
                place('ac', shell.aircon, (), facade, *pose)
            if north and j in stair_bays:
                kind = 'stairs'
                index = i if i in (0, 3) else 1
                place('stairs'+str(index), steps, (index,), core, *pose)
            else:
                place('room', shell.room_frame, (), partitions, *pose)
                if i == 1 and not north and j in (4, 5):
                    kind = 'computerExam'
                elif i >= 2 and (not north or j in (1, 2)):
                    kind = 'classroom'
                    place('desks', study.classroom, (), fitout, *pose)
                    for name, build, anchor in study.wall_equipment(*pose):
                        place(name, build, (), fitout, *anchor)
                else:
                    kind = 'unknown'
            rooms.append([i, 5.5+10*j, 15.5+10*j, row[-1], kind])
        for west in (True, False):
            x = .5 if west else 65.5
            pose = (row+('.W' if west else '.E'), x+(5 if north else 0), height, z, north)
            wet = north and i >= 2
            name = 'wash' if wet else ('closed' if north else 'end')
            place(name, shell.endcap, (north, wet), partitions, *pose)
            kind = 'unknown'
            if wet:
                male = west == (i == 2)
                kind = 'men' if male else 'women'
                place(kind, facilities.compact_restroom, (male,), fitout, *pose)
                label, x0, y0, z0, reverse = pose
                for j, offset in enumerate(facilities.BASIN_CENTERS):
                    place('basin', facilities.basin_set, (), fitout, label+f'.{j+1}',
                          x0, y0, z0+(-offset if reverse else offset), reverse)
            rooms.append([i, x, x+5, row[-1], kind])

# The classroom kit and staircases are linked meshes. Export the building
# without the optional, unlocated office. Geometry is shared by glTF nodes.
model = DEST / 'zhumeng.glb'
bpy.ops.export_scene.gltf(filepath=str(model), export_format='GLB',
    export_materials='NONE', export_vertex_color='ACTIVE',
    export_active_vertex_color_when_no_material=True, export_normals=True,
    export_yup=True, export_cameras=False, export_lights=False,
    check_existing=False)
record = {
    'schema': 1, 'sha256': hashlib.sha256(model.read_bytes()).hexdigest(),
    'size': [71, 19.3], 'base': base, 'level': level, 'levels': 4,
    'hall': [shell.NORTH, shell.SOUTH], 'rooms': rooms,
    'stair': {'front': facilities.FRONT, 'turn': facilities.TURN, 'end': facilities.END,
              'flights': facilities.FLIGHTS},
    'parts': {k: {'at': b.placements, 'blocks': b.blocks} for k, b in prototypes.items()}
}
(DEST / 'manifest.json').write_text(json.dumps(record, separators=(',', ':'))+'\n', encoding='utf-8')

kit = group('90 · 办公室样件 · 未定位不导出')
sample = Builder('office')
study.office(sample)
sample.place(kit, 'kit', -18, 0, 0)
kit.hide_viewport = kit.hide_render = True
lighting = group('91 · 工作灯光')
sun = bpy.data.lights.new('Sun', 'SUN')
sun.energy, sun.angle = 2.7, radians(12)
light = bpy.data.objects.new('Sun', sun)
lighting.objects.link(light)
light.location = (25, -20, 22)
light.rotation_euler = (radians(24), radians(-32), radians(10))
for screen in bpy.data.screens:
    for area in screen.areas:
        if area.type == 'VIEW_3D':
            viewport = area.spaces.active
            viewport.overlay.show_overlays = False
            viewport.shading.color_type = 'VERTEX'
            viewport.shading.show_cavity = True
            view = viewport.region_3d
            view.view_location = Vector((35.5, -9.65, 7))
            view.view_distance = 66
            view.view_rotation = Vector((-1, 1.74, -.92)).to_track_quat('-Z', 'Y')
bpy.ops.wm.save_as_mainfile(filepath=str(HERE / 'build' / 'zhumeng.blend'), compress=True)
print(f'Built {len(prototypes)} prototype groups, {model.stat().st_size:,} bytes.')

