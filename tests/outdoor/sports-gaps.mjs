import test from 'node:test';
import assert from 'node:assert/strict';
import {campusScene, roundTrip} from '../support/outdoor-scene.mjs';

const {pos, setWalk, move, walkJump:jump, stadiumPlan, scene}=campusScene;

function vault(dx,dz){
 assert.ok(jump.takeOff()&&jump.takeOff());
 for(let n=0;n<160;n++){
  jump.tick(.01);
  if(n<80)move(dx/80,dz/80);
 }
 assert.ok(!jump.airborne);
}

test('体育馆北面三条梯道和红楼外梯能逐步登台，挑台下保持地面通道',()=>{
 for(const [x,start,end,top] of [[150,119,130,4.275],[154.4,119,130,4.275],
   [158,119,130,4.275],[173.2,110,124,3.87]]){
  setWalk(x,start);
  for(const dir of [1,-1]){
   for(let i=0;i<(end-start)*20;i++){
    const h=jump.feet;
    move(0,.05*dir);
    assert.ok(!jump.airborne&&Math.abs(jump.feet-h)<.07);
   }
   assert.ok(Math.abs(pos.z-(dir>0?end:start))<1e-6);
   assert.ok(Math.abs(jump.feet-(dir>0?top:0))<.03);
  }
 }
 roundTrip([[137,127],[137,130],[149,130]]);
 assert.ok(jump.feet<.1);
 roundTrip([[170,123],[173.2,123]]);
});

test('体育馆挑台可在柱后转向，能跃过矮栏并落在平台下方的地面',()=>{
 setWalk(154.4,119);
 move(0,11);move(-16,0);
 assert.ok(Math.abs(pos.x-138.4)<1e-6&&Math.abs(jump.feet-4.275)<.01);
 move(0,-3);
 assert.ok(pos.z>128.5&&pos.z<129.1);
 vault(0,-2.5);
 assert.ok(pos.z<127&&jump.feet<.1);
});

test('主席台梯栏、跑道矮栏和西阶扶手阻挡平走，双跳能越过',()=>{
 const rail=scene.getObjectByName('track-side-fence').geometry.attributes.position.getX(0);
 for(const [x,z,dx,dz] of [[6.8,244.58,0,-2.4],[rail-1.2,158,2.4,0],[125.9,144.8,0,2.8]]){
  setWalk(x,z);move(dx,dz);
  assert.ok(Math.hypot(x+dx-pos.x,z+dz-pos.z)>.5);
  setWalk(x,z);vault(dx,dz);
  assert.ok(Math.hypot(x+dx-pos.x,z+dz-pos.z)<.01);
 }
});

test('三档单杠下可穿行，杠柱阻挡，杠下跳跃受横杆限制',()=>{
 const [x,z]=stadiumPlan.bars;
 for(let i=0;i<3;i++){
  const pole=x+1.64*i,mid=pole+.82;
  roundTrip([[mid,z-1],[mid,z+1]]);
  setWalk(pole,z-1);move(0,2);
  assert.ok(pos.z<z);
  setWalk(mid,z-1);move(0,1);
  assert.ok(jump.takeOff());
  for(let n=0;n<100;n++){
   jump.tick(.01);
   assert.ok(jump.feet+1.78<=1.86+.29*i);
  }
  assert.ok(!jump.airborne);
 }
});
