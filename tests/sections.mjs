// 三套入口都要得到同样的构件。发布清单带各模块描述，不能再逐份请求 JSON。
import {test} from 'node:test';
import assert from 'node:assert/strict';
import {runInNewContext} from 'node:vm';
import {readBytes as read} from '../tools/modules.mjs';
import {buildingPlan,sectionModels} from './support/teaching.mjs';

const source=read('indoor/model.js').toString()+'\nloadTeachingSections';
const id='zhumeng', index=JSON.parse(read('assets/'+id+'/manifest.json'));
const models=sectionModels(id);
const expected=buildingPlan(id);
function published(){
  return {...index,sections:structuredClone(Object.fromEntries(models.map(m=>[m.key,m.data])))};
}
function load(plan,requests=[],pack=null){
  return runInNewContext(source.replace('const INDOOR_PACK=null;', 'const INDOOR_PACK=pack;'),{
    pack,TextDecoder,atob,
    fetch:async path=>{
      requests.push(path);
      return {ok:true,json:()=>plan,arrayBuffer:()=>Uint8Array.from(read(path)).buffer};
    }
  })(id);
}

test('发布版只需一个楼栋清单，离线版无需网络，分组与源码一致',async()=>{
  const req=[], online=await load(published(),req);
  assert.equal(req.filter(path=>path.endsWith('.json')).length,1);
  assert.equal(req.length,1+models.length);
  const pack={[id]:{meta:index}}, none=[];
  for(const {data,glb} of models)pack[data.id]={meta:data,bin:glb.toString('base64')};
  const offline=await load(null,none,pack);
  assert.deepEqual(none,[]);
  for(const {data,sections} of [online,offline]){
    assert.deepEqual({...data.parts},expected.parts);
    sections.forEach(({buffer},i)=>assert.ok(Buffer.from(buffer).equals(models[i].glb)));
  }
});

test('拒绝重复模块、跨楼清单和重复构件，避免错误碰撞覆盖',async()=>{
  const repeated=published();repeated.modules=[...repeated.modules,'structure'];
  await assert.rejects(load(repeated),/分组清单/);
  const foreign=published();foreign.sections.furniture.id='yuanmeng/furniture';
  await assert.rejects(load(foreign),/资源版本/);
  const clash=published();clash.sections.equipment.parts.desks={};
  await assert.rejects(load(clash),/构件重复/);
});
