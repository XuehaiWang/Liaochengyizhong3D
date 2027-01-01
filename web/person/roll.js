// 屈膝、伸手、收下颌、斜肩着地、滚背、收脚和蹬起。角度相对骨架绑定姿态，单位为弧度。
// 每行依次为进度、骨盆前转、腰背弯曲、低头、髋屈、膝屈、脚踝、肩、肘、左右腿错位。
const shoulderKeys=[
 [0,    0,   .13, .03, .24,.47,.23,.20,.33,.04],
 [.09, .24,  .52, .12,1.17,1.62,.69,.93,.42,.09],
 [.18, .67,  .86, .33,1.63,2.04,.91,1.88,.29,.23],
 [.265,1.16,1.04, .64,1.68,1.23,.34,2.32,.33,.37],
 [.34, 1.69,1.21, .94,1.74,1.54,.32,2.64,.78,.29],
 [.427,2.19,1.37,1.05,2.08,2.17,.33,2.45,1.23,.14],
 [.515,2.88,1.37,1.04,2.22,2.37,.38,2.05,1.44,.05],
 [.608,3.74,1.26, .88,2.00,2.26,.42,1.71,1.26,.09],
 [.69, 4.72,1.12, .56,1.42,2.05,.56,1.46,.88,.21],
 [.77, 5.55, .97, .24,1.18,2.42,.49,1.66,.48,.16],
 [.847,6.04, .84,-.12,1.05,2.22,.93,1.58,.33,.11],
 [.93, 6.23, .38,-.07, .68,1.29,.56,.65,.51,.06],
 [1,   tau,  .10, .05, .17,.34,.17,.04,.21,0]
];
function shoulderPose(b,t){
 let i=0;
 while(i<shoulderKeys.length-2&&t>shoulderKeys[i+1][0])i++;
 const a=shoulderKeys[Math.max(0,i-1)],p=shoulderKeys[i],q=shoulderKeys[i+1],
       d=shoulderKeys[Math.min(shoulderKeys.length-1,i+2)];
 const l=q[0]-p[0],f=(t-p[0])/l;
 function key(j){
  const u=(q[j]-a[j])*l/(q[0]-a[0]),v=(d[j]-p[j])*l/(d[0]-p[0]);
  return mix(p[j],q[j],f*f*(3-2*f))+f*(1-f)*((1-f)*u-f*v)
 }
 const curl=Math.sin(pi*t)**2,side=Math.sin(pi*clamp((t-.11)/.63,0,1))**2;
 b.pelvis.position.set(.045*side,0,.015);
 b.pelvis.rotation.set(-key(1),.15*side,.18*side,'XYZ');
 b.spine.rotation.set(-key(2)*.54,-.21*side,-.24*side);
 b.chest.rotation.set(-key(2)*.46,-.26*side,-.21*side);
 b.head.rotation.set(-key(3),.38*side,.22*side);
 for(const s of [-1,1]){
  const id=s<0?'L':'R';
  b['hip'+id].rotation.set(key(4)+s*key(9),s*.085*curl,s*.145*curl,'ZXY');
  b['knee'+id].rotation.x=-key(5)+s*key(9)*.43;
  b['foot'+id].rotation.set(key(6)-s*key(9)*.57,0,0);
  b['arm'+id].rotation.set(key(7)+s*.27*side,s*.21*side,s*(.09+.21*curl),'YXZ');
  b['elbow'+id].rotation.set(key(8)-s*.24*side,0,-s*.51*curl,'XZY');
  b['hand'+id].rotation.set(-.08-.95*side,s*.15*side,0)
 }
}

// 装载时按骨骼挑出轮廓点，供贴墙姿势和肩滚接地共用。水平环额外覆盖袖口和鞋尖。
function rollContacts(body){
 const {position,skinIndex}=body.geometry.attributes;
 const angles=16,n=angles*4,indices=new Uint32Array(n*body.skeleton.bones.length);
 const best=new Float32Array(indices.length).fill(-Infinity);
 // 腰背在蜷曲时有局部凸起，沿衬衫与裤腰逐带保留后侧表面。
 const back=new Map();
 const dirs=Array.from({length:n},(_,j)=>{
  const c=Math.cos(tau*j/angles),s=Math.sin(tau*j/angles);
  return j>=angles*3?[c,0,s]:[.6*(Math.floor(j/angles)-1),c,s]
 });
 for(let i=0;i<position.count;i++){
  const first=n*skinIndex.getX(i),x=position.getX(i),y=position.getY(i),z=position.getZ(i);
  if(y>.72&&y<1.5&&Math.abs(x)<.26){
   const cell=Math.floor(y*50)*16+Math.floor(x*20);
   const old=back.get(cell);
   if(old===undefined||z>position.getZ(old))back.set(cell,i)
  }
  for(let j=0;j<n;j++){
   const d=dirs[j],p=x*d[0]+y*d[1]+z*d[2];
   if(p>best[first+j]){best[first+j]=p;indices[first+j]=i}
  }
 }
 const points=[...new Set([...indices,...back.values()])],v=new T.Vector3();
 function support(group){
  group.updateMatrixWorld(true);
  let low=Infinity;
  for(const i of points)low=Math.min(low,body.getVertexPosition(i,v).y);
  return .006-low
 }
 return {support,points}
}
