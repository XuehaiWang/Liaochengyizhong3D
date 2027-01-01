// node --test tests/wings.mjs  直接读取网页分发的 GLB 和碰撞清单。
import {buildingPlan,sectionModels} from './support/teaching.mjs';
import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import test from 'node:test';
import { runInNewContext } from 'node:vm';
import {readBytes as read} from '../tools/modules.mjs';

const WingWalk = runInNewContext(read('indoor/walk.js') + '\nWingWalk');
const site = runInNewContext(read('plan.js') + '\nsitePlan');
const near = (a, b, name) => assert.ok(Number.isFinite(a) && Math.abs(a - b) < 1e-4, name + '　' + a + ' ≠ ' + b);

function checkModel(data, bytes) {
  assert.equal(data.schema, 1);
  assert.equal(createHash('sha256').update(bytes).digest('hex'), data.sha256);
  const word = offset => bytes.readUInt32LE(offset);
  assert.equal(word(0), 0x46546c67);
  assert.equal(word(4), 2);
  assert.equal(word(8), bytes.length);
  assert.equal(word(16), 0x4e4f534a);
  const bin = 28 + word(12);
  assert.equal(word(bin - 4), 0x004e4942);
  assert.equal(word(bin - 8), bytes.length - bin);
  const g = JSON.parse(bytes.toString('utf8', 20, bin - 8));
  assert.equal(g.asset.version, '2.0');
  assert.equal(g.buffers.length, 1);
  assert.equal(g.buffers[0].uri, undefined);
  const padding = bytes.length - bin - g.buffers[0].byteLength;
  assert.ok(padding >= 0 && padding <= 3);
  assert.deepEqual([...g.scenes[g.scene].nodes].sort((a,b) => a-b), g.nodes.map((_,i) => i));
  for (const a of g.accessors) {
    const view = g.bufferViews[a.bufferView];
    const lanes = {SCALAR:1, VEC2:2, VEC3:3, VEC4:4}[a.type];
    const width = {5121:1, 5123:2, 5125:4, 5126:4}[a.componentType];
    assert.ok(!a.sparse && !view.byteStride && view.buffer === 0 && a.count > 0);
    assert.ok((a.byteOffset ?? 0) + a.count * lanes * width <= view.byteLength);
    assert.ok((view.byteOffset ?? 0) + view.byteLength <= g.buffers[0].byteLength);
  }

  // 同一构件的各个材质网格应有完全相同的实例。包括半圈旋转和非等比缩放。
  const byMesh = g.meshes.map(() => []);
  for (const node of g.nodes) {
    assert.ok(g.meshes[node.mesh] && !node.matrix && !node.children, node.name);
    const [a,b,c,d] = node.rotation ?? [0,0,0,1];
    const sign = Math.abs(b) > .5 ? -1 : 1;
    near(Math.hypot(a,c), 0, node.name);
    near(Math.abs(b), sign === 1 ? 0 : 1, node.name);
    near(Math.abs(d), sign === 1 ? 1 : 0, node.name);
    byMesh[node.mesh].push([...(node.translation ?? [0,0,0]), sign, ...(node.scale ?? [1,1,1])]);
  }
  const seen = new Set();
  const sorted = poses => [...poses].sort((a,b) => a[1]-b[1] || a[2]-b[2] || a[0]-b[0]);
  for (const [index, {name, primitives}] of g.meshes.entries()) {
    const [part, finish] = name.split('.');
    assert.ok(finish && data.parts[part]?.at.length, name);
    seen.add(part);
    const poses = sorted(byMesh[index]), expected = sorted(data.parts[part].at);
    assert.equal(poses.length, expected.length, name);
    poses.forEach((pose, i) => pose.forEach((n, j) => near(n, expected[i][j] ?? 1, name)));
    assert.equal(primitives.length, 1);
    const [{attributes: a, indices, mode = 4}] = primitives;
    assert.equal(mode, 4);
    const count = g.accessors[a.POSITION].count;
    assert.ok(count > 0 && g.accessors[indices].count % 3 === 0, name);
    for (const attr of [a.NORMAL, a.COLOR_0]) assert.equal(g.accessors[attr].count, count, name);
    if (a.TEXCOORD_0 != null) {
      const uv = g.accessors[a.TEXCOORD_0];
      assert.equal(uv.type, 'VEC2', name);
      assert.equal(uv.count, count, name);
    }
  }
  assert.deepEqual(seen, new Set(Object.keys(data.parts)));
}

