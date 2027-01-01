import assert from 'node:assert/strict';
import test from 'node:test';
import {runInNewContext} from 'node:vm';
import {readScript as read} from '../tools/modules.mjs';

const readBytes=runInNewContext(read('indoor/model.js')+'\nreadModelBytes');

test('西门进度来自每次实际读取的字节，缺包和超长均不能完成',async()=>{
 const events=[];
 const response=()=>new Response(new ReadableStream({start(stream){
  stream.enqueue(Uint8Array.of(1,2));stream.enqueue(Uint8Array.of(3,4,5));stream.close()
 }}));
 const bytes=await readBytes(response(),5,'network',(...args)=>events.push(args));
 assert.deepEqual([...new Uint8Array(bytes)],[1,2,3,4,5]);
 assert.deepEqual(events,[['network',0,5],['network',2,5],['network',5,5]]);
 await assert.rejects(readBytes(response(),6,'cache',()=>{}),/不完整/);
 await assert.rejects(readBytes(response(),4,'raw',()=>{}),/超出/)
});

function start(hash){
 const nodes={},calls=[],frames=[];
 const document={querySelector:key=>nodes[key]??={
  style:{},hidden:key==='#gateRetry',inert:key==='#campusApp',
  setAttribute(k,v){this[k]=v}
 }};
 const arrival=runInNewContext(read('arrival.js')+'\narrival',{
  document,window:{addEventListener(){}},location:{hash},
  loadModelData:async id=>{calls.push(id);return id},
  requestAnimationFrame:fn=>frames.push(fn),matchMedia:()=>({matches:true})
 });
 return {arrival,calls,frames,nodes}
}

test('启动时优先预取西门一次，下载完成及贴图就绪均不会提前放开操作',async()=>{
 const html=read('index.html');
 assert.ok(html.indexOf('indoor/model.js')<html.indexOf('arrival.js')&&html.indexOf('arrival.js')<html.indexOf('vendor/three.min.js'));
 const {arrival,calls,nodes,frames}=start('');
 assert.equal(arrival.id,'westgate');
 assert.deepEqual(calls,['westgate']);
 assert.equal(await arrival.take(),'westgate');assert.equal(arrival.take(),null);
 const meter=nodes['#gateMeter'];
 arrival.progress('network',50,100);assert.equal(meter['aria-valuenow'],'39');
 arrival.progress('cache',100,100);assert.equal(meter['aria-valuenow'],'78');
 arrival.progress('decode',100,100);assert.equal(meter['aria-valuenow'],'91');
 arrival.progress('texture',66,66);assert.equal(meter['aria-valuenow'],'98');
 arrival.progress('draw');arrival.drawn();arrival.drawn();
 assert.equal(frames.length,1);assert.equal(nodes['#campusApp'].inert,true);
 assert.equal(nodes['#arrival'].hidden,false);
 frames[0]();await arrival.ready;
 assert.equal(meter['aria-valuenow'],'100');assert.equal(arrival.active,false);
 assert.equal(nodes['#campusApp'].inert,false);assert.equal(nodes['#arrival'].hidden,true)
});

test('前庭、地理园、车棚和连廊直达先装配北院，首帧之前保持进度环',async()=>{
 for(const key of ['forecourt','globe','garden','parking','entries','link','underlink','eastbay']){
  const {arrival,calls,nodes,frames}=start('#'+key);
  assert.equal(arrival.id,'north');
  assert.deepEqual(calls,['north']);
  assert.equal(await arrival.take(),'north');
  assert.equal(arrival.take(),null);
  arrival.progress('network',65,200);
  assert.match(nodes['#gateStatus'].textContent,/北院/);
  arrival.progress('draw');
  assert.equal(nodes['#campusApp'].inert,true);
  arrival.drawn();frames[0]();await arrival.ready;
  assert.equal(nodes['#arrival'].hidden,true)
 }
});

test('西门近景加载失败可重试，其他地点直达不预取西门',()=>{
 for(const hash of ['#gate','#guard','#plaques','#schoolwall','#tsinghua','#look=-48,2,9,-47,2,9']){
  const {arrival,frames,nodes}=start(hash);
  arrival.fail('加载失败');arrival.drawn();
  assert.equal(nodes['#gateRetry'].hidden,false);
  assert.equal(nodes['#campusApp'].inert,true);
  assert.equal(frames.length,0)
 }
 for(const hash of ['#overview','#chaseclass','#stadium','#look=200,2,9,0,1,0']){
  const {arrival,calls,nodes}=start(hash);
  assert.equal(arrival.active,false);assert.equal(nodes['#campusApp'].inert,false);
  assert.equal(calls.length,0)
 }
});
