import assert from 'node:assert/strict';
import test from 'node:test';
import {buildingPlan} from './support/teaching.mjs';
import {runInNewContext} from 'node:vm';
import {createHash} from 'node:crypto';
import {readBytes as read} from '../tools/modules.mjs';

const realm={Int8Array,Uint8Array,Uint16Array,Uint32Array,Float32Array};
const T=runInNewContext(read('vendor/three.min.js')+'\nTHREE',realm);
const meta=JSON.parse(read('assets/person/manifest.json')),model=read('assets/person/person.glb');
const api=runInNewContext(read('indoor/model.js')+'\n'+read('person.js')+
 '\n;({loadCampusPerson,personBoxing})',{
 ...realm,T,TextDecoder,scene:new T.Scene(),shadowMat:new T.MeshBasicMaterial(),
 pi:Math.PI,tau:Math.PI*2,clamp:T.MathUtils.clamp,mix:T.MathUtils.lerp,
 fetch:async path=>{
  assert.match(path,/^assets\/person\/(manifest\.json|person\.glb)$/);
  return {ok:true,json:()=>meta,arrayBuffer:()=>model.buffer.slice(model.byteOffset,model.byteOffset+model.length)}
 }
});
async function sample(){
 const actor=await api.loadCampusPerson(),body=actor.group.getObjectByName('Walker'),point=new T.Vector3();
 const pose=(dt,lift=0,speed=0,jumps=0,terrain)=>actor.pose(point,lift,0,dt,false,false,lift,speed,jumps,terrain);
 function bone(name){return body.skeleton.getBoneByName(name).getWorldPosition(new T.Vector3()).sub(point)}
 actor.pose(point,0,0,0,true,false);
 return {actor,body,point,pose,bone}
}

test('发布时人物清单及未压缩的 GLB 回退使用同一版号，浏览器重验旧缓存',async()=>{
 const key=meta.sha256.slice(0,16),calls=[];
 const source=read('indoor/model.js').toString().replace('const PERSON_REVISION=null;', 'const PERSON_REVISION="'+key+'";');
 await runInNewContext(source+'\nloadModelData("person")',{
  ...realm,T,TextDecoder,
  fetch:async (path,options)=>{
   calls.push([path,options.cache]);
   return {ok:true,json:()=>meta,arrayBuffer:()=>model.buffer.slice(model.byteOffset,model.byteOffset+model.length)}
  }
 });
 assert.deepEqual(calls,[['assets/person/manifest.json?v='+key,'no-cache'],['assets/person/person.glb?v='+key,'no-cache']])
});

test('轻量人物的骨架、颜色和压缩法线可直接用于蒙皮',async()=>{
 const {body}=await sample(),g=body.geometry;
 assert.equal(createHash('sha256').update(model).digest('hex'),meta.sha256);
 assert.equal(meta.vertices,g.attributes.position.count);
 assert.equal(g.index.count,meta.triangles*3);
 assert.equal(body.skeleton.bones.length,16);
 assert.equal(g.attributes.color.count,meta.vertices);
 const n=new T.Vector3(),w=new T.Vector4();
 for(let i=0;i<meta.vertices;i++){
  assert.ok(Math.abs(n.fromBufferAttribute(g.attributes.normal,i).length()-1)<.009);
  w.fromBufferAttribute(g.attributes.skinWeight,i);
  assert.ok(Math.abs(w.x+w.y+w.z+w.w-1)<1e-5)
 }
});

test('衬衫区域连续闭合，袖口、翻领、衣襟的相邻三角面没有裂缝或重叠边',async()=>{
 const {body}=await sample(),g=body.geometry,p=g.attributes.position,edges=new Map();
 // 在衬衫带内检查实物，包括两袖、前臂和腰封。不把上下边界裁开后再计数。
 assert.ok(p.count<65535&&g.index.array.BYTES_PER_ELEMENT===2);
 for(let k=0;k<g.index.count;k+=3){
  for(let j=0;j<3;j++){
   const a=g.index.getX(k+j),b=g.index.getX(k+(j+1)%3);
   if(Math.min(p.getY(a),p.getY(b))<=.95||Math.max(p.getY(a),p.getY(b))>=1.43)continue;
   const key=Math.min(a,b)*p.count+Math.max(a,b);
   const e=edges.get(key)||{count:0,balance:0};
   e.count++;e.balance+=a<b?1:-1;
   edges.set(key,e)
  }
 }
 assert.ok(edges.size>10000);
 for(const {count,balance} of edges.values()){
  assert.equal(count,2,'每条内部边由两个三角面共用');
  assert.equal(balance,0,'共用边在相邻三角面中的走向应相反')
 }
});

