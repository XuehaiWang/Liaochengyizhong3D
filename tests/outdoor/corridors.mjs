import test from 'node:test';
import assert from 'node:assert/strict';
import {campusScene, roundTrip} from '../support/outdoor-scene.mjs';
const {
  pos, move, setWalk, allowed, sitePlan, scene, avenueCenter, avenueSpan, avenueLink,
  eastCourt, T
} = campusScene;

test('栋梁大道连廊保留两排十四格窗，玻璃之间通透，顶板与女儿墙上下接合',()=>{
  const {north,south,panes,bays,accents,deck}=avenueLink;
  assert.equal(bays,14);
  assert.equal(panes.length,2);
  assert.equal(accents.map(row=>row.join(',')).join('/'),'0,6,7,13/2,4,9,11');
  const glass=scene.children.filter(m=>m.name==='avenue-glass');
  assert.equal(glass.length,2);
  scene.updateMatrixWorld(true);
  const pieces=scene.children.filter(m=>m.visible&&(m.isInstancedMesh||glass.includes(m)));
  const ray=(a,b,d)=>new T.Raycaster(new T.Vector3(...a),new T.Vector3(...b),0,d).intersectObjects(pieces,false);
  for(const [lo,hi] of panes){
    const x=sitePlan.yuanN[1]+5.5*avenueSpan/bays;
    const hits=ray([x,(lo+hi)/2,north-.5],[0,0,1],south-north+1);
    const layers=new Set(hits.map(h=>h.object));
    assert.equal(layers.size,2);
    for(const g of glass)assert.ok(layers.has(g)&&g.material.transparent&&!g.material.depthWrite);
  }
  for(const z of [north,south]){
    const hit=ray([avenueCenter,deck+1,z],[0,-1,0],2)[0];
    assert.ok(hit&&hit.point.y>deck+.58);
  }
  const roof=ray([avenueCenter,deck+1,(north+south)/2],[0,-1,0],2)[0];
  assert.ok(roof&&Math.abs(roof.point.y-deck)<.001);
  for(const x of [-2.75,.1,3.75])roundTrip([[x,north-4],[x,south+4]]);
});

test('栋梁大道桥下能二段跳，低梁、板面与玻璃有碰撞，两排窗墙之间仍留空',()=>{
  const {campusClearance:space,walkJump:jump}=campusScene;
  const {north,south,deck,panes}=avenueLink;
  const x=avenueCenter,z=(north+south)/2;
  assert.equal(space(x,z,0).ceiling,5.049);
  assert.equal(space(x,z+(south-north)/14,0).ceiling,5.19);
  assert.equal(space(x,z,4),null);
  for(const [lo,hi] of panes){
    assert.equal(space(x,z,lo).ceiling,hi);
    for(const edge of [north,south])assert.equal(space(x,edge,lo),null);
  }
  assert.equal(space(x,z,deck).top,deck);
  assert.equal(space(x,north,deck),null);
  setWalk(x,z-1.3);
  assert.ok(jump.takeOff()&&jump.takeOff());
  for(let i=0;i<75;i++){
    if(i<44)move(0,.06);
    jump.tick(1/60);
  }
  assert.ok(!jump.airborne&&pos.z>z+1.3);
});

test('东庭上空的五根格栅按各自投影阻挡，格栅之间保持通透',()=>{
  const {campusClearance:space}=campusScene;
  for(let j=0;j<5;j++){
    const x=eastCourt.right-5.72+1.31*j;
    assert.equal(space(x,76.5,5).ceiling,14.705);
    if(j===4)continue;
    assert.equal(space(x+.655,76.5,5).ceiling,Infinity);
    assert.equal(space(x+.655,77.8,5).ceiling,14.285);
  }
});

test('从栋梁大道穿过西翼走廊到东庭，廊下三线、三条园路和南棚均可往返',()=>{
  const {z,posts,paths}=eastCourt;
  for(const delta of [-1.1,0,1.1])roundTrip([[0,z+delta],[21.6,z+delta],[68.9,z+delta]]);
  for(const a of posts)for(const side of [-1,1])assert.ok(!allowed(a,z+side*1.88));
  for(const [,pts] of paths){
    const curve=new T.CatmullRomCurve3(pts.map(([x,z])=>new T.Vector3(x,0,z)));
    const line=curve.getPoints(140).map(p=>[p.x,p.z]);
    roundTrip(line);
    if(pts.length===4)roundTrip([line.at(-1),[line.at(-1)[0],z]]);
  }
  roundTrip([[0,z],[49.18,z],[49.18,97.03],[51.99,97.03],[51.99,93.2]]);
});

test('南棚四根柱脚有碰撞，棚下中心可通行并有实际顶盖',()=>{
  const {columns,rows,x,z}=eastCourt.shelter;
  for(const a of columns)for(const b of rows)assert.ok(!allowed(a,b));
  assert.ok(allowed(x,z));
  scene.updateMatrixWorld(true);
  const ray=new T.Raycaster(new T.Vector3(x,1.75,z),new T.Vector3(0,1,0),0,2);
  const hit=ray.intersectObjects(scene.children.filter(m=>m.visible&&m.isInstancedMesh),false)[0];
  assert.ok(hit&&hit.distance>1.3);
});

test('东庭三级石阶接到同高平台，柱脚避开踏面，侧墙阻挡横穿',()=>{
  const {stage:a}=eastCourt;
  scene.updateMatrixWorld(true);
  const pieces=scene.children.filter(m=>m.visible&&m.isInstancedMesh);
  // 先查实物高度，避免只测视线而漏掉悬空或下沉的踏面。
  for(let i=0;i<=a.count;i++){
    const z=a.foot-(i+.5)*a.tread;
    const ray=new T.Raycaster(new T.Vector3(a.x,1,z),new T.Vector3(0,-1,0),0,1);
    const hit=ray.intersectObjects(pieces,false)[0];
    assert.ok(hit&&Math.abs(hit.point.y-.103-Math.min(i+1,a.count)*a.rise)<.001);
  }
  for(const dx of [-2,0,2]){
    const path=Array.from({length:31},(_,i)=>[a.x+dx,a.foot+.27-.08*i]);
    roundTrip(path);
    setWalk(...path[0]);
    for(const [x,z] of path){
      const last=pos.y;
      move(x-pos.x,z-pos.z);
      assert.ok(pos.y>=last-1e-6&&pos.y-last<.025);
    }
    assert.ok(Math.abs(pos.y-1.74-a.rise*a.count)<1e-5);
  }
  roundTrip([[a.x-4.55,79],[a.x+4.55,79]]);
  for(const side of [-1,1]){
    assert.ok(!allowed(a.x+side*a.half,79));
    assert.ok(!allowed(a.x+side*(a.half-.5),a.foot-a.count*a.tread));
  }
});
