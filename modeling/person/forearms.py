"""在本机母版上只读取前臂颜色，生成独立的近景手臂。重建命令和来源见 README。"""
import hashlib
import json
import struct
import subprocess
import sys
from pathlib import Path

import bpy
import numpy as np
from mathutils import Vector
from mathutils.bvhtree import BVHTree

ROOT = Path(__file__).resolve().parents[2]
SOURCE = Path(sys.argv[sys.argv.index('--') + 1])


def source(name, digest):
    data = (SOURCE / name).read_bytes()
    if hashlib.sha256(data).hexdigest() != digest:
        raise ValueError(f'请检查 MakeHuman 输入版本 {name}')
    return data.decode('utf8')


def hand():
    # 只取 MakeHuman CC0 右前臂和手，毫米制，腕心为原点，+Y 指向中指，+Z 指向手背。
    obj = source('base.obj', '8e761e6624b8f54536409135d1636da63b32486a90d4897f84e121d144f6fb4c')
    skin = source('default_weights.mhw', '0f3641d651ae3d00ad6b4ccee43142edb109d3bd909d27d9e4139ef1beed8625')
    verts, faces, groups, texels, loops = [], [], {}, [], []
    for line in obj.splitlines():
        if line.startswith('v '):
            verts.append([float(n) for n in line.split()[1:]])
        elif line.startswith('vt '):
            texels.append([float(n) for n in line.split()[1:3]])
        elif line.startswith('g '):
            group = line[2:]
        elif line.startswith('f '):
            face = [int(n.split('/')[0])-1 for n in line.split()[1:]]
            if group == 'body':
                faces.append(face)
                loops.append([int(n.split('/')[1])-1 for n in line.split()[1:]])
            elif group.startswith('joint-r-'):
                groups.setdefault(group[8:], set()).update(face)

    def unit(a):
        return a / np.linalg.norm(a)

    p = np.array(verts) * 100
    j = {name: p[list(ids)].mean(0) for name, ids in groups.items()}
    forward = unit(j['finger-3-1'] - j['hand'])
    dorsal = unit(np.cross(j['finger-5-1'] - j['finger-2-1'], forward))
    axes = np.column_stack([np.cross(forward, dorsal), forward, dorsal])
    points = (p - j['hand']) @ axes
    joints = np.array([[(j[f'finger-{k}-{i}']-j['hand']) @ axes
                        for i in range(1, 5)] for k in range(1, 6)])
    weights = np.zeros((len(p), 17))
    for name, data in json.loads(skin)['weights'].items():
        if not name.endswith('.R'):
            continue
        if name.startswith('finger'):
            finger, section = map(int, name[6:-2].split('-'))
            bone = 2 + (finger-1)*3 + section-1
        elif name.startswith(('wrist', 'metacarpal')):
            bone = 1
        elif name.startswith(('lowerarm', 'upperarm02')):
            bone = 0
        else:
            continue
        for i, value in data:
            weights[i, bone] += value
    f = np.array(faces)
    mask = (weights.sum(1) > 0) & (points[:, 1] > -166)
    selected = mask[f].all(1)
    quads = f[selected]
    uv = np.array(texels)[np.array(loops)[selected]]*2048
    uv -= np.where(uv[:, :, 0:1] < 600, [0, 1128], [720, 0])
    ids, remap = np.unique(quads.ravel(), return_inverse=True)
    points, weights = points[ids], weights[ids]
    # 消除原始站姿的腕屈角，校准前臂横径。保留尺骨茎突与腕掌过渡。
    x, y, z = points.T
    x -= np.interp(y, [-245, -206, -152, -70, -10, 12], [-37, -20, -11, -4, 0, 0])
    z -= np.interp(y, [-245, -190, -130, -80, -25, 10], [-64, -50, -36, -24, -12, 0])
    x *= np.interp(y, [-180, -55, -12, 34], [1.21, 1.19, 1.12, 1])
    z *= np.interp(y, [-180, -55, -12, 34], [1.23, 1.15, 1.08, 1])
    # 分配旋前到整段前臂，避免把转动全挤在腕部一条边上。
    t = np.clip((y+174)/188, 0, 1)
    weights[:, 1] += weights[:, 0]*t*t*(3-2*t)
    weights[:, 0] *= 1-t*t*(3-2*t)
    weights /= weights.sum(1, keepdims=True)
    return (*elbow(points, remap.reshape(-1, 4), weights, uv), joints)