test('人物朝行进方向转身，向镜头走、横走和斜走后停步仍可独立环视',async()=>{
 const {actor,point}=await sample();
 const facing=()=>new T.Vector3(0,0,-1).applyQuaternion(actor.group.quaternion);
 for(const fps of [24,60,120]){
  const yaw=.93,dt=1/fps;
  actor.pose(point,0,yaw,0,true,false);
  for(const angle of [Math.PI,-Math.PI/2,Math.PI/2,Math.PI*.75,0]){
   const step=new T.Vector3(Math.sin(yaw+angle),0,-Math.cos(yaw+angle));
   for(let i=0;i<fps*.45;i++){
    const before=facing();
    point.addScaledVector(step,3.65*dt);
    actor.pose(point,0,yaw,dt,false,false);
    assert.ok(before.angleTo(facing())<=18*dt+1e-6,'转身速度不应随帧率跳变')
   }
   assert.ok(facing().dot(step)>.9999);
   for(let i=0;i<fps*.5;i++)actor.pose(point,0,yaw+2,dt,false,false);
   assert.ok(facing().dot(step)>.9999,'转动镜头不应带动停下的身体')
  }
 }
});

test('轻点 S 完成转身，跳跃与空击不拉回镜头朝向，传送会重新定位',async()=>{
 const {actor,point,pose}=await sample();
 point.z+=.04;pose(1/60);
 for(let i=0;i<30;i++)pose(1/60);
 const forward=()=>new T.Vector3(0,0,-1).applyQuaternion(actor.group.quaternion);
 assert.ok(forward().z>.9999);
 actor.strike();pose(.085);pose(.09);
 assert.ok(forward().z>.9999);
 pose(.08,.45,4,1);pose(.09,.74,5,2);
 assert.ok(forward().z>.9999);
 point.x+=6;pose(.03);assert.ok(forward().z<-.9999);
 point.z+=.04;actor.pose(point,0,0,1/60,false,true);
 assert.ok(forward().z>.9999,'减少动态效果时立即转向')
});

test('原地烘焙模式仍可独立导出倒退和左右移步',async()=>{
 const actor=await api.loadCampusPerson({inPlace:true}),point=new T.Vector3();
 actor.pose(point,0,0,0,true,false);
 for(const [x,z] of [[0,1],[-1,0],[1,0]]){
  for(let i=0;i<24;i++){
   point.x+=x*.04;point.z+=z*.04;
   actor.pose(point,0,0,1/60,false,false);
   assert.ok(Math.abs(actor.group.rotation.y)<1e-6)
  }
 }
});

test('刺拳、后手直拳与摆拳依次伸出，手指不再拉向裤腿，收拳后复位',async()=>{
 const {actor,body,pose,bone}=await sample();
 const g=body.geometry,q=new T.Vector3(),p=g.attributes.position;
 for(const [hand,reach] of [['L',-.45],['R',-.45],['L',-.31]]){
  actor.strike();pose(.18);actor.group.updateMatrixWorld(true);
  assert.equal(body.morphTargetInfluences[0],1);
  const wrist=bone('hand'+hand);
  assert.ok(wrist.z<reach&&wrist.y>1.32);
  for(let i=0;i<p.count;i++){
   if(Math.abs(p.getX(i))<.192||p.getY(i)<.67||p.getY(i)>.85||g.attributes.color.getX(i)<.08)continue;
   body.getVertexPosition(i,q);
   assert.ok(q.y>1.08&&Number.isFinite(q.z),'出拳时双手不能与裤子相连')
  }
  pose(.38)
 }
 pose(1);
 assert.equal(body.morphTargetInfluences[0],0);
 assert.ok(bone('handL').y<.91)
});

