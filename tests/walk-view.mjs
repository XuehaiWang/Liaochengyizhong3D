import test from 'node:test';
import assert from 'node:assert/strict';
import {readScript} from '../tools/modules.mjs';
import {runInNewContext} from 'node:vm';

const source=readScript('person/boxing.js')+'\n'+readScript('walk-view.js');
function setup(coarse=false){
 const elements={},events={},turns=[];
 const $=id=>elements[id]??={setAttribute(key,value){this[key]=value}};
 const canvas={focus(){},requests:0,requestPointerLock(){this.requests++}};
 const listen=(type,fn)=>{events[type]=fn};
 const document={
  body:{classList:{toggle(){}}},addEventListener:listen,
  exitPointerLock(){this.pointerLockElement=null;events.pointerlockchange()}
 };
 const state={
  $,canvas,document,coarse,pi:Math.PI,tau:2*Math.PI,goalFrames:[],window:{addEventListener:listen},matchMedia:()=>({matches:false}),
  mode:'walk',lens:0,leavingShot:false,activePointers:new Map(),svg:()=>'',toast(){},
  tilt:(x,y)=>turns.push([x,y]),stopInput(){},closeMenus(){},ui:()=>view.sync()
 };
 let punches=0;
 state.loadCampusPerson=async()=>({
  group:{},contact:{position:{},scale:{setScalar(){}}},pose(){return false},
  strike(){punches++;return true}
 });
 Object.assign(state,{Zhu:{floorY:()=>0,inView:()=>false,cameraReach:()=>0},walkJump:{lift:0},
  changed:false,pos:{x:0,z:0},camYaw:0,camPitch:0,clamp:(n,a,b)=>Math.max(a,Math.min(b,n)),direction:()=>({x:0,z:-1})});
 const view=runInNewContext(source+'\ncreateWalkView()',state);
 const mode=name=>{state.mode=name;view.sync()};
 const grant=()=>{document.pointerLockElement=canvas;events.pointerlockchange()};
 view.sync();
 return {view,mode,grant,canvas,document,events,turns,$,punches:()=>punches}
}

test('锁定操作不会误出拳，第一和第三人称步行接受出拳按键',async()=>{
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

test('电脑和手机按旁观、第三人称、第一人称循环，飞行隐藏人称按钮，回到步行保留选择',()=>{
 for(const coarse of [false,true]){
  const {view,mode,$,canvas}=setup(coarse);
  assert.equal(view.following(),false);
  assert.equal(view.first(),false);
  assert.match($('#perspective')['aria-label'],/旁观视角，切换到第三人称/);
  assert.equal($('#strike').hidden,true);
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
  assert.equal(view.following(),true);
  assert.match($('#perspective')['aria-label'],/第三人称，切换到第一人称/);
  view.perspective();
  assert.equal(view.first(),true);
  assert.equal($('#strike').hidden,!coarse);
  assert.equal(view.punch(),true);
  assert.match($('#perspective')['aria-label'],/第一人称，切换到旁观视角/);
  view.perspective();
  assert.match($('#perspective').innerHTML,/旁观视角/);
  assert.equal(view.first(),false);
  assert.equal(view.following(),false);
  assert.equal(view.punch(),false);
  assert.equal($('#strike').hidden,true);
  assert.doesNotMatch(view.hint(),/出拳/);
  view.frameDetail(true);
  assert.equal(view.first(),false);
  assert.equal(view.punch(),false);
  view.perspective();
  assert.equal(view.following(),true)
 }
});

test('旁观首次点击只锁鼠标，切换人称继续锁定，回到旁观不可出拳',()=>{
 const {view,canvas,grant,document}=setup();
 assert.equal(canvas.requests,0);
 assert.ok(view.pointer({pointerType:'mouse',button:0}));
 assert.equal(canvas.requests,1);
 grant();
 assert.equal(view.punch(),false);
 for(let i=0;i<3;i++){
  view.perspective();
  assert.equal(document.pointerLockElement,canvas);
  assert.equal(canvas.requests,1)
 }
 assert.equal(view.punch(),false)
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

// 真实 Three.js 三角面与实例矩阵，画布仅替换为无显示器的笔刷。
const T=runInNewContext(readScript('vendor/three.min.js')+'\nTHREE');
function markScene(){
 const scene=new T.Scene(),pos=new T.Vector3();
 const context=new Proxy({createRadialGradient:()=>({addColorStop(){}})},{get:(ctx,k)=>ctx[k]||(()=>{})});
 let clock=0;
 const api=runInNewContext(readScript('walk-view/impact.js')+'\n;({punchSurface,punchPatch,...wallImpacts()})',{
  T,scene,pos,tau:Math.PI*2,walkJump:{feet:0},changed:false,clamp:T.MathUtils.clamp,
  performance:{now:()=>clock},document:{createElement:()=>({getContext:()=>context})},
  direction:y=>new T.Vector3(Math.sin(y),0,-Math.cos(y)),
  // 室内墙体仅传最近点，半径和上下界缺省。
  Zhu:{bodySpace(x,z,h,emit){emit(0,-.6)}}
 });
 const wall=new T.InstancedMesh(new T.BoxGeometry(1,3,.12),new T.MeshBasicMaterial(),2);
 for(let i=0;i<2;i++)wall.setMatrixAt(i,new T.Matrix4().makeTranslation(i?1:-1,1.5,-.65));
 scene.add(wall);scene.updateMatrixWorld();
 const marks=()=>scene.children.filter(m=>m.userData.strikeMark);
 return {...api,scene,wall,pos,marks,advance:ms=>{clock+=ms;api.tick()}}
}

test('击墙只在命中实例的实体表面留下裂痕，门洞、背向、超距和隐藏物体均无痕',()=>{
 const {wall,marks,impact,pos}=markScene();
 const hit=()=>impact(0,0,-1,true);
 hit();assert.equal(marks().length,0);
 pos.set(1,0,.4);hit();assert.equal(marks().length,0);
 pos.set(1,0,0);impact(Math.PI,0,1,false);assert.equal(marks().length,0);
 wall.visible=false;hit();assert.equal(marks().length,0);
 wall.visible=true;pos.set(.55,0,0);hit();
 const [mark]=marks();
 assert.equal(marks().length,1);
 assert.ok(Math.abs(mark.position.z+.589)<.001);
 const points=mark.geometry.attributes.position;
 for(let i=0;i<points.count;i++)assert.ok(points.getX(i)+mark.position.x>=.49999)
});

test('墙上裂痕在 2.5 秒后淡出，3.4 秒清理，连击数量有上限且不改墙面材质',()=>{
 const {wall,marks,impact,pos,advance}=markScene();
 const original=wall.material;pos.set(1,0,0);
 for(let i=0;i<13;i++)impact(0,0,1,false);
 assert.equal(marks().length,10);
 advance(2500);assert.equal(marks()[0].material.opacity,1);
 advance(450);assert.equal(marks()[0].material.opacity,.5);
 wall.visible=false;advance(1);assert.equal(marks()[0].visible,false);
 advance(449);assert.equal(marks().length,0);
 assert.equal(wall.material,original);assert.equal(original.opacity,1)
});
