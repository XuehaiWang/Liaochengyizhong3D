"""建筑共用顶点色转换和材质缓存。"""
from functools import lru_cache
import bpy


@lru_cache(None)
def linear(hexcode):
    def channel(c):
        v = int(c, 16) / 255.0
        return v / 12.92 if v <= .04045 else ((v + .055) / 1.055) ** 2.4
    return tuple(channel(hexcode[i:i+2]) for i in (1, 3, 5)) + (1.0,)


@lru_cache(None)
def surface(key):
    mat = bpy.data.materials.new(key)
    mat.use_nodes = True
    nodes = mat.node_tree.nodes
    attr = nodes.new('ShaderNodeVertexColor')
    attr.layer_name = 'Color'
    attr.location = (-430, 180)
    shader = nodes.get('Principled BSDF')
    mat.node_tree.links.new(attr.outputs['Color'], shader.inputs['Base Color'])
    shader.inputs['Roughness'].default_value = .23 if key in ('glass', 'tile', 'metal') else .69
    if key == 'glass':
        shader.inputs['Alpha'].default_value = .22
        mat.diffuse_color = (.48, .72, .83, .22)
    elif key == 'light':
        shader.inputs['Emission Color'].default_value = (1, .97, .90, 1)
        shader.inputs['Emission Strength'].default_value = 1.25
    return mat
