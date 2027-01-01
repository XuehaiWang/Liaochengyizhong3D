// 用网页读取路径检查共享几何、石雕朝向及南庭材质，避免预览时重复叠加简模。
import {createHash} from 'node:crypto';
import {runInNewContext} from 'node:vm';
import test from 'node:test';
import assert from 'node:assert/strict';
import {T} from './support/indoor-model.mjs';
import {readBytes as read} from '../tools/modules.mjs';

const southPool=runInNewContext(read('plan.js')+'\nsouthPool');
const source=['scene/regions.js','indoor/model.js','outdoor/south-pool.js'].map(name=>read(name).toString()).join('\n');
const context={
 T,TextDecoder,southPool,clamp:(v,a,b)=>Math.max(a,Math.min(b,v)),uncertainty:[],highlight:()=>{},$:()=>({getAttribute:()=>null}),
 fetch:async name=>({ok:true,json:()=>JSON.parse(read(name)),arrayBuffer:()=>Uint8Array.from(read(name)).buffer})
};
const pool=runInNewContext(source+'\nJiulongPool',context);

test('从筑梦楼教室直达时暂不下载九龙池，出楼后首次靠近才加载一次',()=>{
 const requests=[];
 const {update}=runInNewContext(read('scene/regions.js')+'\n'+read('outdoor/south-pool.js')+'\nJiulongPool',{
  southPool,loadModelData:id=>{requests.push(id);return new Promise(()=>{})}
 });
 const desk={x:40.01,y:9.735,z:114.72};
 update(desk,true);
 update({x:110,y:1.74,z:123},false);
 assert.deepEqual(requests,[]);
 update(desk,false);
 update({x:-33.78,y:2,z:116},false);
 assert.deepEqual(requests,['south']);
});

test('九龙池独立提供廊基高度，区外不覆盖其他模块的踏面',()=>{
 assert.ok(Object.isFrozen(pool));
 for(const x of [-47.42,-33.78]){
  for(const z of [116,132.4])assert.ok(Math.abs(pool.heightAt(x,z)-.286)<1e-8);
 }
 assert.equal(pool.heightAt(-43.2,116),.07);
 for(const [x,z] of [[0,38],[-65,120],[-47.42,80],[-47.42,150]])assert.equal(pool.heightAt(x,z),null);
});

test('建模中断后仍恢复其他模块使用的随机序列和简模分组',()=>{
 Object.assign(context,{seed:817,showProxy:'westgate',scene:{children:[]},pad(){throw Error('test interruption')}});
 assert.throws(()=>pool.build(),/test interruption/);
 assert.equal(context.seed,817);
 assert.equal(context.showProxy,'westgate');
});

test('南庭独立清单与运行时几何一致，石天鹅成对朝向水面',async()=>{
 const bytes=read('assets/south/south.glb'),info=JSON.parse(read('assets/south/manifest.json'));
 assert.equal(createHash('sha256').update(bytes).digest('hex'),info.sha256);
 const garden=await pool.load();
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
