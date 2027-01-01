import test from 'node:test';
import assert from 'node:assert/strict';
import {campusScene} from '../support/outdoor-scene.mjs';

const {landingRunout,setWalk,pos,move,walkJump:j,sitePlan,stadiumPlan,eastCourt}=campusScene;
const hit={speed:7.6,jumps:2,drop:0,overGoal:false};
const {pitchCenter:[cx,cz]}=campusScene;

function runJump(x,z,dx,dz,{fps=60,speed=3.65,second=.16}={}){
 const dt=1/fps,mx=dx*speed*dt,mz=dz*speed*dt;
 setWalk(x,z);
 assert.equal(j.landing,null);
 assert.ok(j.takeOff());
 let peak=0;
 for(let i=0;i<2*fps&&j.airborne;i++){
  if(i===Math.round(second*fps))assert.ok(j.takeOff());
  move(mx,mz);j.tick(dt);peak=Math.max(peak,j.feet)
 }
 assert.ok(j.landing);
 const roll=landingRunout(),started=roll.begin(j.landing,mx,mz,dt,Math.atan2(dx,-dz));
 return {roll,started,peak,dt}
}

test('平地冲刺、普通助跑的单跳和二段跳都不翻滚，不增加落地位移',()=>{
 for(const fps of [24,60,120])for(const speed of [3.65,9.49])for(const second of [-1,.16]){
  const {roll,started,peak,dt}=runJump(cx,cz,0,-1,{fps,speed,second});
  assert.equal(j.landing.jumps,second<0?1:2);
  assert.ok(peak<2&&!started&&!j.landing.overGoal);
  const z=pos.z;
  j.tick(dt);assert.equal(j.landing,null);
  roll.tick(dt);assert.equal(pos.z,z)
 }
});

test('西桥前路面和两侧低地的单跳、二段跳能落地，停步或继续走都不会卡在腾空姿势',()=>{
 for(const [x,z,moving] of [[-78,0,true],[-74,0,false],[-74,9,false],[-77,-9,false]]){
  for(const fps of [120,30,60,144,240])for(const second of [false,true]){
   setWalk(x,z);
   const ground=j.feet,dt=1/fps;
   assert.ok(ground<0);
   assert.ok(j.takeOff());
   let landed=0;
   for(let i=0;i<fps*1.5;i++){
    if(second&&i===Math.round(fps*.17))assert.ok(j.takeOff());
    if(moving&&i<fps)move(3.65*dt,0);
    j.tick(dt);
    if(j.landing)landed++
   }
   assert.equal(landed,1,'落地次数 '+[x,z,fps,second]);
   assert.equal(j.airborne,false);
   assert.equal(j.feet,ground);
   assert.equal(j.lift,0);
   assert.equal(j.velocity,0);
   assert.equal(j.jumps,0);
   if(moving){
    const start=pos.x;
    move(-.15,0);j.tick(dt);
    assert.ok(pos.x<start&&!j.airborne)
   }
   assert.ok(j.takeOff()&&j.jumps===1)
  }
 }
 setWalk(cx,cz)
});

test('六座球门从两侧都能跨过，脚底高于横梁且落地越过整张球网才翻滚',()=>{
 for(const s of [-1,1])for(const [x,z,dx,dz,depth,height] of [
  [cx+s*47.17,cz,s,0,1.8,2.58],
  [cx-23.5,cz+s*32.95,0,s,1.28,2.09],
  [cx+23.5,cz+s*32.95,0,s,1.28,2.09]
 ])for(const dir of [1,-1]){
  const d=dir===1?1.7:-depth-1.2;
  const {roll,started,peak,dt}=runJump(x-d*dx,z-d*dz,dx*dir,dz*dir);
  assert.ok(peak>height&&started&&j.landing.overGoal);
  const end=(pos.x-x)*dx+(pos.z-z)*dz;
  assert.ok(dir===1?end>depth:end<0);
  const start=pos.clone();
  for(let i=0;i<60;i++)roll.tick(dt);
  assert.ok(!roll.active);
  assert.ok(Math.abs((pos.x-start.x)*dx*dir+(pos.z-start.z)*dz*dir-2.18)<1e-6)
 }
});

test('从球门侧边、门柱或门下经过，或者腾空后折返，不算越过球门',()=>{
 const x=cx+47.17;
 for(const offset of [3.64,4.8]){
  const result=runJump(x-1.7,cz+offset,1,0);
  assert.ok(!result.started&&!j.landing.overGoal&&result.peak<2)
 }
 const low=runJump(x-.8,cz,1,0,{second:-1});
 assert.ok(!low.started&&!j.landing.overGoal);
 setWalk(x-1.7,cz);j.takeOff();
 for(let i=0;i<120&&j.airborne;i++){
  if(i===10)j.takeOff();
  move((i<38?1:-1)*3.65/60,0);j.tick(1/60)
 }
 assert.ok(pos.x<x&&!j.landing.overGoal)
});

