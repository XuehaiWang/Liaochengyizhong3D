"""导出完成后放入 Blender 的办公室样件、工作灯和默认视角。"""
from math import radians
import bpy
from mathutils import Vector
from geometry import Builder
from . import study


def setup(group):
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
