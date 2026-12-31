// 用网页读取路径检查共享几何、石雕朝向及南庭材质，避免预览时重复叠加简模。
import {readFileSync} from 'node:fs';
import {createHash} from 'node:crypto';
import {runInNewContext} from 'node:vm';
import test from 'node:test';
import assert from 'node:assert/strict';
import {T} from './support/indoor-model.mjs';

const read=name=>readFileSync(new URL('../web/'+name,import.meta.url));
const southPool=runInNewContext(read('plan.js')+'\nsouthPool');
const source=['indoor/model.js','outdoor/south-pool.js'].map(name=>read(name).toString()).join('\n');
const context={
 T,TextDecoder,southPool,uncertainty:[],highlight:()=>{},$:()=>({getAttribute:()=>null}),
 fetch:async name=>({ok:true,json:()=>JSON.parse(read(name)),arrayBuffer:()=>Uint8Array.from(read(name)).buffer})
};
const load=runInNewContext(source+'\nloadSouthPool',context);
test('南庭独立清单与运行时几何一致，石天鹅成对朝向水面',async()=>{
 const bytes=read('assets/south/south.glb'),info=JSON.parse(read('assets/south/manifest.json'));
 assert.equal(createHash('sha256').update(bytes).digest('hex'),info.sha256);
 const garden=await load();
 assert.equal(garden.position.x,southPool[0]);
 assert.equal(garden.position.z,southPool[1]);
 const birds=garden.getObjectByName('Swan');
 assert.equal(birds.count,12);
 const pairs=new Map();
 for(let i=0;i<birds.count;i++){
  const m=new T.Matrix4();birds.getMatrixAt(i,m);
  const {x,y,z}=new T.Vector3().setFromMatrixPosition(m);
  assert.ok(x*new T.Vector3(1,0,0).transformDirection(m).x<0);
  assert.ok(Math.abs(y-.515)<.001&&Math.abs(Math.abs(x)-1.824)<.001);
  pairs.set(z,(pairs.get(z)||0)+Math.sign(x));
 }
 assert.equal(pairs.size,6);
 for(const sum of pairs.values())assert.equal(sum,0);
 assert.equal(garden.getObjectByName('Spire').count,12);
 assert.equal(garden.getObjectByName('Lacquer').count,40);
 for(const item of garden.children){
  const {position,normal,color}=item.geometry.attributes;
  assert.equal(position.count,normal.count);
  assert.equal(position.count,color.count);
  assert.ok(position.array.every(Number.isFinite)&&normal.array.every(Number.isFinite));
  assert.ok(item.geometry.index.array.every(i=>i<position.count));
 }
});