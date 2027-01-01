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

test('体育馆西檐、悬灯和两灯之间的板底按实物分别限制双跳',()=>{
 const {campusClearance, gymWestSteps:{x,z},sitePlan:{gym:[left,right,north]}}=campusScene;
 for(const [u,t,h] of [[3.09,0,3.661],[1.64,.3,3.753],[1.64,.65,3.89]]){
  setWalk(x-u,z+t);
  assert.ok(jump.takeOff());
  let head=0;
  for(let i=0;i<130;i++){
   if(i===10)assert.ok(jump.takeOff());
   jump.tick(1/60);
   head=Math.max(head,jump.feet+1.78);
  }
  assert.ok(Math.abs(head-h)<.002&&!jump.airborne);
 }
 assert.equal(campusClearance(x-3.49,z,0).ceiling,Infinity);
 const mid=(left+right)/2;
 assert.equal(campusClearance(mid,north-2.7,4.275).ceiling,10.4835);
 assert.equal(campusClearance(mid+.5,north-2.7,4.275).ceiling,10.655);
 assert.equal(campusClearance(mid,north-2.7,0).ceiling,3.34);
});

test('主席台挑檐、条屏、三道梁和后墙只占真实高度，台口外保持开放',()=>{
 const {x,z,post,curtain,deck}=stadiumPlan;
 const clearance=(v,y=deck)=>campusScene.campusClearance(x,z+v,y);
 assert.equal(clearance(.27).ceiling,Infinity);
 assert.equal(clearance(1).ceiling,7.6995);
 for(const v of [post+.15,(post+curtain+.14)/2,curtain-.35])assert.equal(clearance(v).ceiling,8.3335);
 assert.equal(clearance(7).ceiling,8.561);
 assert.equal(clearance(7,8),null);
 assert.equal(clearance(curtain+.2,9.35).ceiling,Infinity);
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
