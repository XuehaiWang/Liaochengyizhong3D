import test from 'node:test';
import assert from 'node:assert/strict';
import {campusScene,roundTrip} from '../support/outdoor-scene.mjs';
import {outdoorScene} from '../support/create-scene.mjs';

const {eastBay,eastCourt,westShelter,sitePlan,pitchCenter,setWalk,move,pos,walkJump}=campusScene;

test('北院、两座教学楼穿堂与东翼各处楼缝能原路折返',()=>{
 for(const path of [
  [[-29.3,-37],[-29.3,-23]], [[-20,-54],[57,-54]], [[55,15.38],[79.6,15.38]],
  [[-19.9,74.85],[-6,74.85]], [[7,84.3],[22,84.3]],
  [[174.6,131.07],[191,131.07]], [[191,106],[191,150]],
  [[196,144],[227,144]], [[121,174.62],[185,174.62]]
 ])roundTrip(path);
});

test('体育馆挑台下能横穿上层玻璃门的投影，到首层实墙前止步',()=>{
 const wall=sitePlan.gym[2];
 roundTrip([[147,wall-.51],[161.8,wall-.51]]);
 setWalk(154.4,wall-.51);
 move(0,1);
 assert.ok(pos.z<=wall-.415&&pos.z>wall-.55);
});

test('东庭南棚柱后窄道、两排廊柱间及行知楼折廊逐跨能穿行',()=>{
 roundTrip([[43,97.38],[55,97.38]]);
 roundTrip([[44,95.4],[54,95.4]]);
 const {posts,z}=eastCourt;
 for(let i=1;i<posts.length;i++){
  const x=(posts[i-1]+posts[i])/2;
  roundTrip([[x,z-2.2],[x,z+2.35]]);
 }
 for(let i=0;i<10;i++){
  const x=28.38+(i+.5)*5.034;
  roundTrip([[x,34.8],[x,36.74]]);
 }
 for(const x of [15.7,17.42])roundTrip([[x,36.85],[x,54.4]]);
 roundTrip([[13.2,39.4],[30.81,39.4]]);
 roundTrip([[.9,59],[.9,72]]);
});

test('东车棚全部开间、末跨电杆两旁和西长棚两排柱间可双向穿行',()=>{
 const {x,len,bays}=eastBay;
 for(let i=0;i<bays;i++){
  const u=x+len*((i+.5)/bays-.5)+(i===bays-1?.62:0);
  roundTrip([[u,46],[u,37]]);
 }
 roundTrip([[138.28,46],[138.28,37]]);
 const w=westShelter;
 for(const s of [-1,1])for(let j=1;j<w.frames;j++){
  const u=s*w.inset,z=(w.post(u,j-1)+w.post(u,j))/2;
  roundTrip([[w.x+u-s*.86,z],[w.x+u+s*.66,z]]);
 }
});

test('简模撤掉后固定玻璃仍挡人，追梦和圆梦楼门前不再残留外凸窗框',()=>{
 // 独立场景先查询一次触发索引，再替换，避免影响其它简模测试。
 const s=outdoorScene();
 for(const [id,x,z,sign] of [['zhuimeng',8.45,56.6,1],['yuanmeng',-6.65,58.2,-1]]){
  const a=x+sign*1.05;
  assert.ok(!s.allowed(a,z-.76,.525));
  s.retireProxy(id);
  if(id==='zhuimeng'){
   assert.ok(s.allowed(81.01,67.66,.092));
   assert.ok(!s.allowed(80.94,65.6,.092));
  }
  assert.ok(s.allowed(a,z-.76,.525));
  assert.ok(!s.allowed(a,z-.58,.525));
  s.setWalk(a,z-.76);
  for(const dir of [1,-1]){
   s.move(sign*dir*5.4,0);
   assert.ok(Math.abs(s.pos.x-a-(dir===1?sign*5.4:0))<1e-6);
   assert.ok(Math.abs(s.pos.z-z+.76)<1e-6);
  }
 }
});

test('九龙池双廊的无座开间可以起跳横穿，头部不超过廊顶',()=>{
 for(const x of [-47.42,-33.78])for(const z of [106.08,115.7,125.33]){
  const sign=x< -40?-1:1;
  setWalk(x,z);
  assert.ok(walkJump.takeOff()&&walkJump.takeOff());
  for(let i=0;i<95;i++){
   // 起跳会先碰到低于廊顶的侧梁，回落后仍能在同一次跳跃中穿出。
   if(i<43)move(sign*.081,0);
   if(i===31)assert.ok(walkJump.airborne&&(pos.x-x)*sign>1.77);
   walkJump.tick(1/60);
   assert.ok(walkJump.feet+1.78<3.1);
  }
  assert.ok(!walkJump.airborne&&(pos.x-x)*sign>2.7);
 }
});

test('大球门可进入斜网下方，不能穿过网底',()=>{
 const [x,z]=pitchCenter;
 for(const s of [-1,1]){
  const end=x+s*47.17;
  setWalk(end,z);
  move(s*2,0);
  const depth=(pos.x-end)*s;
  assert.ok(depth>.5&&depth<.8);
 }
});