test('连击每拳只报一次命中时机，低帧率越过顶点也能触发，取消时清除',()=>{
 for(const dt of [.01,.033,.1]){
  const combo=api.personBoxing(),hits=[];
  combo.strike();
  for(let i=0;i<2/dt;i++){
   const p=combo.sample(dt);
   if(!p.contact)continue;
   hits.push(p.side);
   if(hits.length<3)combo.strike()
  }
  assert.deepEqual(hits,[-1,1,-1]);
  combo.strike();combo.sample(.06);combo.relax();
  assert.equal(combo.sample(.2).contact,false)
 }
});

test('连点只暂存下一次出拳，失焦清除未完成的连击',()=>{
 const combo=api.personBoxing();
 combo.strike();combo.sample(.11);
 for(let i=0;i<10;i++)combo.strike();
 assert.equal(combo.sample(.31).side,1);
 assert.equal(combo.sample(.51).side,1);
 combo.relax();assert.equal(combo.sample(.01).active,false);
 combo.strike();assert.equal(combo.sample(.11).side,-1)
});

test('支撑脚踏地，楼梯左右脚分别采样，二段跳换腿，落地屈膝回正',async()=>{
 const {actor,point,body,pose,bone}=await sample();
 const rest=bone('pelvis').y,p=body.geometry.attributes.position;
 const soles=[],q=new T.Vector3();
 for(let i=0;i<p.count;i++)if(p.getY(i)<.012)soles.push(i);
 for(const speed of [0,2.16,3.65,9.49]){
  for(let i=0;i<22;i++){
   point.z-=speed/60;pose(1/60);actor.group.updateMatrixWorld(true);
   let low=1;
   for(const j of soles)low=Math.min(low,body.getVertexPosition(j,q).y);
   assert.ok(Math.abs(low)<.013,'支撑脚偏差 '+low)
  }
 }
 actor.pose(point,0,0,0,true,false);
 pose(.03,0,0,0,x=>x<0?.12:0);
 assert.ok(bone('footL').y-bone('footR').y>.11);
 pose(.05,.58,4,1);assert.ok(bone('kneeL').y>bone('kneeR').y);
 pose(.05,.76,5,2);assert.ok(bone('kneeR').y>bone('kneeL').y);
 pose(.04,.15,-4,2);pose(.095);
 assert.ok(bone('pelvis').y<rest-.05);
 pose(.25);assert.ok(Math.abs(bone('pelvis').y-rest)<.002)
});

test('一段跳手臂和脚不断调整，二次蹬伸换腿转肩，下降时伸脚准备接地',async()=>{
 const {bone,pose}=await sample();
 pose(.10,.51,4.18,1);
 const hand=bone('handR'),leg=bone('kneeL').y-.51;
 hand.y-=.51;
 pose(.13,.9,1.9,1);pose(.10,1,0,1);
 const apex=bone('handR');apex.y-=1;
 assert.ok(hand.distanceTo(apex)>.16);
 assert.ok(Math.abs(bone('kneeL').y-1-leg)>.025);
 pose(.11,1.45,3.3,2);
 assert.ok(bone('kneeR').y>bone('kneeL').y);
 assert.ok(Math.abs(bone('armR').z-bone('armL').z)>.08);
 const foot=bone('footR').y-1.45;
 pose(.18,1.77,0,2);pose(.25,1.22,-4.4,2);pose(.18,.10,-7,2);
 assert.ok(bone('footR').y-.1<foot-.08)
});

test('肩滚全身网格不入地，手脚和头背不能伸出已查净空',async()=>{
 const {actor,body,point}=await sample(),v=new T.Vector3();
 point.set(-16,0,184);
 actor.pose(point,1.021,.85,0,true,false);
 for(let i=0;i<=16;i++){
  actor.pose(point,1.021,.85,1/60,false,false,0,0,0,null,i/16);
  actor.group.updateMatrixWorld(true);
  let low=Infinity,high=-Infinity,side=0,reach=0;
  for(let j=0;j<meta.vertices;j++){
   body.getVertexPosition(j,v);
   low=Math.min(low,v.y);high=Math.max(high,v.y);
   side=Math.max(side,Math.abs(v.x));reach=Math.max(reach,Math.abs(v.z))
  }
  assert.ok(low>=0&&low<.012,'接触点高度 '+low);
  assert.ok(high<1.78&&side<.48&&reach<.81,'翻滚扫过的空间超出边界')
 }
});

