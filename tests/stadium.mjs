// 使用漫游页的模型装配逻辑，校验文件版本、网格、窗格实例和场地原点。
import {createHash} from 'node:crypto';
import {runInNewContext} from 'node:vm';
import test from 'node:test';
import assert from 'node:assert/strict';
import {T} from './support/indoor-model.mjs';
import {readBytes as read} from '../tools/modules.mjs';

const plan=runInNewContext(read('plan.js')+'\nstadiumPlan');
const code=['scene/regions.js','indoor/model.js','finish/exterior.js','outdoor/sports/stand-weather.js','outdoor/sports/stand-loader.js']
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

test('十二个篮圈向内，框网共用变换，六对篮架紧贴各自的底座',async()=>{
 const group=await load(), {hoops,hoopHardware:h}=plan;
 const rim=group.getObjectByName('HoopRing');
 const parts=['HoopPane','HoopSteel','HoopCord'].map(id=>group.getObjectByName(id));
 assert.equal(rim.count,12);
 assert.ok(parts[0].material.transparent&&!parts[0].material.depthWrite);
 assert.ok(parts[2].geometry.index.count>1000);
 for(const mesh of parts){
  assert.equal(mesh.count,12);
  assert.deepEqual(mesh.instanceMatrix.array,rim.instanceMatrix.array)
 }
 const mat=new T.Matrix4(),expected=new Set();
 for(let i=0;i<rim.count;i++){
  rim.getMatrixAt(i,mat);
  const foot=new T.Vector3().applyMatrix4(mat).add(group.position);
  const center=new T.Vector3(0,h.height,h.post+h.rim).applyMatrix4(mat).add(group.position);
  const row=Math.round((foot.z-hoops.z)/hoops.dz);
  const side=Math.sign(foot.x-hoops.x),z=hoops.z+row*hoops.dz;
  const end=Math.sign(foot.z-z);
  assert.ok(Math.abs(row)<=1&&Math.abs(foot.x-hoops.x-side*hoops.dx)<.001);
  assert.ok(Math.abs(foot.z-z-end*(h.baseline+h.post))<.001);
  assert.ok(Math.abs(center.z-z-end*(h.baseline-h.rim))<.001);
  assert.ok(Math.abs(center.y-3.05)<.001);
  expected.add([row,side,end].join('/'))
 }
 assert.equal(expected.size,12);
 for(const [id,count] of Object.entries({GymDownpipe:4,GymLouvers:3,GymRail:1,
    GymCanopy:1,RoadGrate:plan.drainX.length*2+4,RoadCover:6})){
  const mesh=group.getObjectByName(id);
  assert.equal(mesh.count,count,id);
  assert.ok(mesh.geometry.attributes.normal.count>0)
 }
});
