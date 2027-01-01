import assert from 'node:assert/strict';
import {readBytes as read} from '../../tools/modules.mjs';

export function sectionModels(id){
  const base='assets/'+id+'/', plan=JSON.parse(read(base+'manifest.json'));
  assert.equal(plan.id,id);
  assert.equal(plan.schema,2);
  assert.deepEqual(plan.modules,['structure','corridor','classroom','furniture','equipment']);
  assert.ok(!plan.parts&&!plan.sha256&&!plan.sections);
  return plan.modules.map(key=>{
    const dir=base+key+'/', data=JSON.parse(read(dir+'manifest.json')), glb=read(dir+key+'.glb');
    assert.equal(data.id,id+'/'+key);
    assert.equal(data.bytes,glb.length);
    assert.ok(Object.keys(data.parts).length);
    return {key,data,glb};
  });
}

export function buildingPlan(id){
  const parts={};
  for(const {data} of sectionModels(id)){
    for(const [key,part] of Object.entries(data.parts)){
      assert.ok(!(key in parts),id+' 重复构件 '+key);
      parts[key]=part;
    }
  }
  return {...JSON.parse(read('assets/'+id+'/manifest.json')),parts};
}
