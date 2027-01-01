import test from 'node:test';
import assert from 'node:assert/strict';
import {campusScene, roundTrip} from '../support/outdoor-scene.mjs';
const {pos, move, setWalk, allowed, street, safeSpot, bankWalk, shore, west, westRoad, canalBridge, scene, geo, wetAreas, inspectionView, seasons, trunks, T} = campusScene;

test('沿运河道路到桥西头再回校，桥栏及斜墙从两侧都不可穿越', () => {
  roundTrip(street);
  roundTrip([[-118,-5],[-92,0],[-65,0],[-38,0],[0,0]]);
  for(const offset of [-3,3])roundTrip([[-117,-4.81+offset],[-97,-.96+offset]]);
  for(const [x,z,dz] of [[-94,-.38,6],[-95,-.5,6],[-117.95,-5,-5],[-117,-5,5]]) {
    setWalk(x,z);
    move(0,dz);
    assert.ok(Math.abs(pos.z-z)<4.15 && Math.abs(pos.z-z)>3,'桥面可走至栏前');
  }
  for (const x of [-53,-42]) {
    setWalk(x,27);move(x===-53?11:-11,0);
    assert.ok(Math.abs(pos.x+47.4)/Math.hypot(1,.4)>=.2+.2-1e-6&&(pos.x+47.4)*(x+47.4)>0);
  }
  const spot=safeSpot(-47.4,27);
  assert.ok(spot && allowed(...spot) && Math.hypot(spot[0]+47.4,spot[1]-27)>.54);
});

test('西岸步道两端与西门之间可往返，步行不能进入河道', () => {
  roundTrip([[-92,0],[-118,-5],[-123.83,-6]]);
  roundTrip(bankWalk);
  for(const path of [bankWalk,[...bankWalk].reverse()]){
    const [[x,z],[a,b]]=path,k=1.73/Math.hypot(a-x,b-z);
    for(const s of [-k,k])assert.ok(allowed(x+s*(b-z),z-s*(a-x)),'西岸路缘需有草坪承托');
  }
  for(let i=1;i<shore.length;i++) {
    const [a,b]=shore[i-1],[c,d]=shore[i],[u,v]=west[i-1],[w,k]=west[i];
    for(let z=b+1;z<k;z+=3){
      if(Math.abs(z)<12)continue;
      const eastX=a+(z-b)*(c-a)/(d-b),westX=u+(z-v)*(w-u)/(k-v);
      for(let x=westX+.5;x<eastX;x++)assert.ok(!allowed(x,z),[x,z].join(','));
    }
  }
  assert.ok(!allowed(-207,197));
});

test('西岸步道两侧均能往返，树冠扇面的最低点离开步行视线', () => {
  for(const offset of [-1.5,-1.15,1.5])roundTrip(bankWalk.map(([x,z])=>[x+offset,z]));
  // 严格检查整张叶片，包括透明角落。校外远景不参与近景步行。
  const mat=new T.Matrix4(),p=new T.Vector3();
  function onBank(x,z){
    const j=west.findIndex(([,t])=>t>=z);
    if(j<1)return false;
    const [a,b]=west[j-1],[c,d]=west[j];
    return x<a+(c-a)*(z-b)/(d-b);
  }
  const trees=trunks.filter(([x,z])=>onBank(x,z));
  let count=0;
  for(const mesh of seasons.crown){
    if(mesh.material.alphaTest<=.3)continue;
    const g=mesh.geometry.attributes.position;
    for(let i=0;i<mesh.count;i++){
      mesh.getMatrixAt(i,mat);
      const x=mat.elements[12],z=mat.elements[14];
      if(!onBank(x,z))continue;
      count++;
      assert.ok(mat.elements[5]>0);
      for(let k=0;k<g.count;k++){
        p.fromBufferAttribute(g,k).applyMatrix4(mat);
        assert.ok(p.y>=2.45,'西岸有低垂叶片 '+p.toArray().map(n=>n.toFixed(2)));
      }
    }
  }
  assert.ok(trees.length>0&&count>=trees.length*4,'每棵树至少四簇枝叶');
});

