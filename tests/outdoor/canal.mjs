import test from 'node:test';
import assert from 'node:assert/strict';
import {campusScene, roundTrip} from '../support/outdoor-scene.mjs';
const {pos, move, setWalk, allowed, street, safeSpot, bankWalk, shore, west, seasons, trunks, T} = campusScene;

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
    assert.ok(Math.abs(pos.x+47.4)>.53&&(pos.x+47.4)*(x+47.4)>0);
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
