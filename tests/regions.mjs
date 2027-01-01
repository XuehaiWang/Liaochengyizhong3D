import assert from 'node:assert/strict';
import test from 'node:test';
import {runInNewContext} from 'node:vm';
import {combine,scripts} from '../tools/modules.mjs';

// 沿用正式页面装配顺序，只替换网络、控件和 GPU。把各模型放到同一加载半径内。
const entries=['scene/regions.js','outdoor/west-gate.js','outdoor/buildings/north-detail.js',
 'outdoor/south-pool.js','outdoor/sports/stand-loader.js','indoor/tour.js',
 'outdoor/landscape.js','outdoor/architecture/gym-reflection.js'];
const source=combine(scripts.filter(name=>entries.includes(name)));
const eye={x:0,y:2,z:1};

function mount(id){
 const events=[];
 const request=name=>{events.push(name);return new Promise(()=>{})};
 let enter;
 const arrival={id,active:!!id,north:id==='north',ready:new Promise(resolve=>{enter=resolve}),
  take:()=>id?request('prefetch:'+id):null,drawn:()=>events.push('drawn')};
 const modelPrep={ready:false,beginMirrors:()=>events.push('mirrors')};
 const context={
  arrival,modelPrep,changed:false,
  loadWestGate:source=>source??request('westgate'),loadModelData:request,
  createJiulongShadows:()=>()=>{},loadJiulongModel:()=>request('south'),southPool:[0,0],
  stadiumPlan:{x:0,z:0,sand:[0,0],hoops:{x:0,z:0,width:1,depth:1},gym:[0,1,0,1]},
  indoorTourRoutes:()=>({names:{}}),indoorFloorPlan:()=>({bindPlan:()=>events.push('init')}),
  showIndoorStatus:()=>events.push('teaching'),mode:'orbit',selected:null,deskLens:0,
  $:()=>({}),document:{querySelectorAll:()=>[]},seasonLight:2,study:false,
  gymUniforms:{gymImage:{value:1},gymFacing:{value:{set:()=>events.push('clear')}}},
  wetAreas:[{shine:{nearby:{set value(x){events.push('water')}}}}]
 };
 const regions=runInNewContext(source+'\n campusRegions',context);
 return {regions,events,modelPrep,context,enter:()=>{arrival.active=false;enter()}}
}

test('教室直达时立即初始化，回到户外按原顺序请求各区一次',()=>{
 const {regions,events}=mount();
 regions.start();
 regions.start();
 assert.equal(regions.update(eye,true),true);
 assert.deepEqual(events,['init','teaching']);
 regions.update(eye,false);
 regions.update(eye,false);
 assert.deepEqual(events,['init','teaching','westgate','north','south','stadium','teaching','teaching']);
});

test('西门先消费预取模型，首屏遮罩期间不下载九龙池和场馆',()=>{
 const {regions,events,modelPrep}=mount('westgate');
 regions.start();
 modelPrep.ready=true;
 assert.equal(regions.update(eye,false),false);
 assert.deepEqual(events,['prefetch:westgate','north']);
});

test('北院直达只取北院，等待编译和可见帧，解除遮罩后再启动室内',async()=>{
 const {regions,events,modelPrep,context,enter}=mount('north');
 regions.start();
 assert.equal(regions.update(eye,false),false);
 runInNewContext('northDetail={visible:false}',context);
 assert.equal(regions.update(eye,false),false);
 assert.deepEqual(events,['prefetch:north']);
 modelPrep.ready=true;
 assert.equal(regions.update(eye,false),true);
 regions.drawn();
 assert.deepEqual(events,['prefetch:north','south','stadium','teaching']);
 runInNewContext('northDetail.visible=true',context);
 regions.drawn();
 enter();
 await context.arrival.ready;
 assert.deepEqual(events.slice(-3),['drawn','mirrors','init']);
 assert.ok(context.changed);
});

test('新增区域不改绘制循环，所有镜面先解绑再反射，拒绝覆盖已注册入口',()=>{
 const {regions,events,context}=mount();
 assert.throws(()=>regions.register('extra',{udpate(){}}),/无效区域回调/);
 regions.register('extra',{resetReflection:()=>events.push('release'),reflect:()=>events.push('extra')});
 assert.throws(()=>regions.register('extra',{}),/重复/);
 regions.reflect();
 assert.deepEqual(events,['clear','release','water','extra']);
 assert.equal(context.gymUniforms.gymImage.value,null);
 regions.start();
 assert.throws(()=>regions.register('late',{}),/过晚/);
});
