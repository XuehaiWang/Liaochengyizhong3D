import {test} from 'node:test';
import assert from 'node:assert/strict';
import {runInNewContext} from 'node:vm';
import {readScript} from '../tools/modules.mjs';

const source=readScript('indoor/model/preparation.js')+'\n'+readScript('viewer/warmup.js')+'\nstartPreparation();modelPrep';
const T=runInNewContext(readScript('vendor/three.min.js')+'\nTHREE');

test('首屏异步编译和独立镜面编译，分批组装不改场景层级，贴图只传一次',async()=>{
 const scene=new T.Scene(),camera=new T.Camera();
 let target=null,uploads=0,queries=0,release;
 const calls=[];
 let deletes=0;
 const gl={
  TIMEOUT_EXPIRED:1,fenceSync:()=>({waiting:true}),
  clientWaitSync(sync,flags,time){
   assert.equal(time,0);
   if(sync.waiting){sync.waiting=false;return this.TIMEOUT_EXPIRED}
   return 0
  },
  deleteSync(sync){assert.equal(sync.waiting,false);deletes++}
 };
 const renderer={
  info:{programs:[]},getContext:()=>gl,
  setRenderTarget:x=>{target=x},getRenderTarget:()=>target,
  initTexture:()=>uploads++,
  compileAsync(group,eye,world){
   assert.equal(eye,camera);
   assert.equal(world,scene);
   calls.push([!!target,group.children.length]);
   if(calls.length===1)return new Promise(resolve=>{release=resolve});
   let ready=false;
   this.info.programs.push({program:true,isReady(){const old=ready;ready=true;return old},
    getUniforms(){assert.ok(ready);queries++},getAttributes(){assert.ok(ready)}});
   return Promise.resolve()
  }
 };
 const prep=runInNewContext(source,{T,scene,camera,renderer,arrival:{active:true},performance,
  requestAnimationFrame:cb=>setImmediate(cb),changed:false,console});
 assert.equal(prep.ready,false);
 release();await prep.background;
 assert.equal(prep.ready,true);
 const mirrors=prep.beginMirrors();
 assert.equal(target,null);
 assert.equal(prep.mirrors,false);
 await mirrors;
 await prep.beginMirrors();
 assert.equal(prep.mirrors,true);
 const group=new T.Group(),mat=new T.MeshBasicMaterial({map:new T.Texture({})});
 for(let i=0;i<10;i++)group.add(new T.Mesh(new T.BoxGeometry(),mat));
 await prep.warm(group);
 assert.equal(target,null);
 assert.deepEqual(calls,[[false,0],[true,0],[false,8],[true,8],[false,2],[true,2]]);
 assert.equal(uploads,1);
 assert.equal(queries,5);
 assert.equal(deletes,5);
 assert.equal(group.children.length,10);
 assert.ok(group.children.every(o=>o.parent===group&&o.geometry.boundingSphere))
});

test('预热不可用或镜面提交失败时允许继续，恢复之前的渲染目标',async()=>{
 const noop=runInNewContext(source,{renderer:{}});
 assert.equal(noop.ready,true);
 await noop.warm({});
 const previous={};let current=previous;
 const renderer={getRenderTarget:()=>current,setRenderTarget:t=>{current=t},
  compileAsync(){if(current!==previous)throw Error('unsupported');return Promise.resolve()}};
 const prep=runInNewContext(source,{T,scene:{},camera:{},renderer,arrival:{active:true},changed:false});
 await prep.background;
 await prep.beginMirrors();
 assert.equal(current,previous);
 assert.equal(prep.mirrors,true)
});