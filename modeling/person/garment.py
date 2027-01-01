"""让袖口、翻领、门襟按曲面折叠边，避免按体素焊死相邻的两层布。"""
import bpy
import numpy as np


def shirt(p):
    return (p[:,1] > .90) & (p[:,1] < 1.447)


def fabric_normals(p, normal, faces):
    # 肩袖和前胸连续面上的法线做一次局部平均。跨过翻领、门襟锐边时权重降到零。
    cloth = faces[shirt(p)[faces].all(axis=1)]
    i, j = cloth.ravel(), np.roll(cloth, -1, axis=1).ravel()
    weight = np.clip(2 * (normal[i] * normal[j]).sum(1) - 1, 0, 1) ** 2
    scale = np.bincount(i, weight, minlength=len(p))
    total = np.stack([np.bincount(i, weight*a[j], minlength=len(p)) for a in normal.T], axis=1)
    return normal + total / np.maximum(scale, 1)[:,None]


def tailor(p, normal, color, faces, read):
    # 只在临时网格上减面。零权重区域锁定，脸、手、鞋沿用各自的采样。
    mesh = bpy.data.meshes.new('衣料采样')
    obj = bpy.data.objects.new(mesh.name, mesh)
    bpy.context.collection.objects.link(obj)
    try:
        mesh.vertices.add(len(p))
        mesh.vertices.foreach_set('co', np.ascontiguousarray(p, 'f4').ravel())
        mesh.loops.add(faces.size)
        mesh.loops.foreach_set('vertex_index', np.ascontiguousarray(faces, 'i4').ravel())
        mesh.polygons.add(len(faces))
        mesh.polygons.foreach_set('loop_start', np.arange(0, faces.size, 3, dtype='i4'))
        for name, data in [('shading', normal), ('rgb', color)]:
            layer = mesh.attributes.new(name, 'FLOAT_VECTOR', 'POINT')
            layer.data.foreach_set('vector', np.ascontiguousarray(data, 'f4').ravel())
        source = mesh.attributes.new('source', 'INT', 'POINT')
        source.data.foreach_set('value', np.arange(len(p), dtype='i4'))
        mesh.update(calc_edges=True)
        group = obj.vertex_groups.new(name='衬衫')
        selected = shirt(p)
        group.add(np.flatnonzero(selected).tolist(), 1., 'REPLACE')
        mod = obj.modifiers.new(name='保留褶边', type='DECIMATE')
        mod.vertex_group = group.name
        mod.use_collapse_triangulate = True
        # 骨架、面部和发束也占顶点，尽量让整个人物仍能使用 16 位索引。
        target = np.count_nonzero(~selected[faces].any(axis=1)) + 23600
        mod.ratio = min(1., target / len(faces))
        out = obj.evaluated_get(bpy.context.evaluated_depsgraph_get()).data
        v = read(out.vertices, 'co', 3)
        n = read(out.attributes['shading'].data, 'vector', 3)
        c = read(out.attributes['rgb'].data, 'vector', 3)
        f = read(out.loops, 'vertex_index', 1, 'i4').reshape(-1, 3)
        # 保留锁定部分原本的双精度结果，避免量化到 0.1 毫米时造成二次舍入。
        idx = read(out.attributes['source'].data, 'value', 1, 'i4').ravel()
        locked = ~selected[idx] & (p[idx].astype('f4') == v).all(axis=1)
        coords, shading, rgb = v.astype('f8'), n.astype('f8'), c.astype('f8')
        coords[locked], shading[locked], rgb[locked] = p[idx[locked]], normal[idx[locked]], color[idx[locked]]
        return coords, shading, rgb, f
    finally:
        bpy.data.objects.remove(obj, do_unlink=True)
        bpy.data.meshes.remove(mesh)
