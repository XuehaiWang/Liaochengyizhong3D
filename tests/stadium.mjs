// 使用漫游页的模型装配逻辑，校验文件版本、网格、窗格实例和场地原点。
import {createHash} from 'node:crypto';
import {runInNewContext} from 'node:vm';
import test from 'node:test';
import assert from 'node:assert/strict';
import {T} from './support/indoor-model.mjs';
import {readBytes as read} from '../tools/modules.mjs';

const plan=runInNewContext(read('plan.js')+'\nstadiumPlan');
const code=['indoor/model.js','outdoor/sports/stand-weather.js','outdoor/sports/stand-loader.js']
 .map(name=>read(name).toString()).join('\n');
const load=runInNewContext(code+'\nloadStandModel',{
 T,TextDecoder,stadiumPlan:plan,uncertainty:[],highlight(){},addStandGraphics(){},$:()=>({getAttribute:()=>null}),
 fetch:async name=>({ok:true,json:()=>JSON.parse(read(name)),arrayBuffer:()=>Uint8Array.from(read(name)).buffer})
});

test('主席台模型与清单、总图一致，窗户共用几何，网格带有效顶点色和法线',async()=>{
 const bytes=read('assets/stadium/stadium.glb');
 const manifest=JSON.parse(read('assets/stadium/manifest.json'));
 assert.equal(createHash('sha256').update(bytes).digest('hex'),manifest.sha256);
 const group=await load();
 assert.equal(group.position.x,plan.x);
 assert.equal(group.position.z,plan.z);
 for(const id of ['StandWindow','StandGlass'])assert.equal(group.getObjectByName(id).count,10);
 for(const id of ['StageMetal','StepStone','DeckStone','StairSteel','JumpSand','JumpRim','ExerciseSteel']){
  const mesh=group.getObjectByName(id);
  assert.ok(mesh?.isInstancedMesh);
  const {position,normal,color}=mesh.geometry.attributes;
  assert.equal(normal.count,position.count);
  assert.equal(color.count,position.count);
  assert.ok(mesh.geometry.index.count>0);
  for(let i=0;i<position.count;i++){
   const len=Math.hypot(normal.getX(i),normal.getY(i),normal.getZ(i));
   assert.ok(Math.abs(len-1)<.002,id+' 法线');
  }
 }
 const deck=group.getObjectByName('StepStone').geometry;
 deck.computeBoundingBox();
 assert.ok(Math.abs(deck.boundingBox.max.y-plan.deck)<.01)
});
