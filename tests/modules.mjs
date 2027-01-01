import test from 'node:test';
import assert from 'node:assert/strict';
import {scripts, styles, members, readBytes, readScript, stylesheet} from '../tools/modules.mjs';
import {releaseFiles} from '../tools/deploy/scripts.mjs';
import {outdoorScene} from './support/create-scene.mjs';

test('按入口读取与网页使用同一顺序，单独调整模型下载、步行或教室不必修改测试清单', () => {
  for (const entry of ['plan.js','viewer.js','walk-view.js','indoor/model.js','indoor/walk.js','indoor/classroom.js']) {
    const group = members(entry);
    assert.ok(group.length > 1 && group.includes(entry), entry);
    const code = readScript(entry);
    let cursor = -1;
    for (const file of group) {
      const index = code.indexOf('// web/' + file + '\n');
      assert.ok(index > cursor, file);
      cursor = index;
    }
  }
});

test('发布包只加载预取、Three.js、场景三个脚本，逐项保留本机执行顺序与样式层叠顺序', () => {
  const packed = releaseFiles();
  const index = packed.get('index.html');
  const refs = [...index.matchAll(/<script src="([^"]+)"><\/script>/g)].map(m=>m[1].split('?')[0]);
  assert.deepEqual(refs, ['startup.js','vendor/three.min.js','campus.js']);
  assert.match(index,/href="style.css\?v=[a-f0-9]{16}"/);
  const js = packed.get('startup.js') + packed.get('campus.js');
  const version = JSON.parse(readBytes('assets/person/manifest.json')).sha256.slice(0,16);
  assert.ok(packed.get('startup.js').includes('const PERSON_REVISION="'+version+'";'));
  assert.match(js,/walk-view\/forearms\.bin\?v=[0-9a-f]{16}/);
  const order = [...js.matchAll(/^\/\/ web\/([\w./-]+\.js)$/gm)].map(m=>m[1]);
  assert.deepEqual(order,scripts.filter(f=>f!==refs[1]));
  assert.ok(packed.get('startup.js').includes('const INDOOR_PACK=null;'));
  assert.equal(packed.get('style.css'),stylesheet());
  assert.deepEqual([...stylesheet().matchAll(/\/\* web\/(.+\.css) \*\//g)].map(m=>m[1]), styles);
});

test('用发布包执行真实场景装配，验证西门、九龙池和教学楼入口', () => {
  const {scene, points, allowed, sitePlan} = outdoorScene(releaseFiles());
  assert.ok(scene.getObjectByName('westgate.badge'));
  assert.ok(scene.getObjectByName('westgate.letters'));
  assert.ok(allowed(-47.42,116));
  for (const id of ['yuanN','build','chase']) assert.ok(sitePlan[id]);
  for (const [name,x,z] of points) assert.ok(allowed(x,z),name);
});
