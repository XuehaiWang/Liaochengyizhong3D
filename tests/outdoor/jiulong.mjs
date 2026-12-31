import test from 'node:test';
import assert from 'node:assert/strict';
import {campusScene, roundTrip} from '../support/outdoor-scene.mjs';
const {allowed} = campusScene;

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