test('一中运河桥按记载的长宽和跨度放样，拱下过水，步行眼高跟随坡面', () => {
  const {length,width,span,water,point,along,across}=canalBridge;
  const parts=['canal-arch','canal-voussoirs','canal-deck'].map(name=>scene.getObjectByName(name));
  assert.ok(parts.every(m=>m?.isMesh));
  const u=[],t=[];
  for(const m of parts.slice(1)){
    const p=m.geometry.attributes.position;
    for(let i=0;i<p.count;i++){
      u.push(along(p.getX(i),p.getZ(i)));t.push(across(p.getX(i),p.getZ(i)));
    }
  }
  assert.equal(length,36);assert.equal(width,9);assert.equal(span,18);
  assert.ok(Math.abs(Math.max(...u)-Math.min(...u)-36)<.001);
  assert.ok(Math.abs(Math.max(...t)-Math.min(...t)-9)<.25,'装饰石略伸出桥身');
  const [x,z]=point(0,0),origin=new T.Vector3(x,water+.04,z);
  for(const sign of [-1,1]){
    const [a,b]=point(sign,0);
    const hit=new T.Raycaster(origin,new T.Vector3(a-x,0,b-z)).intersectObjects(parts,false)[0];
    assert.ok(hit&&Math.abs(hit.distance-9)<.001,'拱脚之间宽度');
  }
  const pond=wetAreas.find(a=>a.surface.geometry.attributes.bank);
  assert.ok(pond&&pond.y===water);
  const down=new T.Vector3(0,-1,0);
  for(let i=-6;i<=6;i++){
    const [a,b]=point(0,i);
    const hits=new T.Raycaster(new T.Vector3(a,water+1.4,b),down).intersectObjects([...parts,pond.surface],false);
    assert.equal(hits[0]?.object,pond.surface,'拱洞中央应能直接看见水面');
  }
  for(const offset of [-2.75,0,2.75]){
    let last=1.74;
    for(let i=-18;i<=18;i+=.25){
      const [a,b]=point(i,offset);
      if(i===-18)setWalk(a,b);else move(a-pos.x,b-pos.z);
      assert.ok(Math.hypot(pos.x-a,pos.z-b)<1e-5);
      const hit=new T.Raycaster(new T.Vector3(a,5,b),down).intersectObject(parts[2],false)[0];
      if(Math.abs(i)<18)assert.ok(hit&&Math.abs(pos.y-1.74-hit.point.y)<.002);
      assert.ok(Math.abs(pos.y-last)<.05);
      last=pos.y;
    }
  }
  roundTrip(westRoad);
});


test('树干根颈外扩并沿高度弯曲，西岸垂枝有净空且随树冠切换', () => {
  const p=geo.trunk.attributes.position,rings=new Map();
  for(let i=0;i<p.count;i++){
    const y=p.getY(i);
    if(!rings.has(y))rings.set(y,new T.Box3());
    rings.get(y).expandByPoint(new T.Vector3().fromBufferAttribute(p,i));
  }
  const sections=[...rings.entries()].sort(([a],[b])=>a-b).map(([,box])=>box);
  const size=box=>box.getSize(new T.Vector3()).x,mid=box=>box.getCenter(new T.Vector3());
  assert.ok(size(sections[0])>size(sections[2])*1.22);
  assert.ok(sections.some(box=>mid(box).setY(0).length()>.2));
  const m=scene.getObjectByName('canal-willows'),mat=new T.Matrix4();
  assert.ok(m?.isInstancedMesh&&m.count>0&&seasons.crown.includes(m));
  m.geometry.computeBoundingBox();
  for(let i=0;i<m.count;i++){
    m.getMatrixAt(i,mat);
    assert.ok(m.geometry.boundingBox.clone().applyMatrix4(mat).min.y>=2.64);
  }
  assert.ok(inspectionView('canal'));
  assert.ok(pos.x< -80&&pos.y>3);
});
