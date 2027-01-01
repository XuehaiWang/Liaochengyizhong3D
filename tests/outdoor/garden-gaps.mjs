import test from 'node:test';
import assert from 'node:assert/strict';
import {campusScene, roundTrip} from '../support/outdoor-scene.mjs';

const {move, setWalk, pos, walkJump: jump, eastBay, westShelter, eastCourt, campusClearance, northPlan} = campusScene;

// 使用真实起跳、移动、落地顺序，防止单纯去掉碰撞让人物直接穿过实物。
function leap(dx,dz,frames,double=false){
  assert.ok(jump.takeOff());
  let peak=jump.feet;
  for(let i=0;i<90;i++){
    if(double&&i===10)assert.ok(jump.takeOff());
    if(i<frames)move(dx/frames,dz/frames);
    jump.tick(1/60);
    peak=Math.max(peak,jump.feet);
  }
  assert.ok(!jump.airborne);
  return peak;
}

test('车棚西口绿篱能跃过，树池可横穿，真实树干仍挡住二段跳',()=>{
  setWalk(88.81,53);
  move(0,2.94);
  assert.ok(pos.z<53.9);
  setWalk(88.81,53);
  leap(0,2.94,44);
  assert.ok(pos.z>55.8);
  roundTrip([[86.4,60.7],[90.6,60.7]]);
  setWalk(86.4,58.61);
  leap(4.2,0,58,true);
  assert.ok(pos.x<88.5);
});

test('棚下跳跃受屋面限制，支架之间能通行，窗下绿带也能走',()=>{
  const {x,z,len,span,bays}=eastBay;
  const start=x-len/2,roof=3.18-span*.045/2;
  for(const [u,underside] of [[len/bays/2,roof-.369-.079/2],[.8,roof-.119-.13/2]]){
    setWalk(start+u,z);
    assert.ok(Math.abs(leap(0,0,55,true)+1.78-underside)<.002,'同一跨内条灯比横檩更低');
  }
  roundTrip([[105,51.7],[105,56.1]]);
  roundTrip([[westShelter.x,66.64],[-65.68,66.64]]);
});

test('沿河长棚的横梁、斜撑和屋脊分层，东车棚的外挑檐到边即止',()=>{
  const w=westShelter, ceiling=(x,z)=>campusClearance(x,z,.084)?.ceiling;
  const tie=w.ridge-w.drop*w.inset/w.half-.245-.055;
  for(let i=0;i<w.frames;i++){
    const z=w.post(0,i);
    assert.ok(Math.abs(ceiling(w.x,z)-tie)<.001);
    const brace=ceiling(w.x+w.inset-.4,z);
    assert.ok(brace>2.5&&brace<tie);
  }
  setWalk(w.x,w.post(0,3));
  assert.ok(Math.abs(leap(0,0,55,true)+1.78-tie)<.002);
  assert.ok(Math.abs(ceiling(w.x,w.post(0,3)+1)-(w.ridge-.269))<.001);
  const edge=w.x+w.half;
  assert.ok(ceiling(edge+.27,w.post(0,3))<3.08);
  assert.equal(ceiling(edge+.29,w.post(0,3)),Infinity);
  const {x,z,len,span}=eastBay,front=z+span/2,a=x-len/2+.9;
  assert.ok(ceiling(a,front+.29)<3.2);
  assert.equal(ceiling(a,front+.31),Infinity);
});

test('东庭横廊逐跨区分梁底与板底，南棚集水槽外可自由起跳',()=>{
  const {posts,z,shelter:p}=eastCourt,ceiling=(x,z)=>campusClearance(x,z,.14)?.ceiling;
  for(const x of posts){
    assert.equal(ceiling(x,z),3.985);
    assert.equal(ceiling(x+.75,z),4.16);
  }
  setWalk(p.x,p.z);
  assert.ok(Math.abs(leap(0,0,55,true)+1.78-3.324)<.002);
  assert.equal(ceiling(p.x,p.z-p.d/2-.24),3.2545);
  assert.equal(ceiling(p.x,p.z-p.d/2-.35),Infinity);
});

test('地理园弧廊每对柱间可站立，木撑、横梁、格栅和方亭飞檐分别限高',()=>{
  const g=northPlan.grove,[x,z]=g.pavilion;
  const at=(i,r)=>{
    const a=g.start+(g.end-g.start)*i/7;
    return campusClearance(g.x+r*Math.cos(a),g.z+r*Math.sin(a),.23)?.ceiling;
  };
  for(let i=0;i<=7;i++){
    assert.ok(at(i,5.19)>2.23&&at(i,5.19)<2.55);
    assert.equal(at(i,5.64),2.703);
    if(i<7)assert.equal(at(i+.5,5.64),3.03);
  }
  setWalk(x,z+2.25);
  assert.ok(Math.abs(leap(0,0,55,true)+1.78-3.147)<.002);
  assert.equal(campusClearance(x,z+2.65,.16).ceiling,Infinity);
  assert.equal(campusClearance(x,z,4.5),null);
  assert.equal(campusClearance(x,z,4.85).ceiling,Infinity);
});

test('九龙池无座开间和亭边斜座可以跳出，能落在石沿且不进水',()=>{
  setWalk(-47.42,106.08);
  leap(3.15,0,61);
  assert.ok(pos.x>-45);
  setWalk(-47.42,133.245);
  // 头先碰到 2.956 米横梁时仍持续按住前进，回落后从横梁和斜座之间通过。
  assert.ok(jump.takeOff());
  let cleared=false;
  for(let i=0;i<90;i++){
    if(i<55)move(2.75/47,0);
    jump.tick(1/60);
    if(Math.abs(pos.x+45.9575)<.21){
      assert.ok(jump.feet>=1.083-.001&&jump.feet+1.78<=2.956+.001);
      cleared=true;
    }
  }
  assert.ok(cleared&&!jump.airborne);
  assert.ok(pos.x>-45);
  setWalk(-37.5,118.25);
  leap(-2.56,0,60);
  assert.ok(Math.abs(jump.feet-.515)<.01);
  assert.ok(pos.x>-38.95&&pos.x<-38.5);
});