def elbow(points, faces, weights, uv):
    # 沿规则的末环过渡到肘部与上臂。最末端落在相机后方，出拳也不露截面。
    edges = {}
    for face in faces:
        for i, j in zip(face, np.roll(face, -1)):
            if (j, i) in edges:
                del edges[j, i]
            else:
                edges[i, j] = True
    assert len(edges) == 20
    ids = np.unique(list(edges))
    ring = points[ids].copy()
    ring[:, 0] += 1
    ring[:, 2] += 6
    ring[:, 1] = 0
    ring /= np.linalg.norm(ring, axis=1)[:, None]
    current = dict(zip(ids, ids))
    weights = np.pad(weights, ((0, 0), (0, 1)))
    for depth, width, blend in [(179, 45, 0), (207, 42, .04), (224, 40, .23), (239, 39, .5),
                                 (255, 41, .8), (285, 45, 1), (352, 50, 1), (465, 54, 1)]:
        added = dict(zip(ids, range(len(points), len(points)+len(ids))))
        points = np.vstack([points, ring*width - [0, depth, 0]])
        w = np.zeros((len(ids), 18))
        w[:, 0], w[:, 17] = 1-blend, blend
        weights = np.vstack([weights, w])
        faces = np.vstack([faces, [[current[j], current[i], added[i], added[j]] for i, j in edges]])
        # 延长的近肘小段用平滑底色，皮纹由材质补充。
        uv = np.vstack([uv, np.full((len(ids), 4, 2), [424, 640])])
        current = added
    return points, faces, weights, uv


def detail_map():
    # 只将手臂两个 UV 岛处的相对明度用于皮纹。底色另取自母版，保留原角色肤色。
    path = SOURCE/'middleage_lightskinned_male_diffuse2.png'
    if hashlib.sha256(path.read_bytes()).hexdigest() != 'e897c4cc1b6ad5d10a7d2b2be92402feda4e772e6582dfaf0a1e8fc4621d8097':
        raise ValueError('请检查 CC0 皮肤材质版本')
    image = bpy.data.images.load(str(path.resolve()))
    pixels = np.empty(2048*2048*4, 'f4')
    image.pixels.foreach_get(pixels)
    rgb = pixels.reshape(2048, 2048, 4)[:, :, :3]
    intensity = rgb @ np.array([.26, .55, .19], dtype='f4')
    texels = np.zeros((672, 432), 'f4')
    texels[:416] = (intensity[0:416, 720:1152]-.644)*3.6
    texels[416:, :320] = (intensity[1544:1800, :320]-.683)*4.8
    return np.rint(128+texels*225).clip(0, 255).astype('u1')


def smooth(data):
    points, faces, weights, uv, joints = data
    mesh = bpy.data.meshes.new('Arm')
    mesh.from_pydata(points.tolist(), [], faces.tolist())
    uvs = mesh.uv_layers.new(name="Skin")
    uvs.data.foreach_set("uv", uv.ravel().astype("f4"))
    obj = bpy.data.objects.new('Arm', mesh)
    bpy.context.collection.objects.link(obj)
    for i, column in enumerate(weights.T):
        group = obj.vertex_groups.new(name=str(i))
        for index in np.flatnonzero(column):
            group.add([int(index)], float(column[index]), 'REPLACE')
    sub = obj.modifiers.new('Surface', 'SUBSURF')
    sub.levels = 1
    obj = obj.evaluated_get(bpy.context.evaluated_depsgraph_get())
    m = obj.data
    m.calc_loop_triangles()
    p = np.array([v.co[:] for v in m.vertices])
    normals = np.array([v.normal[:] for v in m.vertices])
    loops = np.array([t.loops[:] for t in m.loop_triangles])
    coords = np.array([l.uv[:] for l in m.uv_layers.active.data])
    indices = np.array([l.vertex_index for l in m.loops])
    combined, table = np.unique(np.column_stack([indices, coords.round(2)]), axis=0, return_inverse=True)
    tri = table.ravel()[loops]
    w = np.zeros((len(p), 18))
    for vertex in m.vertices:
        for g in vertex.groups:
            w[vertex.index, g.group] = g.weight
    ids = combined[:, 0].astype(int)
    return p[ids], normals[ids], tri, w[ids], joints, combined[:, 1:]


