"""Run with node tools/model.mjs. One metre per unit, web east = X, north = -Z."""
from pathlib import Path
import sys

import bpy

HERE = Path(__file__).resolve().parent
sys.path.insert(0, str(HERE))
from geometry import Builder
from meshkit.sections import export_sections
from zhumeng import facilities, shell, layout, workspace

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

rooms = layout.build(group, place)
record = {
    'size': [71, 19.3], 'base': base, 'level': level, 'levels': 4,
    'hall': [shell.NORTH, shell.SOUTH], 'rooms': rooms,
    'stair': {'front': facilities.FRONT, 'turn': facilities.TURN, 'end': facilities.END,
              'flights': facilities.FLIGHTS},
}
if export_sections(DEST, record, prototypes):
    workspace.setup(group)
    bpy.ops.wm.save_as_mainfile(filepath=str(HERE / 'build' / 'zhumeng.blend'), compress=True)