// 正式检测用整个模型的顶点，避免只检查运行时用来预测碰撞的轮廓样本。
function skinBounds(body){
 body.parent.updateMatrixWorld(true);
 const v=new T.Vector3(),bounds=new T.Box3();
 for(let i=0;i<meta.vertices;i++)bounds.expandByPoint(body.getVertexPosition(i,v).applyMatrix4(body.matrixWorld));
 return bounds
}

test('三栋教学楼贴墙停步、跑跳、出拳时手脚留在室内，脚下路线不变',async()=>{
 const {BuildingWalk,WingWalk}=runInNewContext(read('indoor/walk.js')+'\n;({BuildingWalk,WingWalk})');
 const {actor,point,body}=await sample();
 for(const id of ['yuanmeng','zhuimeng','zhumeng']){
  const data=buildingPlan(id),nav=data.zones?new WingWalk(data):new BuildingWalk(data);
  const [a,h,b,s,sx=1,,sz=1]=data.parts.room.at[id==='yuanmeng'?1:0];
  const wall=a+s*sx*.108,space=(x,z,feet,emit)=>nav.bodySpace(x,z,h,false,emit,feet-h);
  point.set(wall+s*.192,0,b+s*sz*6);
  const yaw=s<0?Math.PI:0;
  function step(yaw,reset=false,lift=0){
   actor.pose(point,h+lift,yaw,1/60,reset,false,lift,lift?3:0,lift?2:0,null,null,null,space)
  }
  function verify(){
   assert.equal(nav.height(point.x,point.z,h,false),h);
   assert.ok(actor.pose.fits&&actor.group.position.x===point.x&&actor.group.position.z===point.z);
   const box=skinBounds(body);
   assert.ok(s<0?box.max.x<wall:box.min.x>wall,id+' 身体伸入隔墙')
  }
  step(yaw,true);verify();
  for(let i=0;i<9;i++){point.z-=s*.09;step(yaw)}
  verify();
  for(let i=0;i<8;i++)step(yaw,false,.6);
  verify();
  step(-s*Math.PI/2,true);
  actor.strike();
  for(let i=0;i<10;i++)step(-s*Math.PI/2);
  verify();
  if(nav.stairs.length){
   const end=nav.stairs[0],x=end-data.stair.flights[0][0];
   point.set(x-.19,0,data.hall[0]-3.7);
   const level=h+data.level/4;
   assert.ok(Math.abs(nav.height(point.x,point.z,level,false)-level)<.001);
   actor.pose(point,level,0,1/60,true,false,0,0,0,null,null,null,
    (x,z,y,emit)=>nav.bodySpace(x,z,y,false,emit));
   assert.ok(actor.pose.fits&&skinBounds(body).max.x<x-.055-.044)
  }
 }
});

test('窄道侧身，离开墙面恢复站位，传送后不带上次的横移',async()=>{
 const {actor,point,body}=await sample();
 const passage=(x,z,h,emit)=>{emit(.20,0);emit(-.20,0)};
 const step=(space,reset)=>actor.pose(point,0,0,1/60,reset,false,0,0,0,null,null,null,space);
 step(passage,true);
 const box=skinBounds(body);
 assert.ok(actor.pose.fits&&box.max.x<.20&&box.min.x>-.20);
 step((x,z,h,emit)=>emit(.19,0),true);
 assert.ok(body.position.x<-.1);
 for(let i=0;i<40;i++)step(()=>{},false);
 assert.ok(body.position.length()<.001&&body.rotation.y===0);
 step((x,z,h,emit)=>emit(-.19,0),false);
 point.z+=4;step(()=>{},false);
 assert.equal(body.position.length(),0)
});