def skin_palette():
    # 母版的手指处于并拢状态。按前臂长轴分层稳健采样，不把指缝黑影复制到活动关节。
    mesh = max((o.data for o in bpy.context.scene.objects if o.type == 'MESH'),
               key=lambda m: len(m.vertices))
    def read(seq, key, width):
        a = np.empty(len(seq)*width, dtype='f4')
        seq.foreach_get(key, a)
        return a.reshape(-1, width)
    v = read(mesh.vertices, 'co', 3)
    rgb = read(mesh.color_attributes['快速预览'].data, 'color', 4)[:, :3]
    mask = (v[:, 0] < -.217) & (v[:, 2] > .69) & (v[:, 2] < 1.10)
    h = (.875 - v[mask, 2])*1000
    rgb = rgb[mask]
    if len(h) < 2000:
        raise ValueError('场景与人物母版不匹配')
    levels = np.arange(-200, 181, 8)
    return levels, np.stack([np.median(rgb[abs(h-y)<14], axis=0) for y in levels])


def surface_normals(p, tri):
    a, b, c = p[tri].transpose(1, 0, 2)
    face = np.cross(b-a, c-a)
    normals = np.zeros_like(p)
    for column in tri.T:
        np.add.at(normals, column, face)
    # UV 岛边界复制了顶点，先合并其法向再拆开，腕部不会出现一圈硬边。
    unique, ids = np.unique(p.round(3), axis=0, return_inverse=True)
    combined = np.zeros_like(unique)
    np.add.at(combined, ids.ravel(), normals)
    normals = combined[ids.ravel()]
    return normals/np.maximum(1e-8, np.linalg.norm(normals, axis=1, keepdims=True))


def occlusion(p, tri):
    tree = BVHTree.FromPolygons(p.tolist(), tri.tolist(), all_triangles=True)
    normals = surface_normals(p, tri)
    dirs = [Vector((np.sqrt(1-u*u)*np.cos(i*2.39996), np.sqrt(1-u*u)*np.sin(i*2.39996), u))
            for i, u in enumerate(np.linspace(-.995, .995, 128))]
    ao = np.ones(len(p))
    for i, (pt, normal) in enumerate(zip(p, normals)):
        if pt[1] < -5:
            continue
        n = Vector(normal)
        start = Vector(pt) + n*.28
        for direction in dirs:
            angle = n.dot(direction)
            if angle > 0:
                dist = tree.ray_cast(start, direction, 45)[3]
                if dist is not None:
                    ao[i] -= .034*angle*(1-dist/45)
    return ao.clip(.18, 1)


