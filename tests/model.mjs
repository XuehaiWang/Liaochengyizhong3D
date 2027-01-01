// node tests/model.mjs 直接检查随网页分发的文件，不启动 Blender 或浏览器。
import {buildingPlan,sectionModels} from './support/teaching.mjs';
import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import test from 'node:test';
import { runInNewContext } from 'node:vm';
import {readBytes as read} from '../tools/modules.mjs';

const data = buildingPlan('zhumeng');
const sections=sectionModels('zhumeng');
const { sitePlan, visitorEntries } = JSON.parse(runInNewContext(
  read('plan.js').toString() + '\nJSON.stringify({sitePlan, visitorEntries})', {}, { filename: 'plan.js' }
));
const near = (a, b, label) => assert.ok(Math.abs(a-b) < 1e-4, label + '　' + a + ' ≠ ' + b);
const floorY = i => Number((data.base + i * data.level).toFixed(4));
const sortPoses = poses => poses.map(pose => pose.map(n => Number(n.toFixed(4)))).sort();

for(const {key,data,glb} of sections){
  const word = offset => glb.readUInt32LE(offset);
  const bin = 28 + word(12);
  const gltf = JSON.parse(glb.toString('utf8', 20, bin - 8));
  test(key+' · 筑梦楼清单与 GLB 摘要、版本及内嵌缓冲区一致', () => {
    assert.equal(data.schema, 1);
    assert.equal(createHash('sha256').update(glb).digest('hex'), data.sha256, '请同时更新清单和模型');
    assert.equal(word(0), 0x46546c67);
    assert.equal(word(4), 2);
    assert.equal(word(8), glb.length);
    assert.equal(word(16), 0x4e4f534a); // JSON
    assert.equal(word(bin - 4), 0x004e4942); // BIN
    assert.equal(word(bin - 8), glb.length - bin);
    assert.equal(gltf.asset.version, '2.0');
    assert.equal(gltf.buffers.length, 1);
    assert.equal(gltf.buffers[0].uri, undefined);
    const padding = glb.length - bin - gltf.buffers[0].byteLength;
    assert.ok(padding >= 0 && padding <= 3);
  });

  test(key+' · 全部场景节点与清单中的实例一一对应，包含北排的半圈旋转', () => {
    const { scenes, scene, meshes, nodes } = gltf;
    assert.deepEqual([...scenes[scene].nodes].sort((a,b) => a-b), nodes.map((_, i) => i));
    assert.equal(new Set(nodes.map(n => n.name)).size, nodes.length);
    const byMesh = meshes.map(() => []);
    for (const node of nodes) {
      assert.ok(meshes[node.mesh] && !node.children && !node.scale && !node.matrix, node.name);
      assert.ok(node.name.endsWith('.' + meshes[node.mesh].name), node.name);
      const [x,y,z,w] = node.rotation ?? [0,0,0,1];
      const north = Math.abs(y) > .5;
      near(Math.hypot(x,z), 0, node.name);
      near(Math.abs(y), north ? 1 : 0, node.name);
      near(Math.abs(w), north ? 0 : 1, node.name);
      byMesh[node.mesh].push([...(node.translation ?? [0,0,0]), north ? -1 : 1]);
    }
    // 一个构件可按材质拆成多个网格，每个网格都应有完整的一组实例。
    const parts = new Set();
    meshes.forEach(({name}, i) => {
      const [part, finish] = name.split('.');
      assert.ok(finish && data.parts[part]?.at.length, name);
      assert.deepEqual(sortPoses(byMesh[i]), sortPoses(data.parts[part].at), name);
      parts.add(part);
    });
    assert.deepEqual(parts, new Set(Object.keys(data.parts)));
  });

  // 读取网页导入器支持的连续数组，实际检查二进制区，避免只检查属性名。
  function attribute(id, type) {
    const a = gltf.accessors[id], view = gltf.bufferViews[a.bufferView];
    const Type = {5121:Uint8Array, 5123:Uint16Array, 5125:Uint32Array, 5126:Float32Array}[a.componentType];
    const stride = {SCALAR:1, VEC2:2, VEC3:3, VEC4:4}[type];
    assert.equal(a.type, type);
    assert.ok(Type && stride && a.count > 0 && !view.byteStride && !a.sparse && view.buffer === 0);
    const start = view.byteOffset ?? 0, offset = a.byteOffset ?? 0;
    assert.ok(start + view.byteLength <= gltf.buffers[0].byteLength);
    assert.ok(offset + a.count * stride * Type.BYTES_PER_ELEMENT <= view.byteLength);
    return new Type(glb.buffer, glb.byteOffset + bin + start + offset, a.count * stride);
  }

  test(key+' · 每个网格有有效的顶点、法线、三角形索引及顶点色', () => {
    const palette = new Set();
    for (const {name, primitives} of gltf.meshes) {
      assert.equal(primitives.length, 1, name);
      const [{attributes: a, indices, mode = 4}] = primitives;
      assert.equal(mode, 4, name);
      const xyz = attribute(a.POSITION, 'VEC3'), normal = attribute(a.NORMAL, 'VEC3');
      assert.ok(xyz.every(Number.isFinite) && normal.every(Number.isFinite), name);
      assert.equal(xyz.length, normal.length, name);
      if (a.TEXCOORD_0 != null) {
        const uv = attribute(a.TEXCOORD_0, 'VEC2');
        assert.equal(uv.length / 2, xyz.length / 3, name);
        assert.ok(uv.every(t => t >= 0 && t <= 1), name);
      }
      const ids = attribute(indices, 'SCALAR');
      assert.ok(ids.length % 3 === 0 && ids.every(i => Number.isInteger(i) && i < xyz.length / 3), name);
      const color = gltf.accessors[a.COLOR_0];
      assert.ok(color && ['VEC3','VEC4'].includes(color.type), name);
      assert.equal(color.count, xyz.length / 3, name);
      const rgb = attribute(a.COLOR_0, color.type);
      if (rgb instanceof Float32Array) assert.ok(rgb.every(v => v >= 0 && v <= 1), name);
      else assert.ok(color.normalized && rgb.BYTES_PER_ELEMENT <= 2, name);
      for (let i = 0; i < rgb.length; i += rgb.length / color.count) {
        palette.add(rgb[i] + ',' + rgb[i+1] + ',' + rgb[i+2]);
      }
    }
    assert.ok(palette.size > 1, '模型顶点色全部相同');
  });
}

