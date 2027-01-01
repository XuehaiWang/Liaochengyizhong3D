"""教学楼按原型归属导出。构件放置、碰撞与本网格同版本。"""
import hashlib
import json
import os
from pathlib import Path
from tempfile import TemporaryDirectory

import bpy

SECTIONS = {
    'structure': 'shell porch entrySide windowWall southEntry end upperSide',
    'corridor': 'entryHall stairs0 stairs1 stairs3 lobby upperHall ground upper',
    'classroom': 'room closed',
    'furniture': 'desks',
    'equipment': 'drinking ac clock speaker wash men basin women wc lift',
}


def encode(data):
    return (json.dumps(data, ensure_ascii=False, separators=(',', ':')) + '\n').encode()


def export_sections(dest, plan, prototypes):
    owners = {}
    for section, names in SECTIONS.items():
        for name in names.split():
            if name in owners:
                raise ValueError('重复分组 ' + name)
            owners[name] = section
    if missing := prototypes.keys() - owners.keys():
        raise ValueError(f'构件未分组 {missing}')
    sections = {key: [] for key in SECTIONS}
    for obj in bpy.context.scene.objects:
        if obj.type == 'MESH':
            sections[owners[obj.data.name.split('.')[0]]].append(obj)

    index = dict(plan, id=dest.name, schema=2, modules=list(sections))
    only = os.getenv('CAMPUS_SECTION')
    if only:
        if only not in sections or json.loads((dest / 'manifest.json').read_bytes()) != json.loads(encode(index)):
            raise ValueError('分组或楼层布局变化，请重建整栋楼')
        sections = {only: sections[only]}

    selected = list(bpy.context.selected_objects)
    with TemporaryDirectory() as tmp:
        for key, objects in sections.items():
            if not objects:
                raise ValueError('空分组 ' + key)
            bpy.ops.object.select_all(action='DESELECT')
            for obj in objects:
                obj.select_set(True)
            folder = Path(tmp) / key
            folder.mkdir()
            model = folder / (key + '.glb')
            bpy.ops.export_scene.gltf(filepath=str(model), export_format='GLB', use_selection=True,
                export_materials='NONE', export_vertex_color='ACTIVE',
                export_active_vertex_color_when_no_material=True, export_normals=True,
                export_yup=True, export_cameras=False, export_lights=False, check_existing=False)
            parts = {k: dict(at=b.placements, blocks=b.blocks)
                     for k, b in prototypes.items() if owners[k] == key}
            body = model.read_bytes()
            meta = dict(schema=1, id=dest.name + '/' + key, bytes=len(body),
                        sha256=hashlib.sha256(body).hexdigest(), parts=parts)
            (folder / 'manifest.json').write_bytes(encode(meta))
        if not only:
            (Path(tmp) / 'manifest.json').write_bytes(encode(index))
        for item in Path(tmp).rglob('*'):
            if item.is_file():
                target = dest / item.relative_to(tmp)
                target.parent.mkdir(exist_ok=True)
                if not target.exists() or target.read_bytes() != item.read_bytes():
                    target.write_bytes(item.read_bytes())
    bpy.ops.object.select_all(action='DESELECT')
    for obj in selected:
        obj.select_set(True)
    return not only