def sculpt_grip(p, w, joints):
    # 在绑定姿态里同时重塑拇指和两节指骨，保留指甲与指腹的对应关系。
    # 拇指掌骨仍连到腕部，指根到指尖改成 27.5 + 20 毫米。
    _, root, hinge, tip = joints[0].copy()
    first, last = hinge - root, tip - hinge
    a, b = np.linalg.norm(first), np.linalg.norm(last)
    first /= a
    last /= b
    thumb = np.clip(w[:, 2:5].sum(1)*1.45, 0, 1)
    t = np.clip((p-root) @ first / a, 0, 1)
    u = np.clip((p-hinge) @ last / b, 0, 1)
    p += np.outer(thumb*t, first*(27.5-a)) + np.outer(thumb*u, last*(20-b))
    joints[0, 2] = root + first*27.5
    joints[0, 3] = joints[0, 2] + last*20

    # 近节加长、末节收短，让指甲随指腹折回掌心。骨架和表面沿同一节段重分配长度。
    lengths = ((35, 23, 16), (38, 25, 17), (35, 23, 16), (28, 16, 13))
    for finger, targets in enumerate(lengths, 1):
        path = joints[finger].copy()
        sections = np.diff(path, axis=0)
        size = np.linalg.norm(sections, axis=1)
        delta = sections * (np.array(targets)/size-1)[:, None]
        local = np.zeros_like(p)
        for i, section in enumerate(sections):
            fraction = np.clip((p-path[i]) @ section / size[i]**2, 0, 1)
            local += fraction[:, None]*delta[i]
        start = 2+3*finger
        influence = np.clip(w[:, start:start+3].sum(1)*1.4, 0, 1)
        p += local*influence[:, None]
        joints[finger, 1:] += delta.cumsum(0)

    # 四指扣紧时，近节和末节的指腹相向挤压，收住拳心，不露出贯穿的细缝。
    for finger in range(1, 5):
        start = 2+3*finger
        for section, depth in ((0, 4.5), (2, 3.45)):
            origin, end = joints[finger, section:section+2]
            axis = (end-origin)/np.linalg.norm(end-origin)
            outward = np.cross([1, 0, 0], axis)
            distance = p-origin
            h = distance @ axis
            d = -(distance @ outward)
            center = 15 if section == 0 else 6
            belly = np.exp(-((h-center)/11)**2)
            if finger < 3:
                depth += 2.7
            pad_weight = np.clip(w[:, start+section]*1.3, 0, 1)*np.clip((d-1)/5, 0, 1)
            p -= (depth*belly*pad_weight**2)[:, None]*outward

    # 让大鱼际的隆起连续过渡到虎口，拇指在握拳时贴在掌侧。
    x, y, z = p.T
    pad = np.exp(-((y-39)/22)**2-((x+31)/14)**2-((z+17)/18)**2)
    p[:, 0] -= pad*2.7
    p[:, 2] -= pad*1.7
    # 握拳时鱼际下缘隆起，虎口软组织挤向食指根。只推外侧，留出指尖接触面。
    cushion = np.exp(-((x+38)/14)**2-((y-44)/17)**2-((z+31)/9)**2)
    p[:, 2] -= cushion*8.6
    p[:, 1] += cushion*1.7
    web_pad = np.exp(-((x+34)/8)**2-((y-65)/12)**2-((z+12)/11)**2)
    p[:, 2] -= web_pad*9.2
    p[:, 0] -= web_pad*2.1
    # 握紧时食指根外侧的掌垫向虎口聚拢。
    fold = np.exp(-((x+32)/7)**2-((y-78)/10)**2-((z+12)/8)**2)
    p += fold[:, None]*[-.7, 2.2, -7.8]
    # 掌垫为收起的食指让位，指腹贴合处压扁。手指纹理仍按原拓扑随动。
    palm = np.exp(-((x+19)/10)**2-((y-51)/11)**2-((z+24)/12)**2)
    p[:, 2] += palm*3.0
    p[:, 2] -= np.exp(-(x/10)**2-((y-60)/13)**2-((z+13)/9)**2)*2.25
    pressure = np.exp(-((x+47)/6)**2-((y-78)/7)**2-((z+39)/8)**2)
    p += pressure[:, None]*[-1.25, -.35, .62]
    pad_tip = np.exp(-((x+50)/4)**2-((y-81)/4)**2-((z+28)/5)**2)
    p += pad_tip[:, None]*[-.32, -.28, -.58]
    # 拇指内面压在食指中节上，外面保持圆润，根部同掌侧连成圆弧。
    inner = np.exp(-((x+41)/6)**2-((y-68)/7)**2-((z+28)/8)**2)
    p += inner[:, None]*[-2.4, -.65, .4]
    heel = np.exp(-((x+44)/11)**2-((y-47)/13)**2-((z+18)/11)**2)
    p[:, 1] += heel*3.7
    p[:, 0] -= heel*2.1
    # 拇指根部屈肌在握紧时凸起，靠近食指的一侧把虎口收成一道折线。
    mound = np.exp(-((x+45)/10)**2-((y-57)/12)**2-((z+15)/11)**2)
    # 掌侧和拇指近节转轴不同，按蒙皮权重混合两个局部方向。
    p += mound[:, None]*([-1.8, 7.6, 2.3]+w[:, 3:4]*[2., -5.6, 4.8])
    p[:, 2] -= np.exp(-((x+47)/11)**2-((y-51)/12)**2-((z+31)/9)**2)*2.1
    # 拇指指间关节留出骨性突起，近节指腹向关节逐渐收窄。
    radial = p-joints[0, 2]
    t = radial @ last
    lateral = radial - np.outer(t, last)
    bulge = np.exp(-(t/4.8)**2)*.078 - np.exp(-((t+9)/6.5)**2)*.046
    p += lateral*(thumb*bulge)[:, None]
    # 拇指根部和食指之间的薄蹼由两侧共同牵引，防止局部拉成尖角。
    web = np.exp(-((y-58)/17)**2-((x+34)/12)**2-((z+12)/15)**2)
    w[:, 1] += w[:, 3]*web*.45
    w[:, 3] *= 1-web*.45


