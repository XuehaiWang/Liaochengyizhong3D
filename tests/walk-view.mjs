import test from 'node:test';
import assert from 'node:assert/strict';
import {readScript} from '../tools/modules.mjs';
import {runInNewContext} from 'node:vm';

const source=readScript('walk-view.js');
function setup(coarse=false){
 const elements={},events={},turns=[];
 const $=id=>elements[id]??={setAttribute(){}};
 const canvas={focus(){},requests:0,requestPointerLock(){this.requests++}};
 const listen=(type,fn)=>{events[type]=fn};
 const document={
  body:{classList:{toggle(){}}},addEventListener:listen,
  exitPointerLock(){this.pointerLockElement=null;events.pointerlockchange()}
 };
 const state={
  $,canvas,document,coarse,goalFrames:[],window:{addEventListener:listen},matchMedia:()=>({matches:false}),
  mode:'walk',lens:0,leavingShot:false,activePointers:new Map(),svg:()=>'',toast(){},
  tilt:(x,y)=>turns.push([x,y]),stopInput(){},closeMenus(){},ui:()=>view.sync()
 };
 let punches=0;
 state.loadCampusPerson=async()=>({
  group:{},contact:{position:{},scale:{setScalar(){}}},pose(){return false},
  strike(){punches++;return true}
 });
 Object.assign(state,{Zhu:{floorY:()=>0,inView:()=>false,cameraReach:()=>0},walkJump:{lift:0},
  changed:false,pos:{},camYaw:0,camPitch:0,clamp:(n,a,b)=>Math.max(a,Math.min(b,n)),direction:()=>({x:0,z:-1})});
 const view=runInNewContext(source+'\ncreateWalkView()',state);
 const mode=name=>{state.mode=name;view.sync()};
 const grant=()=>{document.pointerLockElement=canvas;events.pointerlockchange()};
 view.sync();
 return {view,mode,grant,canvas,document,events,turns,$,punches:()=>punches}
}

test('锁定操作不会误出拳，只有第三人称步行接受攻击按键',async()=>{
 const {view,grant,mode,punches,$}=setup();
 assert.equal(view.punch(),false);
 view.perspective();view.tick(.02);
 await new Promise(resolve=>setImmediate(resolve));
 view.apply();
 const left={pointerType:'mouse',button:0};
 assert.equal(view.pointer(left),true);assert.equal(punches(),0);
 grant();view.pointer({...left,button:2});assert.equal(punches(),0);
 view.pointer(left);assert.equal(punches(),1);
 mode('fly');view.pointer(left);assert.equal(punches(),1);
 assert.equal($('#strike').hidden,true);
 const touch=setup(true);
 touch.view.perspective();assert.equal(touch.$('#strike').hidden,false);
 touch.mode('orbit');assert.equal(touch.$('#strike').hidden,true)
});

test('电脑和手机都从第一人称开始，飞行隐藏人称按钮，回到步行保留选择',()=>{
 for(const coarse of [false,true]){
  const {view,mode,$,canvas}=setup(coarse);
  assert.equal(view.following(),false);
  assert.match($('#perspective').innerHTML,/>V<\/kbd>/);
  assert.match($('#mouseLook').innerHTML,/>F<\/kbd>/);
  view.perspective();
  assert.equal(view.following(),true);
  mode('fly');
  assert.equal(view.following(),false);
  assert.equal($('#perspective').hidden,true);
  assert.equal($('#walkTools').hidden,coarse);
  view.enterFlight({isTrusted:true,pointerType:'touch'});
  assert.equal(canvas.requests,0);
  mode('walk');
  assert.equal(view.following(),true)
 }
});

test('步行和飞行共用锁定，释放后保留拖动，切到鸟瞰自动释放',()=>{
 const {view,mode,grant,canvas,document,events,turns}=setup();
 mode('fly');
 assert.equal(canvas.requests,0);
 view.enterFlight({isTrusted:true});
 assert.equal(canvas.requests,1);
 grant();
 const move=()=>events.mousemove({movementX:12,movementY:-8});
 move();mode('walk');move();
 assert.deepEqual(turns,[[-12,8],[-12,8]]);
 view.release();
 mode('fly');
 view.enterFlight({isTrusted:true,pointerType:'mouse'});
 assert.equal(view.pointer({pointerType:'mouse',button:0}),false);
 assert.equal(canvas.requests,1);
 view.toggleMouse();grant();
 mode('orbit');move();
 assert.equal(document.pointerLockElement,null);
 assert.equal(turns.length,2)
});

test('浏览器拒绝锁定时可拖动，切出窗口后到达的锁定请求立即释放',()=>{
 const {view,mode,grant,events,document}=setup();
 mode('fly');
 view.toggleMouse();events.pointerlockerror();
 assert.match(view.hint(),/拖动转向/);
 view.toggleMouse();events.blur();grant();
 assert.equal(document.pointerLockElement,null)
});
