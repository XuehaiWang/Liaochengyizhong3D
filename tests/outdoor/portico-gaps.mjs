import test from 'node:test';
import assert from 'node:assert/strict';
import {campusScene, roundTrip} from '../support/outdoor-scene.mjs';
import {outdoorScene} from '../support/create-scene.mjs';

const {setWalk,move,pos,walkJump,allowed,sitePlan,scene,T,northPlan}=campusScene;

test('办公楼、逸夫楼、转角门厅和筑梦楼的挑檐、灯具、横匾与可见网格等高',()=>{
 scene.updateMatrixWorld(true);
 const visible=scene.children.filter(m=>m.visible&&m.isInstancedMesh);
 for(const [x,z,y] of [[.3,-26.067,3.363],[55.474,-.4,3.3935],[12.14,55,3.432],
                       [-10.34,56.6,3.432],[6.44,107.25,3.445],[45.15,119.2004,4.105],
                       [82.739,107.25,3.5915],[81.9,109.55,4]]){
  const hit=new T.Raycaster(new T.Vector3(x,1.5,z),new T.Vector3(0,1,0),0,4).intersectObjects(visible,false)[0];
  assert.ok(hit&&Math.abs(hit.point.y-y)<.002,[x,z,hit?.point.y]);
  setWalk(x,z);
  assert.ok(Math.abs(campusScene.campusClearance(x,z,walkJump.feet).ceiling-y)<.001);
  assert.ok(allowed(x,z,y-1.78)&&!allowed(x,z,y-1.76));
  assert.ok(walkJump.takeOff()&&walkJump.takeOff());
  for(let i=0;i<70;i++){
   walkJump.tick(1/60);
   assert.ok(walkJump.feet+1.78<=y+.001)
  }
  assert.ok(!walkJump.airborne)
 }
 roundTrip([[-3,-26.067],[3,-26.067]]);
 roundTrip([[55.474,-4],[55.474,3]]);
});

test('简模换成精模后东门台阶、挑檐与门匾保持原位，两栋外廊的旧梁板同时撤下',()=>{
 const s=outdoorScene(),space=s.campusClearance;
 const x=82.739,z=107.25;
 s.setWalk(x,z);
 const foot=s.walkJump.feet;
 assert.ok(foot>.35&&Math.abs(space(x,z,foot).ceiling-3.5915)<.001);
 assert.ok(s.walkJump.takeOff()&&s.walkJump.takeOff());
 for(let i=0;i<65;i++){
  if(i===8)s.retireProxy('zhumeng');
  s.walkJump.tick(1/60);
  assert.ok(s.walkJump.feet+1.78<=3.592)
 }
 assert.ok(!s.walkJump.airborne&&Math.abs(s.walkJump.feet-foot)<.001);
 assert.ok(!s.allowed(80.86,110.48,1.1));
 s.move(3,0);
 assert.ok(Math.abs(s.pos.x-x-3)<1e-6);
 for(const [id,u,v] of [['zhuimeng',53,71],['yuanmeng',-40,91.9]]){
  assert.equal(space(u,v+.6,0).ceiling,3.65);
  assert.ok(!s.allowed(u,v+1.5,0)&&!s.allowed(u,v+.6,2));
  s.retireProxy(id);
  assert.equal(space(u,v+.6,0).ceiling,Infinity);
  assert.ok(s.allowed(u,v+1.5,0)&&s.allowed(u,v+.6,2));
 }
 assert.equal(space(-40,75,.1).ceiling,Infinity);
 assert.equal(space(-30,60,16.5).top,15.842);
 assert.equal(space(35,100,16.5).top,16.1375);
});

test('追梦和圆梦外廊四层栏墙挡住平走，管顶可越过，天井东口底层留空',()=>{
 const s=outdoorScene();
 for(const [x,z] of [[53,72.5],[-40,93.4],[-34,71.4]]){
  for(let floor=0;floor<4;floor++){
   const base=floor*3.82;
   assert.ok(!s.allowed(x,z,base+.2));
   assert.ok(!s.allowed(x,z,base+1.48));
   assert.ok(s.allowed(x,z,base+1.50),'护栏上方不能有旧玻璃碰撞');
  }
 }
 // 从天井侧探入护栏，避开与楼体外墙刚好相切的浮点边界。
 const east=s.sitePlan.yuanE[0]-.3;
 assert.ok(s.allowed(east,74.85,0));
 assert.ok(!s.allowed(east,74.85,5.4),'二层天井立柱应挡人');
 assert.ok(!s.allowed(east,73.85,5.25),'天井二层的圆管应挡人');
 assert.ok(s.allowed(east,73.85,5.4),'两柱间的护栏上方应留空');
 s.retireProxy('yuanmeng');
 assert.ok(s.allowed(-34,71.4,0));
 assert.ok(!s.allowed(53,72.5,0),'撤掉圆梦简模不能误撤追梦栏墙');
 s.retireProxy('zhuimeng');
 assert.ok(s.allowed(53,72.5,0));
});

