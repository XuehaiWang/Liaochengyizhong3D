import test from 'node:test';
import assert from 'node:assert/strict';
import {campusScene, roundTrip} from '../support/outdoor-scene.mjs';
const {uncertainty, allowed, hoops, oval, inner, laneCount, laneWidth, pitchCenter, scene} = campusScene;

test('田径场八条跑道逐道绕行，双向经过直道和弯道', () => {
  assert.equal(laneCount,8);
  for (let i=0; i<laneCount; i++) {
    const lane = oval(inner+(i+.5)*laneWidth);
    roundTrip([...lane,lane[0]]);
  }
});

test('主席台两侧均可登台往返，平台与梯口没有断层，栏杆和后墙有阻挡',()=>{
 const {stadiumPlan:p,stadiumHeightAt:height,move,setWalk,pos}=campusScene;
 const {x,z,foot,deck,tread,count}=p;
 for(const s of [-1,1]){
  const top=x+s*9.57;
  roundTrip([[x,z-2],[x,z+.94],[top,z+.94],[top,z+2.84],[x,z+2.84],[x,z+p.curtain-.62]]);
  setWalk(x+s*(foot-tread/2),z+.94);
  for(let i=1;i<=count;i++){
   move(s*tread,0);
   const y=p.grade+i*(deck-p.grade)/count;
   assert.ok(Math.abs(pos.y-1.74-y)<1e-6);
   assert.ok(Math.abs(height(pos.x,pos.z)-y)<1e-6);
  }
  assert.equal(height(top,z+.92),deck);
  for(const [u,v] of [[6,.04],[10.64,1],[9,p.post+.2],[15.6,2.19]])assert.ok(!allowed(x+s*u,z+v));
 }
 assert.ok(allowed(x,z+p.front)&&allowed(x,z+7)&&!allowed(x,z+p.curtain));
 assert.equal(height(x,0),null);
});

test('台前可以直接走落，保留一次空中跳，台基不能从下往上穿',()=>{
 const {stadiumPlan:p,walkJump:j,move,setWalk,pos}=campusScene;
 const {x,z,front,deck,grade}=p;
 assert.ok(p.curtain-front>13&&z-pitchCenter[1]-inner-laneCount*laneWidth>6);
 setWalk(x,z+front+.9);
 move(0,-1.61);
 assert.ok(j.airborne&&j.feet>=deck);
 j.tick(.1);
 assert.ok(j.velocity<0&&j.lift>2.8);
 assert.ok(j.takeOff());
 assert.ok(!j.takeOff());
 for(let i=0;i<25;i++)j.tick(.08);
 assert.ok(!j.airborne&&j.lift===0);
 assert.ok(Math.abs(pos.y-1.74-grade)<1e-6);
 move(0,2);
 assert.ok(pos.z<z+front);
 j.takeOff();j.takeOff();
 for(let i=0;i<18;i++){
  j.tick(.08);move(0,.2);
  assert.ok(pos.z<z+front);
 }
 assert.equal(j.airborne,false)
});

test('台上助跑跳离边缘时高度连续，可以落在场前空地，两段跳在落地后恢复',()=>{
 const {stadiumPlan:p,walkJump:j,move,setWalk,pos}=campusScene;
 setWalk(p.x,p.z+2.4);
 assert.ok(j.takeOff());j.tick(.1);
 const feet=j.feet;
 move(0,-1.58);
 assert.ok(Math.abs(j.feet-feet)<1e-6);
 assert.ok(j.takeOff()&&!j.takeOff());
 for(let i=0;i<80;i++){j.tick(.02);move(0,-.07)}
 assert.ok(pos.z<p.z&&!j.airborne);
 assert.ok(j.takeOff());
 setWalk(p.x,p.z+2);
 assert.ok(!j.airborne&&j.lift===0);
});

test('人称切换不会刷新二段跳，飞行清空离地状态',()=>{
 const {walkJump:j,walkView:view,changeMode,setWalk,stadiumPlan:p}=campusScene;
 setWalk(p.x,p.z+9);
 assert.ok(!view.following()&&j.takeOff());
 j.tick(.1);
 const height=j.feet;
 view.perspective();
 assert.ok(view.following()&&j.feet===height&&j.takeOff());
 view.perspective();
 assert.ok(!view.following()&&!j.takeOff());
 changeMode('fly');
 assert.ok(!j.airborne&&!j.takeOff());
 setWalk(p.x,p.z+9);
});

test('跳远区和单杠不挡跑道，走过起跳板能踩到沙面',()=>{
 const {stadiumPlan:p,stadiumHeightAt:height}=campusScene;
 const [a,b]=p.sand,[x,z]=p.bars;
 roundTrip([[a,b+34],[a,b]]);
 assert.ok(height(a,b)>height(a,b+6));
 assert.ok(!allowed(x,z)&&!allowed(x+7.6,z));
 roundTrip([[x-1,z-1],[x+11,z-1]]);
});

test('六片篮球场中线通畅，篮架底座阻挡步行', () => {
  for (const dz of [-hoops.dz,0,hoops.dz]) {
    const t=hoops.z+dz;
    roundTrip([[hoops.x-16,t],[hoops.x+16,t]]);
    for (const dx of [-hoops.dx,hoops.dx]) for (const s of [-1,1]) {
      assert.ok(!allowed(hoops.x+dx,t+s*15.05),'篮架底座');
    }
  }
});

test('两座大球门和四座小球门均可走到门线，不能穿过门柱和后网', () => {
  const [x,z]=pitchCenter;
  for (const s of [-1,1]) {
    const end=x+s*47.17, side=z+s*32.95;
    roundTrip([[x,z],[end,z]]);
    assert.ok(!allowed(end,z+3.64) && !allowed(end+1.6*s,z));
    for (const u of [x-23.5,x+23.5]) {
      roundTrip([[u,z],[u,side]]);
      assert.ok(!allowed(u+2.5,side) && !allowed(u,side+s));
    }
  }
});

test('跑道和绿面之间的球场西栏不压线，四段拦网均有阻挡，三排中线可横穿',()=>{
  const fence=scene.getObjectByName('track-side-fence');
  assert.ok(fence&&uncertainty.includes(fence.material)&&fence.material.forceSinglePass);
  const vertices=fence.geometry.attributes.position;
  const x=vertices.getX(0),track=Math.max(...oval(inner+laneWidth*laneCount+.036).map(p=>p[0]));
  assert.ok(x-.11>track+.09&&x+.11<hoops.x-hoops.dx-7.5-.09);
  for(let i=0;i<vertices.count;i+=4){
    const a=vertices.getZ(i),b=vertices.getZ(i+2);
    assert.ok(b-a>2&&b-a<3);
    for(const t of [a,(a+b)/2,b])assert.ok(!allowed(x,t));
    for(const s of [-1,1])assert.ok(allowed(x+s*.53,(a+b)/2));
  }
  for(const t of [hoops.z-hoops.dz,hoops.z,hoops.z+hoops.dz]){
    for(const z of [t-.68,t,t+.68])roundTrip([[71,z],[108,z]]);
  }
  for(const t of [147.41,239.31])roundTrip([[74,t],[77,t]]);
  for(const s of [-1,1])roundTrip([[x+s*.53,147.5],[x+s*.53,239.36]]);
});
