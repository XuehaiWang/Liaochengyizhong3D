import test from 'node:test';
import assert from 'node:assert/strict';
import {campusScene,roundTrip} from '../support/outdoor-scene.mjs';

const {T,scene,setWalk,move,pos,allowed,walkJump,westGarage:g,placeBook}=campusScene;

test('从西门右转，两条车道可走到地下库门再原路上坡，直行主路和校名墙背后仍可通行',()=>{
  for(const u of [-1.65,0,1.65]){
    const x=g.axis(g.mouth)+u;
    roundTrip([[-54,0],[x-2.1,0],[x-.5,.68],[x,2.4],
      ...g.line.slice(0,-1).map(([z,c])=>[c+u,z]),[g.axis(42)+u,42]]);
  }
  roundTrip([[-54,0],[-12,0]]);
  roundTrip([[-44.78,0],[-44.78,12]]);
  const [x,z]=placeBook.get('garage').pose;
  assert.ok(allowed(x,z)&&z<g.start);
  assert.ok(!allowed(g.axis(g.end),g.end));
  for(const z of [12,21,31,40])for(const s of [-1,1]){
    setWalk(g.axis(z),z);
    move(s*5,0);
    assert.ok(Math.abs(pos.x-g.axis(z))<g.half);
  }
});

test('车道表面与负标高步行连续吻合，三层地形均未封住坡道和库门',()=>{
  scene.updateMatrixWorld(true);
  const meshes=scene.children.filter(m=>m.visible&&m.isMesh&&!m.isInstancedMesh&&!m.material.transparent);
  const down=new T.Vector3(0,-1,0);
  setWalk(g.axis(6),6);
  let previous=walkJump.feet;
  for(let i=1;i<=182;i++){
    const z=6+i*.2,x=g.axis(z),h=g.level(z);
    move(x-pos.x,z-pos.z);
    assert.ok(Math.abs(walkJump.feet-h)<1e-5&&Math.abs(pos.y-1.74-h)<1e-5);
    assert.ok(!walkJump.airborne&&previous-h>=-1e-6&&previous-h<.03);
    previous=h;
    if(i%9&&i!==182)continue;
    for(const offset of [-2.9,0,2.9]){
      const hits=new T.Raycaster(new T.Vector3(x+offset,h+1.55,z),down,0,1.56).intersectObjects(meshes,false);
      assert.ok(hits.some(hit=>hit.object.name==='west-garage-drive'&&Math.abs(hit.point.y-h)<1e-4));
      assert.ok(hits[0].point.y<=h+.02,'地面穿过车道 '+[x+offset,z,h,hits[0].point.y]);
    }
  }
  assert.ok(previous< -3);
});

test('坡道传送与跳跃均以路面为准，库门过梁下限高，回到校门复位',()=>{
  for(const z of [17,26,40]){
    setWalk(g.axis(z),z);
    assert.ok(Math.abs(pos.z-z)<1e-6&&Math.abs(walkJump.feet-g.level(z))<1e-6);
    assert.ok(walkJump.takeOff()&&walkJump.takeOff());
    for(let i=0;i<100;i++){
      walkJump.tick(1/60);
      if(z===40)assert.ok(walkJump.feet+1.78<=-.52+1e-5);
    }
    assert.ok(!walkJump.airborne&&Math.abs(walkJump.feet-g.level(z))<1e-6);
  }
  setWalk(-41,0);
  assert.ok(walkJump.feet>=0&&!walkJump.airborne);
});