test('主席台净落差 2.995 米不滚，体育馆二层越栏下落超过 3 米才滚，距离不随帧率变化',()=>{
 const p=stadiumPlan,dt=1/60;
 for(const fps of [24,60,120]){
  const roll=landingRunout(),dz=-3.65/fps;
  setWalk(p.x,p.z+p.front+1);
  for(let i=0;i<2*fps&&!j.landing;i++){move(0,dz);j.tick(1/fps)}
  assert.ok(Math.abs(j.landing.drop-2.995)<1e-5);
  assert.ok(!roll.begin(j.landing,0,dz,1/fps,0));
  setWalk(154.4,119);move(0,11);move(-16,0);move(0,-3);
  j.takeOff();j.takeOff();
  for(let i=0;i<2*fps&&!j.landing;i++){move(0,dz);j.tick(1/fps)}
  assert.ok(j.landing.drop>4&&roll.begin(j.landing,0,dz,1/fps,0));
  const start=pos.z;
  let frames=0;
  while(roll.active&&frames<fps){
   assert.ok(roll.phase>=0&&roll.phase<=1);
   roll.tick(1/fps);frames++
  }
  assert.equal(frames,Math.ceil(.79*fps));
  assert.ok(Math.abs(pos.z-start+2.18)<1e-5)
 }
 const roll=landingRunout(),high={...hit,drop:3};
 setWalk(cx,cz);
 assert.ok(!roll.begin({...hit,drop:2.9999},0,-.15,dt,0));
 assert.ok(!roll.begin(high,0,0,dt,0));
 assert.ok(!roll.begin(high,0,.06,dt,0));
 assert.ok(roll.begin(high,0,-.06,dt,0));
 setWalk(cx,cz);assert.ok(!roll.active);
 roll.tick(dt);assert.equal(pos.z,cz)
});

test('体育馆墙前、廊柱旁和主席台临空边缘即使脚下可站也不得翻滚',()=>{
 const roll=landingRunout(),p=stadiumPlan;
 for(const [x,z,sign] of [
  [154.4,sitePlan.gym[2]-1.55,1],
  [eastCourt.posts[1]+.48,eastCourt.z-1.6,1],
  [p.x,p.z+p.front+1.5,-1]
 ]){
  setWalk(x,z);assert.equal(pos.x,x);assert.equal(pos.z,z);
  assert.ok(!roll.begin({...hit,drop:3},0,.06*sign,1/60,sign===1?Math.PI:0),'不安全落点 '+[x,z]);
  roll.tick(.1);assert.equal(pos.z,z)
 }
});

test('跃过普通矮栏、从主席台梯栏落下不足三米，均屈膝缓冲',()=>{
 const rail=campusScene.scene.getObjectByName('track-side-fence').geometry.attributes.position.getX(0);
 for(const [x,z,dx,dz] of [[rail-1.2,158,1,0],[6.8,244.58,0,-1]]){
  const {started}=runJump(x,z,dx,dz,{second:.15});
  assert.ok((pos.x-x)*dx+(pos.z-z)*dz>2.8);
  assert.ok(!started&&!j.landing.overGoal&&j.landing.drop<2)
 }
});

test('人物避让读取真实墙面、廊柱、低柱脚和树干，越过柱脚后只保留上部',()=>{
 const {campusClearance,trunks}=campusScene;
 function nearby(x,z,h){
  const result=[];
  campusClearance.bodySpace(x,z,h,(dx,dz,r,bottom,top)=>{
   result.push({gap:Math.hypot(dx,dz)-r,top,r})
  });
  return result
 }
 const wall=nearby(129,sitePlan.gym[2]-.21,.018);
 assert.ok(wall.some(p=>Math.abs(p.gap-.21)<1e-6));
 const x=eastCourt.posts[1]+.44,z=eastCourt.z-1.88;
 const base=nearby(x,z,.105),above=nearby(x,z,.60);
 assert.ok(base.some(p=>Math.abs(p.gap-.206)<1e-6&&Math.abs(p.top-.464)<1e-6));
 assert.ok(!above.some(p=>p.gap<.26)&&above.some(p=>Math.abs(p.gap-.27)<1e-6));
 const [u,v,r]=trunks[10];
 assert.ok(nearby(u+r+.01,v,0).some(p=>p.r>0&&Math.abs(p.gap-.21)<1e-6));
});