// 四邻域只在室内同一层走动，不允许借室外或对角穿墙。网格间距小于人体碰撞直径。
function reachable(nav, [w,d], h, start) {
  const cols = Math.ceil(w * 4), rows = Math.ceil(d * 4);
  const grid = new Uint8Array(cols * rows), queue = [];
  const cell = (x,z) => Math.floor(z * 4) * cols + Math.floor(x * 4);
  function visit(i) {
    if (grid[i]) return;
    grid[i] = 1;
    const y = nav.height((i % cols + .5) / 4, (Math.floor(i / cols) + .5) / 4, h, true);
    if (y > 0 && Math.abs(y-h) < 1e-4) {
      grid[i] = 2;
      queue.push(i);
    }
  }
  visit(cell(...start));
  for (const i of queue) {
    if (i % cols) visit(i-1);
    if (i % cols < cols-1) visit(i+1);
    if (i >= cols) visit(i-cols);
    if (i + cols < grid.length) visit(i+cols);
  }
  return (x,z) => grid[cell(x,z)] === 2;
}

// 每 12 厘米检查一次。室外台阶由 cornerStepHeight 单独处理，传给 WingWalk 的室外高度始终为零。
function walk(nav, path, h, outdoor = false) {
  let [x,z] = path[0];
  for (const [X,Z] of path.slice(1)) {
    const count = Math.ceil(Math.hypot(X-x, Z-z) / .12);
    const dx = (X-x)/count, dz = (Z-z)/count;
    for (let i = 0; i < count; i++) {
      x += dx;
      z += dz;
      const y = nav.height(x,z,h,true);
      const outside = x < 0 || z < 0 || x >= nav.data.size[0] || z >= nav.data.size[1];
      if (y !== (outdoor ? nav.data.base : h) && !(outdoor && outside && y === null))
        assert.fail(JSON.stringify({x,z,h,y}));
      h = y ?? 0;
    }
  }
  return h;
}

