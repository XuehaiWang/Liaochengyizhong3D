import test from 'node:test';
import assert from 'node:assert/strict';
import {campusScene, roundTrip} from './support/outdoor-scene.mjs';
const {sitePlan, scene, finish, T, pos, setWalk, allowed} = campusScene;
const office=(u,v)=>[.3+u,sitePlan.office[3]+v];
const yifu=(u,v)=>[sitePlan.yifu[0]-v,-.4+u];

test('北院门厅的台阶跟随两种雨棚的进深，柱脚与闭门均阻挡，能在柱间横穿',()=>{
 for(const [point,pillar,reach,run] of [[office,4.71,2.62,4.03],[yifu,4.86,2.21,3.41]]){
  for(const s of [-1,1]){
   assert.ok(!allowed(...point(s*pillar,reach)));
   assert.ok(!allowed(...point(s*.82,.74)));
   roundTrip([point(s*3.1,5.3),point(s*3.1,1.36),point(0,1.36)]);
  }
  let previous=1.74;
  for(let k=0;k<=30;k++){
   setWalk(...point(0,run+.2-k*.05));
   assert.ok(pos.y>=previous-1e-7&&pos.y-previous<.025);
   previous=pos.y;
  }
  assert.ok(Math.abs(previous-2.21)<1e-6);
 }
 setWalk(...office(0,3.69));
 assert.ok(pos.y>1.87);
 setWalk(...yifu(0,3.69));
 assert.equal(pos.y,1.74);
});

test('办公楼三组对开与逸夫楼两组对开均使用反光玻璃，台基使用风化石板',()=>{
 for(const [point,doors] of [[office,6],[yifu,4]]){
  const [x,z]=point(0,0),turned=point===yifu;
  const m=new T.Matrix4();
  let leaves=0,slabs=0;
  scene.traverse(mesh=>{
   if(!mesh.isInstancedMesh)return;
   const surface=mesh.geometry.getAttribute('surfaceId');
   if(!surface)return;
   for(let i=0;i<mesh.count;i++){
    mesh.getMatrixAt(i,m);
    const e=m.elements;
    const u=turned?e[14]-z:e[12]-x,v=turned?x-e[12]:e[14]-z;
    if(Math.abs(u)>5.4||v<.3||v>4.1)continue;
    if(surface.getX(i)===finish.glass&&Math.abs(v-.55)<.002&&e[5]>2)leaves++;
    if(surface.getX(i)===finish.stepSlab&&e[13]<.52)slabs++;
   }
  });
  assert.equal(leaves,doors);
  assert.ok(slabs>=27);
 }
});
