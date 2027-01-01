// 在本机复用网页骨架、重力和动作驱动，导出一份带时间轴的可编辑交换件。
import {runInNewContext} from 'node:vm';
import {mkdirSync,writeFileSync} from 'node:fs';
import {readBytes,readScript} from '../../tools/modules.mjs';

const target=new URL(process.argv.includes('--jump')?'../../output/characters/person-jump/':'../../output/characters/person-motion/',import.meta.url);
const source=readBytes('assets/person/person.glb');
const meta=JSON.parse(readScript('assets/person/manifest.json'));
const realm={Int8Array,Uint8Array,Uint16Array,Uint32Array,Float32Array};
const T=runInNewContext(readScript('vendor/three.min.js')+'\nTHREE',realm);
const context={
 ...realm,T,TextDecoder,scene:new T.Scene(),shadowMat:new T.MeshBasicMaterial(),
 pi:Math.PI,tau:2*Math.PI,clamp:T.MathUtils.clamp,mix:T.MathUtils.lerp,
 goalFrames:[],pos:{x:0,z:0},
 mode:'walk',walkView:{detail:false},walkBody:{height:1.78},Zhu:{floorY:()=>0,inView:()=>false,ceilingY:()=>Infinity},lens:0,changed:false,
 fetch:async path=>{
  if(!/^assets\/person\/(manifest\.json|person\.glb)$/.test(path))throw Error(path);
  return {ok:true,json:()=>meta,arrayBuffer:()=>source.buffer.slice(source.byteOffset,source.byteOffset+source.length)}
 }
};
const {loadCampusPerson,walkJump,shoulderDuration}=runInNewContext(['indoor/model.js','person.js','walk-view/vault.js','walk-view/jump.js']
 .map(name=>readScript(name)).join('\n;\n')+'\n;({loadCampusPerson,walkJump,shoulderDuration})',context);
const jsonSize=source.readUInt32LE(12);
const g=JSON.parse(source.subarray(20,20+jsonSize));
const bin=[source.subarray(28+jsonSize)];
function add(values,type,width,extent=false){
 const data=Buffer.from(new Float32Array(values).buffer);
 const view=g.bufferViews.push({buffer:0,byteOffset:g.buffers[0].byteLength,byteLength:data.length})-1;
 bin.push(data);g.buffers[0].byteLength+=data.length;
 const a={componentType:5126,bufferView:view,type,count:values.length/width};
 if(extent){
  a.min=Array(width).fill(Infinity);a.max=Array(width).fill(-Infinity);
  for(let i=0;i<values.length;i++){
   const j=i%width;
   a.min[j]=Math.min(a.min[j],values[i]);a.max[j]=Math.max(a.max[j],values[i])
  }
 }
 return g.accessors.push(a)-1
}
const fps=30,dt=1/fps,clips=[],markers=[],show=[];
// 单独导出后退和侧步时保持固定朝向，避免把原地动作烘成向前走。
const player=await loadCampusPerson({inPlace:true}),body=player.group.getObjectByName('Walker');
const mesh=g.nodes.findIndex(n=>n.mesh===0);
const grip=body.geometry.morphAttributes.position[0].array;
g.meshes[0].primitives[0].targets=[{POSITION:add(grip,'VEC3',3,true)}];
g.meshes[0].weights=[0];g.meshes[0].extras={targetNames:['握拳']};
function sample(name,count,options={}){
 const {speed=0,side=0,jump=[],hits=[],fall=0,roll=false}=options;
 let landingFrame=-1;
 const point=new T.Vector3(),frames=[];
 walkJump.reset();player.pose(point,0,0,0,true,false);
 for(let i=0;i<count;i++){
  // 动作原地循环展示，水平位移只用于计算步态，垂直位移留在骨盆上。
  if(jump.includes(i))walkJump.takeOff();
  if(hits.includes(i))player.strike();
  if(fall&&i===6)walkJump.depart(fall);
  walkJump.tick(dt);
  const ease=Math.min(1,i/6,Math.max(0,(count-8-i)/7));
  point.z-=dt*ease*speed;point.x+=dt*ease*side;
  const y=fall?(i<6?0:walkJump.lift-fall):walkJump.lift;
  if(roll&&walkJump.landing)landingFrame=i;
  const t=landingFrame<0?null:(i-landingFrame)*dt/shoulderDuration;
  player.pose(point,y,0,dt,false,false,walkJump.lift,walkJump.velocity,walkJump.jumps,null,t>1?null:t,walkJump.landing);
  const {bones}=body.skeleton;
  const location=bones[0].position.toArray();location[1]+=y;
  frames.push({location,rotation:bones.map(b=>b.quaternion.toArray()),grip:body.morphTargetInfluences[0]})
 }
 markers.push({name,start:show.length+1});
 show.push(...frames);
 clips.push([name,frames])
}
sample('待机',64);
sample('步行',80,{speed:2.16});
sample('跑步',61,{speed:3.65});
sample('冲刺',54,{speed:9.49});
sample('后退',51,{speed:-2.16});
sample('向左移步',45,{side:-2.16});
sample('向右移步',45,{side:2.16});
sample('起跳落地',45,{jump:[5]});
sample('二段跳',52,{jump:[5,11]});
sample('腾跃接肩滚',80,{jump:[6,13],roll:true,speed:3.65});
sample('刺拳收势',43,{hits:[4]});
sample('刺拳直拳摆拳',70,{hits:[4,12,24]});
sample('离台下落',37,{fall:2.995});
g.animations=[];
for(const [name,frames] of [['全套动作',show],...clips]){
 const samplers=[],channels=[];
 const input=add(frames.map((_,i)=>i*dt),'SCALAR',1,true);
 function channel(node,path,type,width,fn){
  const values=frames.flatMap(fn);
  const output=add(values,type,width);
  channels.push({sampler:samplers.length,target:{node,path}});
  samplers.push({input,output,interpolation:'LINEAR'})
 }
 channel(0,'translation','VEC3',3,f=>f.location);
 for(const [idx,node] of g.skins[0].joints.entries())channel(node,'rotation','VEC4',4,f=>f.rotation[idx]);
 channel(mesh,'weights','SCALAR',1,f=>f.grip);
 g.animations.push({channels,samplers,name})
}
const json=Buffer.from(JSON.stringify(g)),padding=Buffer.alloc((4-json.length%4)%4,32);
const header=Buffer.alloc(20),payload=Buffer.alloc(8);
header.write('glTF');header.writeUInt32LE(2,4);
header.writeUInt32LE(28+json.length+padding.length+g.buffers[0].byteLength,8);
header.writeUInt32LE(json.length+padding.length,12);header.write('JSON',16);
payload.writeUInt32LE(g.buffers[0].byteLength);payload.write('BIN',4);
mkdirSync(target,{recursive:true});
writeFileSync(new URL('Walker.glb',target),Buffer.concat([header,json,padding,payload,...bin]));
writeFileSync(new URL('timeline.json',target),JSON.stringify({fps,markers,length:show.length},null,2));
console.log(target.href,show.length,'frames')
