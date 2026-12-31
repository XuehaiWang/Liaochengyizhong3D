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
