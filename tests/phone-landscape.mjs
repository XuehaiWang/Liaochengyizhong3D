import test from 'node:test';
import assert from 'node:assert/strict';
import {runInNewContext} from 'node:vm';
import {readScript} from '../tools/modules.mjs';

function display(coarse=true){
 const classes=new Set(),style={setProperty(name,value){this[name]=value}};
 const body={style,classList:{toggle(name,value){if(value)classes.add(name);else classes.delete(name)}}};
 const viewport={},renders=[],turns=[],zooms=[],moves=[],captures=new Set();
 const canvas={
  setPointerCapture(){},addEventListener(){},focus(){},
  getBoundingClientRect(){
   const {offsetLeft:left,offsetTop:top,width,height}=viewport;
   return {left,top,right:left+width,bottom:top+height,width,height}
  }
 };
 const stick={
  getBoundingClientRect:()=>({left:70,top:35,right:170,bottom:135,width:100,height:100}),
  hasPointerCapture:id=>captures.has(id),setPointerCapture:id=>captures.add(id),releasePointerCapture:id=>captures.delete(id)
 };
 const buttons={},joy={x:0,z:0,lift:0};
 const context={
  document:{body},window:{visualViewport:viewport},devicePixelRatio:3,coarse,atHome:false,
  canvas,joy,activePointers:new Map(),keys:new Set(),mode:'orbit',ow:0,oh:0,changed:false,animated:null,
  $:id=>id==='#stick'?stick:buttons[id]??={style:{}},walkView:{pointer:()=>false},
  closeMenus(){},setFov(){},tilt:(...args)=>turns.push(args),zoom:(...args)=>zooms.push(args),
  pan:(...args)=>moves.push(args),renderer:{setPixelRatio(){},setSize:(w,h)=>renders.push([w,h])}
 };
 const scripts=['modes','pointer','joystick','viewport'].map(name=>readScript('viewer/'+name+'.js'));
 const api=runInNewContext(scripts.join('\n;\n')+'\n;({resize,playPoint})',context);
 function fit(width,height,offsetLeft=0,offsetTop=0){
  Object.assign(viewport,{width,height,offsetLeft,offsetTop});
  context.innerWidth=width+offsetLeft;context.innerHeight=height+offsetTop;
  api.resize();
  return renders.at(-1)
 }
 return {fit,point:api.playPoint,canvas,stick,captures,joy,turns,zooms,moves,classes,style}
}
const touch=(clientX,clientY,pointerId=1)=>({clientX,clientY,pointerId,pointerType:'touch'});

test('手机竖持时画布横排，转屏后恢复原生坐标，电脑窄窗和平板保持原方向',()=>{
 const phone=display();
 assert.deepEqual(phone.fit(393,852,5,12),[852,393]);
 assert.equal(phone.style.transform,'translate(398px,12px) rotate(90deg)');
 assert.equal(phone.style['--visibleHeight'],'393px');
 assert.equal(phone.classes.has('sideways'),true);
 const r=phone.point(touch(175,86),{left:100,top:46,right:200,width:100,height:200});
 assert.deepEqual([r.x/r.width,r.y/r.height],[.2,.25]);
 assert.deepEqual(phone.fit(852,393),[852,393]);
 assert.equal(phone.style.transform,'');
 assert.equal(phone.classes.has('sideways'),false);
 assert.equal(phone.classes.has('phone-landscape'),true);
 assert.deepEqual(phone.fit(768,1024),[768,1024]);
 assert.equal(phone.classes.has('phone-landscape'),false);
 assert.deepEqual(display(false).fit(393,852),[393,852])
});

test('竖持和原生横屏的拖动、双指中心、缩放比和平移一致',()=>{
 for(const rotated of [true,false]){
  const {fit,canvas,turns,zooms,moves}=display();
  fit(...(rotated?[393,852]:[852,393]),5,12);
  const p=(x,y,id)=>rotated?touch(398-y,12+x,id):touch(5+x,12+y,id);
  canvas.onpointerdown(p(200,75));
  canvas.onpointermove(p(220,80));
  assert.deepEqual(turns,[[20,5]]);
  canvas.onpointerdown(p(320,80,2));
  canvas.onpointermove(p(420,80,2));
  assert.deepEqual(zooms,[[.5,320,80]]);
  assert.deepEqual(moves,[[50,0]])
 }
});

test('横屏摇杆向前、向右，转屏中断按压后不会继续走或遗留触点',()=>{
 const {fit,stick,joy,captures}=display();
 fit(393,852);
 stick.onpointerdown(touch(150,85));
 assert.deepEqual([joy.x,joy.z],[0,1]);
 stick.onpointermove(touch(120,115));
 assert.equal(joy.x,1);
 fit(852,393);
 assert.equal(captures.size,0);
 stick.onpointermove(touch(120,115));
 assert.deepEqual([joy.x,joy.z],[0,0]);
 stick.onpointerdown(touch(120,55,2));
 assert.deepEqual([joy.x,joy.z],[0,1]);
 stick.onpointercancel(touch(120,55,2));
 assert.deepEqual([joy.x,joy.z],[0,0])
});