def shade(p, normals, joints, palette):
    levels, shades = palette
    x, y, z = p.T
    color = np.column_stack([np.interp(y, levels, c) for c in shades.T])
    warm = np.zeros(len(p))
    for row in joints:
        for center in row[:3]:
            dist = np.linalg.norm(p-center, axis=1)
            warm = np.maximum(warm, np.exp(-(dist/14)**2))
    color *= 1+warm[:, None]*np.array([.05, -.105, -.09])
    color *= [1., .946, .80]
    # 掌心比手背浅，腕部大静脉与指伸肌腱下的冷色过渡。
    color += (np.clip((y-4)/46, 0, 1)*np.clip(-normals[:, 2], 0, 1))[:, None]*[.038, .012, .015]
    back = np.clip(normals[:, 2], 0, 1)*np.clip((92-y)/45, 0, 1)
    for base, phase in [(-16, 0), (9, 1.1), (20, 3)]:
        path = base+np.sin(y*.038+phase)*4+np.sin(y*.097+phase)*1.2
        vein = np.exp(-((x-path)/2.6)**2)*back*(.5+.5*np.sin(y*.057+phase))
        color *= 1-vein[:, None]*[.124, .044, .025]
        p += normals*vein[:, None]*.35
    # 隆起的掌指关节、手背伸肌腱与相邻凹陷。保留不规则间距。
    for knuckle in joints[1:, 0]:
        dx = x-knuckle[0]*(.52+.48*np.clip(y/96, 0, 1))
        dy = y-knuckle[1]
        bump = np.exp(-((dx/7.8)**2 + ((dy+5)/8.5)**2))*np.maximum(normals[:, 2], 0)
        tendon = np.exp(-(dx/3)**2)*np.exp(-((dy+39)/34)**2)*back
        p[:, 2] += bump*4.3 + tendon*1.65
        color *= 1+(bump*.08+tendon*.04)[:, None]
    # 短指甲。沿拇指末节与真实甲床的方向区分甲板、浅色游离缘和甲沟。
    hinge, tip = joints[0, 2:]
    axis = (tip-hinge)/np.linalg.norm(tip-hinge)
    nail = np.cross([0, 0, 1], axis)
    nail /= np.linalg.norm(nail)
    across = np.cross(axis, nail)
    local = p-hinge
    h, d, s = local @ axis, local @ nail, local @ across
    r = np.abs((h-11.8)/6.1)**3 + np.abs((s+.3)/5.6)**3
    shell = np.clip((d-1.7)/1.6, 0, 1)*np.clip(normals @ nail, 0, 1)
    mask = np.clip((1.32-r)/.62, 0, 1)*shell
    color *= 1+(mask*np.clip((h-14.7)/2.5, 0, 1))[:, None]*[.18, .32, .39]
    color *= 1+mask[:, None]*[.13, .09, .17]
    color *= 1-(np.exp(-((r-1.5)/.45)**2)*shell)[:, None]*[.18, .22, .24]
    return color.clip(0, 1)


def pack():
    palette = skin_palette()
    p, normals, tri, w, joints, uv = smooth(hand())
    sculpt_grip(p, w, joints)
    rgb = shade(p, normals, joints, palette)
    detail = detail_map()
    ids = np.argsort(-w, axis=1)[:, :4]
    w = np.take_along_axis(w, ids, axis=1)
    weights = np.rint(255*w/w.sum(1, keepdims=True)).astype(int)
    weights[:, 0] += 255-weights.sum(1)
    assert len(p) < 65536 and np.isfinite(rgb).all() and weights.min() >= 0
    meta = json.dumps(dict(vertices=len(p), joints=joints.round(2).tolist(), version=3, faces=len(tri)),
                      separators=(',', ':')).encode()
    meta += b' '*(-len(meta) % 4)
    data = b''.join([struct.pack('<I', len(meta)), meta, np.rint(p*10).astype('<i2').tobytes(),
                     np.rint(rgb*255).astype('u1').tobytes(), ids.astype('u1').tobytes(),
                     weights.astype('u1').tobytes(), bytes(len(p) % 2), np.rint(uv*64).astype('<u2').tobytes(),
                     tri.astype('<u2').tobytes(), detail.tobytes()])
    # 通过管道传递未烘焙数据，不覆盖已有成品。两种姿态各存一字节遮蔽。
    script = Path(__file__).with_name('arm-bind.mjs')
    poses = subprocess.run(['node', str(script)], input=data, stdout=subprocess.PIPE, check=True)
    arms = np.frombuffer(poses.stdout, '<f4').reshape(2, len(p), 3)
    ao = np.column_stack([occlusion(arm, tri) for arm in arms])
    data += np.rint(ao*255).astype('u1').tobytes()
    data += np.rint(surface_normals(p, tri)*127).astype('i1').tobytes()
    (ROOT/'web/walk-view/forearms.bin').write_bytes(data)
    print(len(p), 'vertices', len(tri), 'triangles', len(data), 'bytes')


pack()
