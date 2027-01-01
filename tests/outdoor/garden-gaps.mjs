import test from 'node:test';
import assert from 'node:assert/strict';
import {campusScene, roundTrip} from '../support/outdoor-scene.mjs';

const {move, setWalk, pos, walkJump: jump, eastBay, westShelter} = campusScene;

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
  const {x,z,len}=eastBay;
  setWalk(x-len/2+1.7,z);
  const top=leap(0,0,55,true);
  assert.ok(top>.8&&top<1.22);
  roundTrip([[105,51.7],[105,56.1]]);
  roundTrip([[westShelter.x,66.64],[-65.68,66.64]]);
});

test('九龙池无座开间和亭边斜座可以跳出，能落在石沿且不进水',()=>{
  setWalk(-47.42,106.08);
  leap(3.15,0,61);
  assert.ok(pos.x>-45);
  setWalk(-47.42,133.245);
  leap(2.75,0,47);
  assert.ok(pos.x>-45);
  setWalk(-37.5,118.25);
  leap(-2.56,0,60);
  assert.ok(Math.abs(jump.feet-.515)<.01);
  assert.ok(pos.x>-38.95&&pos.x<-38.5);
});
