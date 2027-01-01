import test from 'node:test';
import assert from 'node:assert/strict';
import {checkInscription} from '../support/inscription.mjs';
import {campusScene, roundTrip} from '../support/outdoor-scene.mjs';
const {pos, move, setWalk, allowed, scene, T} = campusScene;

test('西门简模也有前置校徽和“山東省聊城第一中學”九字轮廓',()=>{
  const title=scene.getObjectByName('westgate.letters');
  assert.ok(title?.isMesh&&title.geometry.index&&!title.material.map);
  const badge=scene.getObjectByName('westgate.badge');
  assert.ok(badge?.isMesh && badge.geometry.attributes.color && !badge.material.map);
  const crest=new T.Box3().setFromObject(badge);
  assert.ok(crest.max.z<new T.Box3().setFromObject(title).min.z);
  assert.ok(Math.abs(crest.max.z-crest.min.z-.89)<.01);
  checkInscription(T,title);
});

test('西门的两处墙头、南窗入口与开放车道互相衔接',()=>{
  for(const [x,z] of [[-46,-20.7],[-46,-16],[-46,-13.15],[-47.15,-9.5],[-42.27,-4.36],
    [-44.97,16.4],[-45.46,14.31],[-46.8,3.22],[-46.8,-3.26],[-47,5.1]]){
    assert.ok(!allowed(x,z),[x,z].join(','))
  }
  // 从外墙看牌匾、转角西窗、进校到南门扇前。释放已撤走的原简模花池位置。
  roundTrip([[-50.15,-10.71],[-50.15,-7.62],[-49.28,-7.62],[-49.28,0],[-44.8,0],[-44.8,-4.89]]);
  setWalk(-44.8,-4.89);move(0,-3);
  assert.ok(pos.z> -5.85,'不穿入值班室');
  setWalk(-50,9.5);move(8,0);
  assert.ok(pos.x< -47,'不穿过校名墙和花台');
  roundTrip([[-52,0],[-43,0],[-33,0],[-10,0]])
});

test('西门岗亭和校名墙檐下可以通行，原地二段跳受檐底限制',()=>{
 const {campusClearance:room,walkJump:j}=campusScene;
 roundTrip([[-44.7,0],[-44.7,-4.7],[-45.8,-4.7]]);
 roundTrip([[-45.05,0],[-45.05,10]]);
 for(const [x,z,limit] of [[-47.6,-7.2,2.644],[-44.7,-4.7,2.644],[-45.05,10,2.651],[-46,3.95,2.651]]){
  setWalk(x,z);
  assert.ok(Math.abs(room(x,z,0).ceiling-limit)<.001);
  assert.equal(room(x,z,1.1),null);
  let peak=0;
  const view=new T.PerspectiveCamera(67,16/9,.17,200);
  assert.ok(j.takeOff());
  for(let i=0;i<90;i++){
   if(i===10)assert.ok(j.takeOff());
   j.tick(1/60);
   peak=Math.max(peak,j.feet+1.78);
   view.position.copy(pos);view.near=.17;
   campusScene.liftWalkCamera(view);
   assert.ok(view.position.y+view.near/Math.cos(view.fov*Math.PI/360)<limit,'抬头不能透过檐板')
  }
  assert.ok(Math.abs(peak-limit)<.001,`檐底 ${limit}，头顶 ${peak}`);
  assert.ok(!j.airborne)
 }
});

test('西门空中横移不能穿过出檐，落地可继续走，八角亭和屋脊上方无无限高空气墙',()=>{
 const {campusClearance:room,walkJump:j}=campusScene;
 setWalk(-48.5,-7.2);
 assert.ok(j.takeOff()&&j.takeOff());
 for(let i=0;i<23;i++)j.tick(1/60);
 assert.ok(j.feet>1.5);
 move(1,0);
 assert.ok(pos.x< -48.12&&pos.x> -48.26);
 for(let i=0;i<60;i++)j.tick(1/60);
 move(-47.6-pos.x,0);
 assert.ok(Math.abs(pos.x+47.6)<1e-6);
 // 以相机大小探查檐板、八面围网和亭顶，不依赖角色能跳到这个高度。
 const probe=(x,z,y)=>room(x,z,y,0,.12,.17);
 assert.equal(probe(-47.8,-7.2,2.72),null);
 for(let i=0;i<8;i++){
  const a=i*Math.PI/4;
  assert.equal(probe(-44.71+2.06*Math.cos(a),-9.254+2.06*Math.sin(a),4.4),null)
 }
 assert.equal(probe(-44.71,-9.254,6.5),null);
 assert.ok(room(-44.71,-9.254,8.8));
 assert.ok(room(-46.26,9.4,4.1));
 assert.ok(room(-44.7,0,1.83))
});
