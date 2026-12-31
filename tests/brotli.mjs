// 复用浏览器的 WASM 字节与解码代码，网络和 Worker 消息由内存代替。
import assert from 'node:assert/strict';
import test from 'node:test';
import {readFileSync} from 'node:fs';
import {runInNewContext} from 'node:vm';
import {brotliCompressSync,constants,crc32} from 'node:zlib';
import init from '../web/vendor/brotli/brotli_dec_wasm.js';
import {decodeGLB} from '../web/indoor/brotli.js';

const read=file=>readFileSync(new URL('../web/'+file,import.meta.url));
await init({module_or_path:read('vendor/brotli/brotli_dec_wasm_bg.wasm')});
const glb=read('assets/cat/cat.glb'),meta=JSON.parse(read('assets/cat/manifest.json'));
const compressed=brotliCompressSync(glb,{params:{[constants.BROTLI_PARAM_QUALITY]:5}});
const file='cat.'+meta.sha256.slice(0,16)+'.br.bin';
const br={file,bytes:compressed.length,crc:crc32(glb)};
const loader=read('indoor/model.js')+'\nloadModelData';
const base='assets/cat/';

test('发布解码器恢复原字节，拒绝截断、多余数据、错误长度与校验值',()=>{
 assert.deepEqual(Buffer.from(decodeGLB(compressed,glb.length,br.crc)),glb);
 assert.throws(()=>decodeGLB(compressed.subarray(0,-12),glb.length,br.crc));
 assert.throws(()=>decodeGLB(Buffer.concat([compressed,Buffer.from([1])]),glb.length,br.crc));
 assert.throws(()=>decodeGLB(compressed,glb.length-1,br.crc));
 assert.throws(()=>decodeGLB(compressed,glb.length,br.crc^1))
});

for(const mode of ['compressed','old','404','corrupt','blocked']){
 test('模型请求 '+mode+' 使用相对地址，按需回退一次',async()=>{
  const requests=[],warnings=[];
  class Worker{
   constructor(url,options){
    assert.equal(url,'indoor/brotli.js');
    assert.equal(options.type,'module');
    if(mode==='blocked')throw Error('Worker disabled')
   }
   postMessage({key,input,bytes,crc}){
    queueMicrotask(()=>{
     let data;
     try{data={key,buffer:decodeGLB(new Uint8Array(input),bytes,crc)}}
     catch(e){data={key,error:String(e)}}
     this.onmessage({data})
    })
   }
  }
  const load=runInNewContext(loader,{Worker,WebAssembly,TextDecoder,clearTimeout,setTimeout:()=>0,
   console:{warn:(...args)=>warnings.push(args)},
   fetch:async url=>{
    requests.push(url);
    if(url===base+'manifest.json')return {ok:true,json:()=>mode==='old'?meta:{...meta,brotli:br}};
    if(url===base+'cat.glb')return {ok:true,arrayBuffer:()=>Uint8Array.from(glb).buffer};
    assert.equal(url,base+file);
    const bytes=Uint8Array.from(compressed);
    if(mode==='corrupt')bytes[bytes.length-52]^=8;
    return {ok:mode!=='404',status:404,arrayBuffer:()=>bytes.buffer}
   }});
  const {buffer}=await load('cat');
  assert.deepEqual(Buffer.from(buffer),glb);
  assert.deepEqual(requests,[base+'manifest.json',...(mode==='old'?[]:[base+file]),
   ...(mode==='compressed'?[]:[base+'cat.glb'])]);
  assert.equal(warnings.length,['old','compressed'].includes(mode)?0:1)
 })
}

for(const mode of ['reuse','broken','quota','disabled']){
 test('压缩模型持久缓存 '+mode+'，按内容版本更新，存储异常不阻断显示',async()=>{
  const network=[],store=new Map();
  const root='https://example.org/campus/',url=root+base+file;
  const old=root+base+'cat.0000000000000000.br.bin';
  store.set(old,Uint8Array.of(1));
  if(mode==='broken')store.set(url,new Uint8Array(compressed.length));
  const caches={open:async name=>{
   assert.equal(name,'lcyz-model-v1:/campus/assets/cat/');
   if(mode==='disabled')throw Error('no storage');
   return {
    match:async key=>store.has(key)?new Response(store.get(key)):undefined,
    put:async (key,response)=>{
     if(mode==='quota')throw Error('full');
     store.set(key,new Uint8Array(await response.arrayBuffer()))
    },
    keys:async()=>[...store.keys()].map(url=>({url})),
    delete:async key=>store.delete(key.url||key)
   }
  }};
  class Worker{
   postMessage(message,transfer){
    const {key,input,bytes,crc}=structuredClone(message,{transfer});
    let data;
    try{data={key,buffer:decodeGLB(new Uint8Array(input),bytes,crc)}}
    catch(e){data={key,error:String(e)}}
    this.onmessage({data})
   }
  }
  const args={caches,document:{baseURI:root},URL,Response,Worker,WebAssembly,TextDecoder,clearTimeout,setTimeout:()=>0,
   fetch:async path=>{
    network.push(path);
    if(path===base+'manifest.json')return {ok:true,json:()=>({...meta,brotli:br})};
    assert.equal(path,base+file);
    return {ok:true,arrayBuffer:()=>Uint8Array.from(compressed).buffer}
   }};
  for(let visit=0;visit<2;visit++){
   const load=runInNewContext(loader,{...args});
   assert.deepEqual(Buffer.from((await load('cat')).buffer),glb)
  }
  const saved=mode==='reuse'||mode==='broken';
  assert.equal(network.filter(path=>path===base+file).length,saved?1:2);
  assert.equal(network.filter(path=>path===base+'manifest.json').length,2);
  assert.equal(store.has(old),!saved);
  if(saved)assert.deepEqual(Buffer.from(store.get(url)),compressed)
 })
}