for (const [id, name] of [['zhuimeng','追梦楼'], ['yuanmeng','圆梦楼']]) {
  const data = buildingPlan(id);
  const nav = new WingWalk(data), right = id === 'yuanmeng';
  const [w,d] = data.size, s = right ? -1 : 1, edge = right ? w : 0;
  const u = edge + s * 3.69, start = [u, 3.69];
  test(name + '的轮廓符合总图，模型实例与碰撞清单一致', () => {
    assert.equal(data.id, id);
    assert.equal(data.name, name);
    assert.equal(data.levels, 4);
    assert.ok(data.base > 0 && data.level > 0);
    const [west,east,north,south] = right ? site.yuanN : site.chase;
    near(w, east-west, '楼宽');
    near(d, (right ? site.yuanS[3] : south) - north, '楼深');
    assert.equal(data.parts.room.at.length, right ? 24 : 20);
    assert.deepEqual(data.parts.desks.at, data.parts.room.at);
    for(const section of sectionModels(id))checkModel(section.data,section.glb);
  });

  test(name + '北门与临街门可双向通行，固定玻璃与楼上窗不可穿越', () => {
    const out = edge + s * 4.14; // 绕过门前柱
    assert.equal(data.doors.length, 2);
    for (const path of [
      [[out,-6], [out,-1.6], [u,-1.2], [u,-.367], start],
      [[edge-6*s,3.69], [edge-.367*s,3.69], start]
    ]) {
      const [x,z] = path.at(-2);
      assert.ok(data.doors.some(([a,b]) => Math.hypot(x-a,z-b) < 1e-4), '活动门与碰撞门洞不重合');
      assert.equal(nav.height(x,z,0,true), data.base);
      near(walk(nav, path, 0, true), data.base, '进入门厅');
      near(walk(nav, path.reverse(), data.base, true), 0, '返回室外');
    }
    // 门外平台能横向退出门洞，不能穿入固定玻璃。
    assert.equal(nav.height(edge+s*1.32,-.72,data.base,true), null);
    assert.equal(nav.height(edge-s*.72,1.32,data.base,true), null);
    assert.equal(nav.height(edge+s*1.32,-.367,data.base,true), -1);
    assert.equal(nav.height(edge-s*.367,1.32,data.base,true), -1);
    for (let i=1; i<data.levels; i++) {
      const h = data.base+i*data.level;
      assert.equal(nav.height(u,.1,h,true), -1);
      assert.equal(nav.height(edge+s*.1,3.69,h,true), -1);
    }
  });

  for (let i = 0; i < 4; i++) test(name + ' ' + (i+1) + ' 层门厅、南廊、教室双门和候梯处连通', () => {
    const h = data.base + i * data.level;
    const zones = kind => data.zones.filter(z => z.kind === kind && z.floors.includes(i)).map(z => z.rect);
    const rooms = zones('room'), halls = zones('hall');
    assert.equal(rooms.length, right ? 6 : 5);
    assert.deepEqual(halls.map(([,z]) => rooms.filter(r => z === r[3]).length), right ? [2,4] : [5]);
    const canReach = reachable(nav, data.size, h, start);
    for (const [x,z,X,Z] of [...halls, ...zones('link')]) {
      assert.ok(canReach((x+X)/2, (z+Z)/2), '走廊或通道中断');
    }
    for (const [x,z,X,Z] of rooms) {
      // 教室原型为 10 × 8 米，旋转半圈后按所在开间的宽、深缩放。
      const point = ([a,b]) => [X - a*(X-x)/10, Z - b*(Z-z)/8];
      const path = [[1.4,-.8],[1.4,1.66],[2,1.66],[2,5.02],[8.95,5.02],
                    [8.95,1.69],[8.6,1.69],[8.6,-.8]].map(point);
      assert.ok(canReach(...path[0]) && canReach(...path.at(-1)), '门外不可达 ' + x + ',' + Z);
      near(walk(nav,path,h), h, '从前门进入，穿过桌间过道，从后门出去');
      const desk = point([2.76,1.725]);
      assert.equal(nav.height(...desk,h,true), -1);
      near(nav.height(...desk,h,false), h, '隐藏陈设后仍有桌椅碰撞');
      for (const p of [[5,0],[5,7.92],[.05,4],[9.95,4]]) assert.equal(nav.height(...point(p),h,false), -1);
    }
    assert.equal(zones('lift').length, 1);
    assert.equal(zones('wc').length, 1);
    assert.ok(zones('unknown').length);
    const [lift] = zones('lift'), [wc] = zones('wc');
    assert.equal(lift[3], halls.at(-1)[1]);
    assert.equal(wc[3], halls[0][1]);
    const row = end => rooms.filter(r => r[3] === end);
    near(lift[0], Math.max(...row(lift[3]).map(r => r[2])), '电梯在教室东侧');
    if (right) near(wc[2], Math.min(...row(wc[3]).map(r => r[0])), '卫生间在北翼教室西侧');
    else near(wc[0], lift[2], '卫生间在电梯东侧');
    for (const [x,z,X,Z] of [...zones('lift'), ...zones('wc'), ...zones('unknown')]) {
      const mid = (x+X)/2;
      assert.ok(canReach(mid,Z+1.1), '未能走到门外 ' + mid);
      assert.equal(nav.height(mid,Z,h,false), -1);
      assert.equal(nav.height(mid,(z+Z)/2,h,false), -1);
    }
    assert.equal(nav.height(w/2,d-.22,h,true), -1, '不可越过南廊栏杆');
    if (right) {
      assert.equal(nav.height(30,16.65,h,true), -1, '不可步入天井');
      assert.equal(nav.height(30,12.79,h,false), -1, '不可穿过天井栏杆');
      if (i === 0) {
        for (let x=w+1; x>=30; x-=.12) assert.equal(nav.height(x,16.65,0,false), null, '天井底层室外通道');
        assert.equal(nav.height(52,16.65,h,true), -1);
      } else {
        near(walk(nav, [[52,11.2],[52,31.6]],h), h, '上层东侧通道');
      }
    }
  });
}
