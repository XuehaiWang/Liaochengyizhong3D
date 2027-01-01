import test from 'node:test';
import assert from 'node:assert/strict';
import {runInNewContext} from 'node:vm';
import {readBytes as read} from '../tools/modules.mjs';
import {splitWestGate} from '../tools/deploy/westgate.mjs';

const T=runInNewContext(read('vendor/three.min.js')+'\nTHREE');
const original=read('assets/westgate/westgate.glb');
const [main,detail]=splitWestGate(original);
const files={westgate:main,westdetail:detail};
const meta={
 westgate:{schema:1,id:'westgate',bytes:main.length,sha256:'front',detail:'back'},
 westdetail:{schema:1,id:'westdetail',bytes:detail.length,sha256:'back',base:'front'}
};
const calls=[];
const api=runInNewContext(read('indoor/model.js')+'\n'+read('scene/regions.js')+'\n'+read('outdoor/west-gate.js')+
 '\n;({loadWestGate,loadModelData,attachGateRelief,needsGateRelief,gateSurfaces})',{
 T,TextDecoder,Blob,URL,performance,scene:new T.Scene(),changed:false,
 renderer:{capabilities:{getMaxAnisotropy:()=>4},shadowMap:{}},
 fetch:async path=>{
  calls.push(path);
  const id=path.split('/')[1],b=files[id];
  return {ok:true,json:()=>meta[id],arrayBuffer:()=>b.buffer.slice(b.byteOffset,b.byteOffset+b.length)}
 }
});
let decoded=0;
T.TextureLoader.prototype.loadAsync=async()=>{decoded++;return new T.Texture()};

test('普通西门不取背坡，靠近、升高和从校园回望会提前加载',()=>{
 const near=(x,y,z)=>api.needsGateRelief({x,y,z});
 assert.equal(near(-69.4,1.62,0),false);
 assert.equal(near(-65,1.62,0),true);
 assert.equal(near(-69.4,6,0),true);
 assert.equal(near(-21,1.62,0),true);
 assert.equal(near(-47,1.62,130),false)
});

test('西门拆包保持原网格的三角面、方向、颜色、法线、UV 和贴图',async()=>{
 files.westgate=original;
 const info=await api.loadModelData('westgate');
 files.westgate=main;
 const full=await api.loadWestGate({...info,data:{bytes:original.length}});
 calls.length=0;
 decoded=0;
 const front=await api.loadWestGate();
 assert.equal(front.children.length,full.children.length);
 assert.ok(decoded>0);
 assert.ok(!calls.some(n=>n.includes('westdetail')));
 const before=decoded;
 const first=api.attachGateRelief(front,false);
 assert.equal(api.attachGateRelief(front,false),first);
 await first;
 assert.ok(!api.gateSurfaces.has(front));
 assert.equal(decoded,before);
 assert.equal(calls.filter(n=>n.endsWith('westdetail.glb')).length,1);
 const back=front.getObjectByName('westdetail');
 assert.ok(back.children.length>0);
 for(const mesh of full.children){
  const f=front.getObjectByName(mesh.name),b=back.getObjectByName(mesh.name);
  assert.ok(f,mesh.name);
  const src=mesh.geometry;
  function sameTransform(node){
   for(const k of ['position','quaternion','scale'])assert.ok(node[k].equals(mesh[k]),mesh.name+' '+k)
  }
  sameTransform(f);
  if(!b){
   assert.equal(f.geometry.index.count,src.index.count);
   continue
  }
  assert.equal(f.material,b.material);
  sameTransform(b);
  const fields=Object.keys(src.attributes);
  for(const g of [f.geometry,b.geometry]){
   assert.deepEqual(Object.keys(g.attributes),fields);
   for(const k of fields)assert.equal(g.attributes[k].normalized,src.attributes[k].normalized)
  }
  // 两个包分别按原顺序写入。逐三角形核对全部属性，允许重排顶点编号。
  function matches(g,start,dst){
   if(dst>=g.index.count)return false;
   for(const k of fields){
    const a=src.attributes[k],z=g.attributes[k],w=a.itemSize;
    if(z.itemSize!==w)return false;
    for(let j=0;j<3;j++){
     const ai=src.index.array[start+j]*w,bi=g.index.array[dst+j]*w;
     for(let c=0;c<w;c++)if(a.array[ai+c]!==z.array[bi+c])return false
    }
   }
   return true
  }
  let a=0,d=0;
  for(let i=0;i<src.index.count;i+=3){
   if(matches(f.geometry,i,a))a+=3;
   else if(matches(b.geometry,i,d))d+=3;
   else assert.fail(mesh.name+' 第 '+i/3+' 面不一致')
  }
  assert.equal(a,f.geometry.index.count);
  assert.equal(d,b.geometry.index.count)
 }
 const wrong=await api.loadModelData('westdetail');
 await assert.rejects(api.loadWestGate({...wrong,data:{...wrong.data,base:'old'}},null,front),/版本不同/)
});