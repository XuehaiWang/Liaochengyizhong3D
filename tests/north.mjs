// 北院精模与全校坐标、花盆/五金实例和楼顶校名。
import test from 'node:test';
import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import {runInNewContext} from 'node:vm';
import {readBytes as read} from '../tools/modules.mjs';
import {T} from './support/indoor-model.mjs';

test('北院清单、模型、总图同版，实例保留法线、顶点色和对齐位置',async()=>{
 const bytes=read('assets/north/north.glb');
 const data=JSON.parse(read('assets/north/manifest.json'));
 assert.equal(data.sha256,createHash('sha256').update(bytes).digest('hex'));
 const plan=runInNewContext(read('plan.js')+'\nnorthPlan');
 const source=['scene/regions.js','indoor/model.js','finish/exterior.js','finish/north.js','outdoor/buildings/north-detail.js']
   .map(path=>read(path).toString()).join('\n');
 const load=runInNewContext(source+'\nloadNorthModel',{
  T,TextDecoder,northPlan:plan,uncertainty:[],highlight(){},$:()=>({getAttribute:()=>null}),
  fetch:async name=>({ok:true,json:()=>JSON.parse(read(name)),arrayBuffer:()=>Uint8Array.from(read(name)).buffer})
 });
 const group=await load(),part=id=>group.getObjectByName(id);
 const s=plan.screen;
 assert.equal(part('Pot').count,s.pots);
 assert.equal([0,1,2].reduce((n,j)=>n+part('Petals'+j).count,0),s.pots);
 assert.equal(part('RafterEnds').count,50);
 assert.equal(part('ShelterClips').count,2*(plan.shelter.bays+1));
 assert.equal(part('Condenser').count,45);
 assert.ok(part('GardenRock')&&part('BridgeSills')&&part('Soffit')&&part('Meridian'));
 const temp=new T.Matrix4();
 for(let i=0;i<s.pots;i++){
  part('Pot').getMatrixAt(i,temp);
  const p=new T.Vector3().setFromMatrixPosition(temp);
  assert.ok(Math.abs(Math.hypot(p.x-s.x,p.z-s.z)-s.radius)<.00001)
 }
 for(const mesh of group.children){
  const {position:p,normal:n,color}=mesh.geometry.attributes;
  assert.ok(p.count>0&&color.count===p.count&&n.count===p.count,mesh.name);
  for(let i=0;i<p.count;i++){
   const len=Math.hypot(n.getX(i),n.getY(i),n.getZ(i));
   assert.ok(Math.abs(len-1)<.003,mesh.name+' 法线 '+i);
  }
  mesh.computeBoundingBox();
  assert.ok(!mesh.boundingBox.isEmpty()&&Number.isFinite(mesh.boundingBox.max.y));
 }
 const letters=part('SchoolName').boundingBox;
 assert.equal(plan.letters.text,'山东省聊城第一中学');
 assert.ok(letters.max.y-letters.min.y>1.65&&letters.min.y>plan.letters.floor+.63);
 assert.ok(letters.min.z>-25.3&&letters.max.z<13.2);
 assert.ok(part('BridgeSills').boundingBox.min.y>5);
});