test('两座转角门厅低栏挡住平走，二段跳能从檐下越过且不会钻入门罩',()=>{
 for(const [x,z,side] of [[sitePlan.chase[0],sitePlan.chase[2],1],[sitePlan.yuanN[1],sitePlan.yuanN[2],-1]]){
  const start=x+side*7.55,lane=z-1.4,rail=x+side*8.263;
  setWalk(start,lane);
  move(side*1.8,0);
  assert.ok((rail-pos.x)*side>0);
  assert.ok(allowed(rail,lane,1.53));
  assert.ok(!allowed(rail,lane,1.70));
  setWalk(start,lane);
  assert.ok(walkJump.takeOff()&&walkJump.takeOff());
  for(let i=0;i<65;i++){
   if(i<22)move(side*.078,0);
   walkJump.tick(1/60);
   assert.ok(walkJump.feet+1.78<=3.454);
  }
  assert.ok((pos.x-rail)*side>.4);
  assert.ok(!walkJump.airborne&&walkJump.feet<.1);
 }
});

test('屏下盆沿可以跳过并落在内圈，支柱和屏底保持实体',()=>{
 const {x,z,radius}=northPlan.screen;
 assert.ok(!allowed(x-radius,z,0)&&allowed(x-radius,z,.4));
 assert.ok(!allowed(x,z,.8)&&!allowed(x,z+3,1.6));
 setWalk(x-2.6,z);
 walkJump.takeOff();
 for(let i=0;i<55;i++){
  if(i<22)move(.078,0);
  walkJump.tick(1/60);
 }
 assert.ok(!walkJump.airborne&&pos.x>x-1.15);
 move(2,0);
 assert.ok(pos.x<x-.45);
});

test('两个穿堂的梁下净空与网格一致，跨中能走，柱身不能穿',()=>{
 scene.updateMatrixWorld(true);
 const visible=scene.children.filter(m=>m.visible&&m.isInstancedMesh);
 for(const id of ['yuanE','courtW']){
  const [a,b,n,s,,,,gap]=sitePlan[id],x=(a+b)/2,z=(n+s)/2;
  roundTrip([[a-.85,z],[b+.85,z]]);
  const light=new T.Raycaster(new T.Vector3(x,1,z),new T.Vector3(0,1,0),0,4).intersectObjects(visible,false)[0];
  assert.ok(light&&Math.abs(light.point.y-3.528)<.002);
  assert.ok(allowed(x,z,1.7)&&!allowed(x,z,1.8));
  assert.ok(!allowed(a,z-gap/2,.85)&&!allowed(b,z+gap/2,1.2));
 }
});

test('西门厅与南门厅可从侧面上下七级退台，门洞以外不能钻进楼体',()=>{
 for(const [x,z,dx,dz] of [[7.5,101.25,0,12],[37.8,119,16,0]]){
  setWalk(x,z);
  let high=0;
  for(let i=0;i<180;i++){
   const y=walkJump.feet;
   move(dx/180,dz/180);
   high=Math.max(high,walkJump.feet);
   assert.ok(!walkJump.airborne&&Math.abs(y-walkJump.feet)<.12);
  }
  assert.ok(high>1.09&&high<1.11);
  assert.ok(Math.hypot(pos.x-x-dx,pos.z-z-dz)<.01&&walkJump.feet<.1);
 }
 setWalk(42,124);move(0,-10);
 assert.ok(pos.z>=116.9&&pos.z<117.25);
});

test('第一、第三人称能在圆梦楼穿堂二段跳进天井，脚下随庭院抬高',()=>{
 for(const third of [false,true]){
  setWalk(-10,74.85);
  const view=campusScene.walkView;
  if(view.following()!==third)view.perspective();
  try{
   assert.ok(walkJump.takeOff()&&walkJump.takeOff());
   for(let i=0;i<150;i++){
    move(-.1,0);
    walkJump.tick(1/60);
    assert.ok(walkJump.feet+1.78<=3.61+.001)
   }
   assert.ok(!walkJump.airborne&&pos.x< -24.9&&Math.abs(walkJump.feet-.109)<.001)
  }finally{if(view.following())view.perspective()}
 }
});
