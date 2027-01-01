import test from 'node:test';
import assert from 'node:assert/strict';
import {campusScene,roundTrip} from '../support/outdoor-scene.mjs';
const {scene,northPlan,allowed,placeBook,sitePlan}=campusScene;

test('花盆和屏柱不可穿越，屏下两翼连通楼门台阶，北侧支路保持畅通',()=>{
 const s=northPlan.screen;
 assert.ok(!allowed(s.x,s.z));
 for(let j=0;j<s.pots;j++){
  const a=j*2*Math.PI/s.pots;
  assert.ok(!allowed(s.x+s.radius*Math.cos(a),s.z+s.radius*Math.sin(a)));
 }
 const [x,z]=placeBook.get('forecourt').pose,door=sitePlan.yifu[0];
 for(const side of [-1,1]){
  const lane=s.z+side*3.16;
  roundTrip([[x,z],[41,0],[41,lane],[s.x,lane],[51,lane],[51,-.4],[door-1.4,-.4]]);
 }
 roundTrip([[44,-23],[44,0],[44,3.1]]);
 const panel=scene.getObjectByName('screen-glass');
 assert.equal(panel.geometry.parameters.width,s.width);
 assert.equal(panel.position.y,s.bottom+s.height*.5);
 assert.ok(panel.position.x<s.x&&Math.abs(panel.rotation.y+Math.PI/2)<1e-6);
 assert.equal(scene.getObjectByName('east-glass').material.transparent,false);
});
