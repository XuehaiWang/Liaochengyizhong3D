import test from 'node:test';
import assert from 'node:assert/strict';
import {runInNewContext} from 'node:vm';
import {readBytes,readScript} from '../tools/modules.mjs';

const source=['vendor/three.min.js','walk-view/arm-rig.js','walk-view/arm-stride.js','walk-view/arm-motion.js']
 .map(readScript).join('\n;\n');
const {T,armGeometry,bindArm,poseArm,armStride}=runInNewContext(source+`
 const T=THREE,pi=Math.PI,tau=2*pi,v=(...xyz)=>new T.Vector3(...xyz);
 const {lerp:mix,clamp}=T.MathUtils;
 ;({T,armGeometry,bindArm,poseArm,armStride})
`,{TextDecoder});
const bytes=readBytes('walk-view/forearms.bin');
const data=armGeometry(bytes.buffer.slice(bytes.byteOffset,bytes.byteOffset+bytes.length));
const arm=side=>bindArm(data,new T.MeshStandardMaterial(),side);
const motion={shoulder:0,drive:0,turn:0,lean:0,brake:0,pace:0,run:0,sway:0,nod:0,lift:0,reduced:false,wall:0};
const idle={guard:0,wind:0,reach:0,hook:false,side:-1};
const hit={...idle,guard:1,reach:1};

test('左右手共享网格与皮纹，每侧的 18 个关节独立，四权重归一且有双姿态遮蔽',()=>{
 const left=arm(-1),right=arm(1);
 const [a,b]=[left,right].map(hand=>hand.root.children[0]);
 assert.equal(a.geometry,b.geometry);
 assert.notEqual(a.skeleton,b.skeleton);
 assert.equal(a.skeleton.bones.length,18);
 assert.ok(bytes.length<700*1024);
 const {skinIndex,skinWeight,cavity,position,normal,uv}=data.geometry.attributes;
 assert.equal(cavity.count,position.count);
 assert.equal(normal.count,position.count);
 assert.equal(uv.count,position.count);
 assert.ok(skinIndex.array.every(i=>i<18));
 assert.ok(data.geometry.index.array.every(i=>i<position.count));
 let varied=0;
 for(let i=0;i<position.count;i++){
  const w=new T.Vector4().fromBufferAttribute(skinWeight,i);
  assert.ok(Math.abs(w.x+w.y+w.z+w.w-1)<1e-6);
  if(Math.abs(cavity.getX(i)-cavity.getY(i))>.06)varied++;
 }
 assert.ok(varied>200);
});

test('半握、待机和握紧时四指扣向掌心，拇指压在食指与中指外侧',()=>{
 const hand=arm(1),mesh=hand.root.children[0];
 const {skinIndex,skinWeight}=mesh.geometry.attributes;
 const [,base,hinge,tip]=data.digits[0];
 const length=base.distanceTo(hinge)+hinge.distanceTo(tip);
 assert.ok(length>.046&&length<.049);
 // 验证蒙皮后的表面，不能只比较关节中心。左右手在求解后才做镜像。
 for(const curl of [.48,.8,1]){
  hand.place(new T.Vector3(),new T.Vector3(0,-.239,0),new T.Vector3(0,1,0),0,curl);
  hand.root.updateMatrixWorld(true);
  const sections=Array.from({length:18},()=>[]);
  for(let i=0;i<skinIndex.count;i++){
   if(skinWeight.getX(i)<.57)continue;
   const point=mesh.getVertexPosition(i,new T.Vector3()).multiplyScalar(1000);
   sections[skinIndex.getX(i)].push(point);
  }
  function touches(a,b,mm){
   return sections[a].some(p=>sections[b].some(q=>p.distanceToSquared(q)<mm*mm))
  }
  for(const end of [7,10,13,16])assert.ok(touches(end,1,3),`第 ${end} 节没有收向掌心，握紧程度 ${curl}`);
  assert.ok(touches(4,6,2)&&touches(4,9,2),`拇指指腹没有贴合两指，握紧程度 ${curl}`);
  const center=i=>new T.Box3().setFromPoints(sections[i]).getCenter(new T.Vector3());
  const thumb=center(4),index=center(6),middle=center(9);
  assert.ok(thumb.x>index.x&&thumb.x<middle.x&&thumb.z<Math.min(index.z,middle.z));
 }
});

