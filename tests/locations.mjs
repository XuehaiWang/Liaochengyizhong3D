import test from 'node:test';
import assert from 'node:assert/strict';
import {runInNewContext} from 'node:vm';
import {combine} from '../tools/modules.mjs';

const base = combine(['indoor/tour/routes.js','viewer/film.js','viewer/locations.js']);
function book(...areas) {
  const scripts = combine(areas.map(name=>'viewer/locations/'+name+'.js'));
  return runInNewContext(base+'\n;'+scripts+'\n;({placeBook,placePose,filmViews})',
    {stageX:0, stadiumPlan:{z:240}});
}

test('地点重排只改变菜单序号，链接、影像和近景标志仍指向同处', () => {
  const a=book('north','west'), b=book('west','north');
  assert.notEqual(a.placeBook.get('westgate').index,b.placeBook.get('westgate').index);
  for(const {placeBook,filmViews} of [a,b]){
    const gate=placeBook.get('walk');
    assert.equal(gate,placeBook.get(filmViews.gate.point));
    assert.equal(placeBook.get(gate.index),gate);
    assert.equal(placeBook.get('plaques').detail,true);
    assert.equal(placeBook.get('underlink').lens,.72);
    assert.equal(placeBook.get('onstage').detail,undefined);
  }
});

test('地点键和别名不可重复，也不能遮挡室内、对照或鸟瞰链接', () => {
  const {placeBook}=book('north');
  const row=(id,alias)=>[id,'样例',1,2,3,4,5,{alias}];
  for(const id of ['westgate','walk','gate','overview','canal','desk','chaseinside']){
    assert.throws(()=>placeBook.group('重复',[row(id)]),/地点键重复/);
    assert.throws(()=>placeBook.group('别名',[row('test',id)]),/地点键重复/);
    assert.equal(placeBook.get('test'),undefined);
  }
  assert.throws(()=>placeBook.group('同组',[row('new'),row('new')]),/地点键重复/);
  assert.throws(()=>placeBook.group('无值',[['missing','位置待定',1,2]]),/坐标无效/);
  assert.equal(placeBook.get('new'),undefined);
});

test('竖屏按地点后退，保留影像对照的自定义取景', () => {
  const {placeBook,placePose,filmViews}=book('north','west');
  const pose=(id,aspect,override)=>placePose(placeBook.get(id),aspect,override);
  assert.equal(pose('schoolwall',.65).x,-60.8);
  assert.equal(pose('schoolwall',1.6).x,-55.93);
  assert.equal(pose('forecourt',.65).x,15.6);
  assert.equal(pose('forecourt',.65,[1,2,3,4,5]).x,1);
  const {point,pose:gate}=filmViews.gate;
  assert.equal(pose(point,.65,gate).x,-96);
  assert.equal(pose(point,1.6,gate).x,gate[0]);
});