test('四层均有两处北侧楼梯，三四层东西端卫生间互换', () => {
  assert.equal(data.levels, 4);
  assert.ok(data.base > 0 && data.level > 0);
  const [north, south] = data.hall;
  const {front, turn, end, flights} = data.stair;
  assert.ok(0 < front && front < turn && turn < end && end <= north);
  assert.equal(flights.length, 2);
  const [a,b,c,d] = flights.flat();
  assert.ok(0 < a && a < b && b < c && c < d && d < 10);
  const expected = {entryHall:[], upperHall:[], stairs0:[], stairs1:[], stairs3:[], wash:[], men:[], women:[], desks:[]};
  for (let i = 0; i < data.levels; i++) {
    const y = floorY(i), rooms = data.rooms.filter(r => r[0] === i);
    expected[i ? 'upperHall' : 'entryHall'].push([0,y,0,1]);
    for (const side of ['N', 'S']) {
      const row = rooms.filter(r => r[3] === side).sort((a,b) => a[1]-b[1]);
      let edge = .5;
      for (const [,left,right,,kind] of row) {
        near(left, edge, '开间不连续');
        assert.ok(right > left);
        edge = right;
        if (kind === 'classroom') expected.desks.push(side === 'N' ? [right,y,north,-1] : [left,y,south,1]);
      }
      near(edge, data.size[0] - .5, '开间未覆盖到东端');
    }
    const stairs = rooms.filter(r => r[4] === 'stairs').map(r => r.slice(1,4)).sort((a,b) => a[0]-b[0]);
    assert.deepEqual(stairs, [[5.5,15.5,'N'],[35.5,45.5,'N']], (i+1) + ' 层楼梯');
    for (const [,x] of stairs) expected[i === 0 ? 'stairs0' : i === 3 ? 'stairs3' : 'stairs1'].push([x,y,north,-1]);
    const wet = rooms.filter(r => ['men','women'].includes(r[4])).map(r => r.slice(1)).sort((a,b) => a[0]-b[0]);
    assert.deepEqual(wet, i < 2 ? [] : [
      [.5,5.5,'N',i === 2 ? 'men' : 'women'], [65.5,70.5,'N',i === 2 ? 'women' : 'men']
    ], (i+1) + ' 层卫生间');
    for (const [,x,,kind] of wet) {
      expected[kind].push([x,y,north,-1]);
      expected.wash.push([x,y,north,-1]);
    }
  }
  for (const [part, poses] of Object.entries(expected)) {
    assert.deepEqual(sortPoses(data.parts[part].at), sortPoses(poses), part);
  }
});

test('圆梦楼东北角、追梦楼西北角与筑梦楼三处入口对齐', () => {
  const {yuanN, chase, build:[west, east, north, south, levels]} = sitePlan;
  assert.deepEqual(visitorEntries.yuan, [yuanN[1], yuanN[2]]);
  assert.deepEqual(visitorEntries.chase, [chase[0], chase[2]]);
  assert.ok(yuanN[1] < chase[0]);
  near(east - west, data.size[0], '楼宽');
  near(south - north, data.size[1], '楼深');
  assert.equal(levels, data.levels);
  const {glb}=sections.find(s=>s.key==='corridor');
  const gltf=JSON.parse(glb.toString('utf8',20,20+glb.readUInt32LE(12)));
  const hall = gltf.meshes.find(m => m.name === 'entryHall.floor');
  const bounds = gltf.accessors[hall.primitives[0].attributes.POSITION];
  near(bounds.min[2], data.hall[0], '首层走廊北缘');
  near(bounds.max[2], data.hall[1], '首层走廊南缘');
  const middle = (data.hall[0] + data.hall[1]) / 2;
  for (const [entry,x] of [['buildEast',east], ['buildWest',west]]) {
    near(visitorEntries[entry][0], x, entry);
    near(visitorEntries[entry][1], north + middle, entry);
  }
  near(visitorEntries.buildSouth[0], (west+east)/2, '南门中轴');
  near(visitorEntries.buildSouth[1], south, '南墙');
  assert.ok(!data.parts.entryHall.blocks.some(([,a,,b]) => a <= middle && middle <= b), '走廊中线有障碍');
});
