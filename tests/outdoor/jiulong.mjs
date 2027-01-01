import test from 'node:test';
import assert from 'node:assert/strict';
import {campusScene, roundTrip} from '../support/outdoor-scene.mjs';
const {allowed} = campusScene;

test('九龙池双廊挑檐、斜撑和六角檐下二段跳碰头，亭心及斜边外无方形空气墙',()=>{
  const {campusClearance:space,walkJump:jump,setWalk,westArbor}=campusScene;
  function peak(x,z){
    setWalk(x,z);
    assert.ok(jump.takeOff()&&jump.takeOff());
    let top=0;
    for(let i=0;i<90;i++){
      jump.tick(1/60);
      top=Math.max(top,jump.feet+1.78);
    }
    assert.ok(!jump.airborne);
    return top;
  }
  for(const x of [-47.42,-33.78]){
    assert.ok(peak(x+.92,101.27)<2.81);
    assert.ok(Math.abs(peak(x+2.02,115.7)-3.047)<.001);
    assert.ok(peak(x+2.44,115.7)>3.55);
    assert.ok(Math.abs(peak(x,134.09)-2.956)<.001);
    assert.ok(Math.abs(peak(x,134.83)-3.248)<.001);
    assert.ok(peak(x,132.4)>3.8);
    assert.equal(space(x+2.15,134.55,.3).ceiling,Infinity);
  }
  assert.ok(peak(westArbor.x+.88,102.45)<2.9);
  assert.equal(space(westArbor.x,102.45,0).ceiling,3.063);
});

test('南庭双廊纵向走通，从大道穿过廊柱间隙绕石池一周', () => {
  for (const x of [-47.42,-33.78]) {
    roundTrip([[x,99],[x,133]]);
    for (const z of [106.08,115.7,125.33]) roundTrip([[x-2.4,z],[x+2.4,z]]);
    assert.ok(!allowed(x+1.46,102.85),'座板不可穿越');
  }
  roundTrip([[0,116.6],[-37,116.6],[-37,107.5],[-44,107.5],[-44,129.6],[-37,129.6],[-37,116.6]]);
  assert.ok(!allowed(-40.6,118.25),'石池中心');
  assert.ok(!allowed(-33.78,135.9),'保留东廊外原有长椅');
  assert.ok(!allowed(-40.6,134.5),'南端树池');
  for(const x of [-47.42,-33.78]){
    assert.ok(!allowed(x+1.4625,133.245),'亭内斜座');
    // 东廊南边原有长椅，从椅西端绕到操场北路。
    roundTrip([[x,130],[x,135.06],[x-1.35,135.06],[x-1.35,137.3]]);
  }
});
