// 直接解析实际发布的西门模型。只替换 Node 中不存在的浏览器图片解码。
import test from 'node:test';
import assert from 'node:assert/strict';
import {checkInscription} from './support/inscription.mjs';
import {createHash} from 'node:crypto';
import {runInNewContext} from 'node:vm';
import {readBytes as read} from '../tools/modules.mjs';

const T=runInNewContext(read('vendor/three.min.js')+'\nTHREE');
const plan=runInNewContext(read('plan.js')+'\nwestGatePlan');
const glb=read('assets/westgate/westgate.glb');
const meta=JSON.parse(read('assets/westgate/manifest.json'));

test('从教室起步时不预取西门，回到室外接近西门时只请求一次',()=>{
 const requests=[];
 const update=runInNewContext(read('scene/regions.js')+'\n'+read('outdoor/west-gate.js')+'\nupdateWestGate',{
  arrival:{active:false,take:()=>null},
  loadModelData:id=>{requests.push(id);return new Promise(()=>{})}
 });
 const room={x:40,y:10,z:114};
 update(room,true);
 update({x:250,y:45,z:115},false);
 assert.deepEqual(requests,[]);
 update(room,false);
 update({x:-60,y:1.7,z:0},false);
 assert.deepEqual(requests,['westgate']);
});

test('西门导出、碰撞轮廓和校园总图使用同一组位置',()=>{
 assert.equal(createHash('sha256').update(glb).digest('hex'),meta.sha256);
 assert.equal(meta.bytes,glb.length);
 assert.equal(meta.plaques,25);
 assert.ok(!meta.localArtwork,'不能发布未复核的本机预览清单');
 for(const key of ['booth','wall','returns']){
  assert.deepEqual(JSON.parse(JSON.stringify(plan[key])),meta[key],key)
 }
});

test('网页实际加载的西门包含砖瓦、透明窗、浮雕、有效的米制 UV 和内嵌纹理',async()=>{
 const scene=new T.Scene();
 const files={'assets/westgate/westgate.glb':glb,'assets/westgate/manifest.json':meta};
 T.TextureLoader.prototype.loadAsync=async url=>{
  const blob=await (await fetch(url)).blob();
  const data=Buffer.from(await blob.arrayBuffer());
  assert.equal(blob.type,'image/webp');
  assert.equal(data.toString('ascii',8,12),'WEBP');
  return new T.Texture()
 };
 const load=runInNewContext(read('indoor/model.js')+'\n'+read('scene/regions.js')+'\n'+read('outdoor/west-gate.js')+'\nloadWestGate',{
  T,scene,TextDecoder,URL,Blob,renderer:{capabilities:{getMaxAnisotropy:()=>4},shadowMap:{}},
  fetch:async path=>({ok:Object.hasOwn(files,path),json:()=>files[path],arrayBuffer:()=>files[path].buffer})
 });
 const group=await load(), seen=new Set();
 assert.equal(scene.getObjectByName('westgate'),group);
 group.traverse(obj=>{
  if(!obj.isMesh)return;
  const {geometry,material:m}=obj;
  seen.add(m.name);
  const a=geometry.attributes;
  assert.ok(a.position.count&&a.normal.count===a.position.count&&a.color?.count===a.position.count);
  if(m.map){
   assert.equal(a.uv?.count,a.position.count);
   assert.equal(m.map.colorSpace,T.SRGBColorSpace);
   assert.equal(m.normalMap.colorSpace,T.NoColorSpace);
   assert.equal(m.roughnessMap.colorSpace,T.NoColorSpace);
   assert.equal(m.map.flipY,false);
   for(const values of [a.position,a.normal,a.uv])assert.ok(values.array.every(Number.isFinite))
  }
  if(m.name.startsWith('guard'))assert.ok(m.transparent&&!m.depthWrite)
 });
 for(const id of ['guardWest','guardSouth','bottle','drip','slip','foil','foldSteel','grille','polished','schoolGold','schoolBronze'])assert.ok(seen.has(id),id);
 // 牌面各色字与徽章均为网格。按顶点数区分精细刻字和同材质的空白底板。
 const ink=group.children.filter(o=>o.name.startsWith('12.')&&o.position.z<7&&
   ['etch','foil','ivory','sealBlue','scarlet','maroon'].includes(o.material.name)&&o.geometry.attributes.position.count>1000);
 assert.equal(ink.length,6);
 assert.ok(ink.reduce((sum,o)=>sum+o.geometry.index.count/3,0)>220000,'高校题字和徽章不能退回通用字牌');
 const badge=group.getObjectByName('12.seal');
 assert.ok(badge?.isMesh&&seen.has('vermilion')&&seen.has('ink'),'西墙校徽缺件');
 const crest=new T.Box3().setFromObject(badge);
 assert.ok(crest.min.z>meta.wall[2]&&Math.abs(crest.max.z-crest.min.z-.89)<.01,'校徽须位于墙内北端');
 const wall=group.children.find(mesh=>mesh.name==='20.brick');
 const title=group.children.filter(o=>o.material?.defines.GATE_NAME);
 assert.equal(title.length,2);
 for(const obj of title){
  const box=new T.Box3().setFromObject(obj);
  assert.ok(box.max.x<meta.wall[0]&&box.min.x>meta.wall[0]-.08,'字面应突出墙体，不能埋进砖墙');
  assert.ok(box.min.y>1.06&&box.max.y<2.32,'校名须在花台和屋檐之间');
  assert.ok(box.min.z>crest.max.z&&box.max.z<meta.wall[3]&&box.max.z-box.min.z>7.6);
 }
 checkInscription(T,title.find(obj=>obj.material.name==='schoolGold'));
 const bounds=new T.Box3().setFromObject(wall);
 const extents=[bounds.min.x,bounds.max.x,bounds.min.z,bounds.max.z];
 assert.ok(extents.every((v,i)=>Math.abs(v-meta.wall[i])<.001),'实际墙体须与碰撞位置重合');
});