test('横屏、竖屏和贴墙下连击保持肘腕连接，延长的上臂末端不能露在屏幕内',()=>{
 const cuts=[];
 const position=data.geometry.attributes.position;
 for(let i=0;i<position.count;i++)if(position.getY(i)<-.46)cuts.push(i);
 assert.ok(cuts.length>=20);
 const point=new T.Vector3();
 for(const aspect of [2.2,16/9,1,.48])for(const side of [-1,1]){
  const view=new T.PerspectiveCamera(54,aspect,.015,2);
  const hand=arm(side),mesh=hand.root.children[0];
  for(const wall of [0,1])for(const hook of [false,true])for(let step=0;step<=10;step++){
   const reach=step*.1;
   poseArm(hand,aspect,{...hit,side,reach,hook},{...motion,wall});
   hand.root.updateMatrixWorld(true);
   const elbow=mesh.skeleton.bones[17].getWorldPosition(new T.Vector3());
   const wrist=mesh.getWorldPosition(new T.Vector3());
   assert.ok(Math.abs(elbow.distanceTo(wrist)-.239)<1e-5);
   for(const i of cuts){
    const p=mesh.getVertexPosition(i,point).applyMatrix4(mesh.matrixWorld);
    if(p.z>-.015)continue;
    p.project(view);
    assert.ok(Math.max(Math.abs(p.x),Math.abs(p.y))>1,JSON.stringify({aspect,side,wall,reach,hook,p}));
   }
  }
 }
});

test('出拳沿视线伸向中央，另一手保持在侧边，贴墙时缩短行程',()=>{
 const lead=arm(-1),cover=arm(1);
 function wrist(hand,pose,wall=0){
  poseArm(hand,16/9,pose,{...motion,wall});
  return hand.root.children[0].getWorldPosition(new T.Vector3());
 }
 const rest=wrist(lead,idle);
 const strike=wrist(lead,hit);
 assert.ok(rest.x<-.14&&Math.abs(strike.x)<.05);
 assert.ok(wrist(cover,hit).x>.13);
 assert.ok(strike.z<rest.z-.12);
 assert.ok(wrist(lead,hit,1).z>strike.z+.09);
 assert.ok(wrist(lead,{...hit,hook:true,reach:.5}).x<wrist(lead,{...hit,reach:.5}).x-.08);
});

test('竖屏近墙与空击时护手不遮挡出拳中心',()=>{
 const lens=new T.PerspectiveCamera(54,393/852,.015,2);
 const point=new T.Vector3();
 for(const side of [-1,1])for(const wall of [0,1]){
  const cover=arm(-side),mesh=cover.root.children[0];
  poseArm(cover,lens.aspect,{...hit,side},{...motion,wall});
  cover.root.updateMatrixWorld(true);
  const pos=mesh.geometry.attributes.position;
  for(let i=0;i<pos.count;i++){
   if(pos.getY(i)<0)continue;
   mesh.getVertexPosition(i,point).applyMatrix4(mesh.matrixWorld).project(lens);
   assert.ok(-side*point.x>.27||point.y<-.17,'护手遮挡中心');
  }
 }
});

test('以 1080 像素画高量取稳态拳峰，走路和冲刺都有前后行程，抑制上下颠簸',()=>{
 const span=a=>Math.max(...a)-Math.min(...a);
 for(const fps of [30,60,120])for(const speed of [3.65,9.49])for(const aspect of [16/9,393/852]){
  const lens=new T.PerspectiveCamera(54,aspect,.015,2);
  const arms=[arm(-1),arm(1)],stride=armStride();
  const samples=[[],[]],wrist=[[],[]];
  for(let i=0;i<=fps*3;i++){
   stride.tick(1/fps,0,-speed*i/fps,0,0,{},false);
   if(i<fps)continue;
   arms.forEach((hand,j)=>{
    poseArm(hand,aspect,idle,{...motion,...stride.value});
    hand.root.updateMatrixWorld(true);
    const mesh=hand.root.children[0],knuckle=mesh.skeleton.bones[8];
    samples[j].push(knuckle.getWorldPosition(new T.Vector3()).project(lens).y*540);
    wrist[j].push(mesh.position.z)
   });
  }
  for(const j of [0,1]){
   assert.ok(span(samples[j])<(speed<4?9:22),JSON.stringify({fps,aspect,speed,height:span(samples[j])}));
   assert.ok(span(wrist[j])>(speed<4?.012:.029));
  }
  // 双腕交替前伸，不同时抽动。
  assert.ok(span(wrist[0].map((z,i)=>z+wrist[1][i]))<.0001)
 }
});

test('横移有侧倾，急停有收势，原地、受阻、空中和传送均不继续跨步',()=>{
 const stride=armStride();
 let x=0,z=0;
 function move(dx,dz,jump={},reduced=false){
  x+=dx;z+=dz;
  return stride.tick(1/60,x,z,0,0,jump,reduced)
 }
 move(0,0);
 for(let i=0;i<60;i++)move(.06,0);
 assert.ok(stride.value.lean>.95);
 for(let i=0;i<60;i++)move(0,-.06);
 assert.ok(stride.value.lean<.01);
 move(0,0);
 assert.ok(stride.value.brake>0);
 for(let i=0;i<90;i++)move(0,0);
 assert.ok(!move(0,0));
 assert.ok(Object.values(stride.value).every(x=>x===0));
 for(let i=0;i<60;i++)move(0,-.06,{airborne:true,velocity:-2});
 assert.equal(stride.value.drive,0);
 assert.ok(stride.value.lift>0);
 move(20,0);
 assert.ok(Object.values(stride.value).every(x=>x===0));
 for(let i=0;i<40;i++)move(0,-.1,{},true);
 assert.ok(Object.values(stride.value).every(x=>x===0));
});
