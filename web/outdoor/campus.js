/* 位置按校方图、俯视图和场景照片综合估算。北为 -Z，东为 +X。
   轮廓参考 © OpenStreetMap contributors, ODbL, way 604218730，已简化。
   影像查看来源 Esri, Vantor, Earthstar Geographics, and the GIS User Community。 */
// 《回忆聊城一中》02:02，暂按从东往西看连廊。沿路的单侧棚和对面的红墙
// 都在这个估算范围内，未测定地界。路轴与棚轴分开，车棚不遮盖车道。
const eastBay={x:113.6,z:40.72,len:54.4,span:9.24,roadZ:49.08,roadWidth:7.48,eyeX:143,
 trees:[[82.67,43.18,10.75],[84.92,38.17,12.83],[75.94,53.38,12.1]]};
const eastFenceCorner=[81,35.5],eastFenceNorth=[79,-71];
const campus=[[-130,218],[-45,247],[25,252],[117,250],[116,191],[237,188],[236,90],[101,94],[99,68],[145,68],[145,35.5],eastFenceCorner,eastFenceNorth,[-34,-71],[-46,-38],[-46,-21],[-44,-8],[-45,21],[-51,36],[-68,57],[-78,62]];
const shore=[[-72,-71],[-81,-34],[-94,1],[-108,50],[-124,105],[-144,157],[-168,205]];
const west=shore.map(([x,z])=>[x-25,z-7]);
const platform=[...shore,...campus.slice(0,-7)];
const outerBank=west.map(([x,z])=>[x-13.5,z]);
// 步道端头垂直于各自的路轴，两端都退回草坪，给斜切角留出余量。
const bankWalk=west.map(([x,z],i)=>{
 const q=i===0?west[1]:i===west.length-1?west[i-1]:null;
 if(!q)return [x-4.83,z];
 const dx=q[0]-x,dz=q[1]-z,t=1.52/Math.hypot(dx,dz);
 return [x-4.83+t*dx,z+t*dz]
});
const westRoad=bankWalk.map(([x,z])=>[x-4.88,z]);
const westLanding=[...west.map(([x,z])=>[x-.72,z]),...outerBank.slice().reverse().map(([x,z])=>[x+.62,z])];
const grounds=[...outerBank,...campus.slice(0,-7)];
const siteBounds=new T.Box2().setFromPoints(grounds.map(([x,z])=>new T.Vector2(x,z)));
const siteCenter=siteBounds.getCenter(new T.Vector2());
const siteRadius=Math.max(...grounds.map(([x,z])=>Math.hypot(x-siteCenter.x,z-siteCenter.y)));
scenery();
const bedY=canalBridge.water-.12;
slab(grounds,bedY,5.95+bedY,0xe6e6df,.4,true);
slab(platform,-.08,-bedY,0xdadfd8,.06,true);
slab(campus,.002,.1,0xe6e7e1);
canalWater();
chain(grounds,.48,.32,-4.9,0xb2c1bd,true);
// 沿用原版随机序列，保持树位不随水面细节调整。
for(let i=0;i<230*3;i++)rnd();
const backdrop=draw(new T.PlaneGeometry(4000,4000).rotateX(-pi/2),0xe2e6e4,false,true);
backdrop.position.y=-6.01;
// 从运河至门前的桥面、步道与栏杆
// 栏杆、短墙和斜向围墙按画出的线段判断距离，兼顾转角和端柱。
const fenceSegments=[];
function addBarrier(x,z,X,Z,r=.55){
 const dx=X-x,dz=Z-z;
 if(!dx&&!dz)return;
 fenceSegments.push({x,z,dx,dz,r2:r*r,inv:1/(dx*dx+dz*dz),
  left:Math.min(x,X)-r,right:Math.max(x,X)+r,north:Math.min(z,Z)-r,south:Math.max(z,Z)+r})
}
function hitsFence(x,z){
 for(const f of fenceSegments){
  if(x<f.left||x>f.right||z<f.north||z>f.south)continue;
  const u=x-f.x,t=z-f.z,k=clamp((u*f.dx+t*f.dz)*f.inv,0,1);
  if((u-k*f.dx)**2+(t-k*f.dz)**2<f.r2)return true
 }
 return false
}
function fence(pts,h=1.8,solid=false){
 for(let i=1;i<pts.length;i++){
  let [x,z]=pts[i-1],[X,Z]=pts[i];
  addBarrier(x,z,X,Z);
  strip(x,z,X,Z,.4,solid?h:.4,solid?h/2:.2,plaster);
  strip(x,z,X,Z,solid?.55:.16,.12,h,white);
  const count=Math.ceil(Math.hypot(X-x,Z-z)/3.35);
  row(x,z,X,Z,count+1,(a,b)=>{box(a,h/2,b,.3,h+.2,.3,white);box(a,h+.13,b,.42,.1,.42,stone)});
  if(!solid)row(x,z,X,Z,count*5+1,(a,b)=>box(a,h/2,b,.055,h,.055,slate,0,false))
 }
}
// 仅在西门两侧的接缝柱之间改用 Blender 墙体。
fence([[-44.97,19.66],...campus.slice(-4),...campus.slice(0,-5)],1.95,true);
const street=[[-49,-70],[-58,-34],[-62,0],[-69,30],[-90,64],[-106,109],[-122,153],[-146,210]];
chain(street,10,.08,-.033,road,false,false);
// 西门与沿河路交叉口有黄色网格，边界与格距按路宽示意。
chain([...street.slice(0,2),[-61.32,-5.76]],.16,.018,.012,paper,false,false);
chain([[-63.34,5.76],...street.slice(3)],.16,.018,.012,paper,false,false);
{
 const a=5.65,grid=(x,z)=>[-62+x-z*.17,z],yellow=0xe7b34a;
 chain([grid(-a,-a),grid(a,-a),grid(a,a),grid(-a,a)],.17,.018,.057,yellow,true,false);
 for(const s of [-1,1])for(let i=-4;i<=4;i++){
  const d=i*2*a/5,x=Math.max(-a,d-a),X=Math.min(a,d+a);
  strip(...grid(x,s*(x-d)),...grid(X,s*(X-d)),.105,.014,.055,yellow,false)
 }
}
const pathOnBridge=buildCanal();
pad(-78,0,33,10,road,-.008);pad(-53,0,15,21,stone,-.022);
areaRoad(-26,0,78,9.4);
areaRoad(0,72,10.2,153.4);
areaRoad(buildLane.east/2,131,buildLane.east,8.4);
areaRoad(74.25,eastBay.roadZ,140.5,eastBay.roadWidth);
{
 const {west,east,crossRoad,crossWidth}=eastLane,north=eastBay.roadZ+eastBay.roadWidth/2;
 const bend=buildLane.bend;
 areaRoad((west+east)/2,(north+bend)/2,east-west,bend-north);
 // 东门前的车道向球场一侧加宽，与精英大道东端取齐。
 areaRoad((east+buildLane.east)/2,(buildLane.north+bend)/2,buildLane.east-east,bend-buildLane.north);
 areaRoad((east+235.5)/2,crossRoad,235.5-east,crossWidth)
}
areaRoad(192,144,5.5,80);
areaRoad(120,146.65,6,83.7);
areaRoad(35.05,-.08,44.1,8.8);
areaRoad(41,-14,7,26);
areaRoad(-36,100,65,4.2);
areaRoad(-9,118,4.2,35);
for(const j of [-1,1]){
 pad(.19*j,69,.145,126,0xebb953,.056);pad(-23,.18*j,36,.13,0xebb953,.056);
 pad(4.81*j,70,.107,125,paper,.058);
 for(let x=8;x<82;x+=6)pad(x,131+3.12*j,3.1,.095,paper,.057);
}
for(let i=-4;i<=4;i++){pad(i*.89,6,.49,2.45,paper,.063);pad(i*.89,138,.49,2.45,paper,.063);pad(-39,i*.88,2.65,.46,paper,.063)}
function tilePlaza(x,z,w,d,s=3){
 pad(x,z,w,d,stone,.018);
 for(let i=s;i<w;i+=s)pad(x-w/2+i,z,.038,d,trim,.027);
 for(let i=s;i<d;i+=s)pad(x,z-d/2+i,w,.038,trim,.027);
}
tilePlaza(38,-11,36,31);tilePlaza(151,147,60,76);tilePlaza(-39,118,39,36);
tilePlaza(-19,24,32,41,2.4);
// 对照冬季俯拍时，落叶乔木切换为分叉枝条。树干位置和碰撞保持不变。
function branchTip(x,y,z,a,d,h,fit){
 const bark=0x857a67;
 function twig(A,B,r){
  const delta=B.clone().sub(A),mid=A.clone().lerp(B,.5);
  const segment=batch('twig',mid.x,mid.y,mid.z,r,delta.length(),r,bark,0,false,new T.Quaternion().setFromUnitVectors(up,delta.normalize()),'twigs');
  if(fit)segment.premultiply(fit)
 }
 const root=v(x,y,z),R=motifSeed((x*389+z*215+y*995)|0);
 for(let i of [-1,1]){
  const turn=a+i*(.56+.63*R()),reach=d*(.38+.30*R()),rise=h*(.64+.41*R());
  const crown=v(x+Math.cos(turn)*reach,y+rise,z+Math.sin(turn)*reach);
  const fork=root.clone().lerp(crown,.41+.21*R());
  fork.x+=Math.sin(turn)*d*.12;fork.z-=Math.cos(turn)*d*.12;
  twig(root,fork,.058);twig(fork,crown,.033);
  for(const j of [-1,1]){
   const q=turn+j*(.69+.63*R()),len=d*(.22+.20*R());
   const end=v(crown.x+len*Math.cos(q),crown.y+h*(.33*R()-.1),crown.z+len*Math.sin(q));
   twig(fork,end,.026);
   const bud=fork.clone().lerp(end,.66);
   twig(bud,v(bud.x+len*.5*Math.cos(q+j),bud.y+rise*.32,bud.z+len*.5*Math.sin(q+j)),.013)
  }
 }
}
// 靠楼的树冠向开阔处生长。按枝头偏移及叶片平面最外角预留范围，
// 连同落叶后的枝梢一起调整。树干、树池和路缘位置独立于冠幅。
const treeWalls=[...Object.values(sitePlan),...westBounds];
function canopyFit(x,z,r){
 const reach=2.08*r;
 let left=-reach,right=reach,front=-reach,back=reach;
 for(const [a,b,c,d] of treeWalls){
  const dx=Math.max(a-x,x-b),dz=Math.max(c-z,z-d);
  if(Math.max(dx,dz)>reach+.33)continue;
  if(dx>dz){
   if(x<a)right=Math.min(right,a-x-.33);
   else left=Math.max(left,b-x+.33)
  }else{
   if(z<c)back=Math.min(back,c-z-.33);
   else front=Math.max(front,d-z+.33)
  }
 }
 if(right-left===2*reach&&back-front===2*reach)return null;
 const dx=clamp((left+right)/2,-.4*r,.4*r),dz=clamp((front+back)/2,-.4*r,.4*r);
 const sx=Math.min(right-dx,dx-left)/reach,sz=Math.min(back-dz,dz-front)/reach;
 return new T.Matrix4().set(sx,0,0,x*(1-sx)+dx,0,1,0,0,0,0,sz,z*(1-sz)+dz,0,0,0,1)
}
function tree(x,z,h=10,r=3.2,form=0,clearance=0,willow=false){
 let bark=0x999f91,clr=[0xb9cbb7,0xc3d2be,0x97b09d,0xbacbab,0xa7bfae,0xc7d2b6][Math.floor(rnd(0,6))];
 ao(x,z,r*3.05,r*2.96,.085);
 const R=motifSeed(Math.imul(Math.round(x*100),73856093)^Math.imul(Math.round(z*100),19349663));
 const yaw=R()*tau;
 const trunk=h*(form?.88:.65+.058*R()),dia=clamp(h*(.017+.004*R()),.075,.32);
 batch('trunk',x,trunk/2,z,dia,trunk,dia,bark,yaw);
 function stem(y){
  const [,,u,w]=trunkSection(y/trunk);
  return [x+dia*(u*Math.cos(yaw)+w*Math.sin(yaw)),y,z+dia*(w*Math.cos(yaw)-u*Math.sin(yaw))]
 }
 if(h>4)trunks.push([x,z,dia+.21]);
 if(form===1){
  // 常绿树按层向上收尖，枝干有轻微下垂，冬季仍然保留。
  for(let j=0;j<7;j++){
   const u=j/7,L=r*(.92-.81*u),Y=h*(.227+u*.8);
   for(let i=0;i<5;i++){
    const a=i*1.256+j*2.41,f=.58*L;
    batch('leaf'+(j+i)%4,x+f*Math.cos(a),Y,z+f*Math.sin(a),L*.76,h*(.084+.021*u),L*.56,
     [0x456133,0x386143,0x355d3d,0x507942][(j+i)%4],-a)
   }
  }
  return
 }
 const fit=canopyFit(x,z,r);
 const point=p=>fit?v(...p).applyMatrix4(fit).toArray():p;
 let n=h>7?6:4,angle=rnd(0,tau);
 const pruned=h>11.4&&Math.abs(x)<8&&z<54;
 // 保留原有树位和冠幅的随机序列。每株的偏枝、弯折和色差另用独立种子。
 if(willow)clr=0x748e43;
 const spread=.88+.19*R(),tone=new T.Color(colorFor(clr));
 function sprig(a,b,r){
  const q=v(...b).sub(v(...a)),len=q.length(),mid=v(...a).lerp(v(...b),.5);
  mid.addScaledVector(q.normalize(),-.21*r);
  batch('bough',mid.x,mid.y,mid.z,r,len+.42*r,r,bark,0,true,new T.Quaternion().setFromUnitVectors(up,q))
 }
 const leader=point([x,h*.86,z]);
 sprig(stem(trunk),leader,dia*.25);
 for(let j=0;j<n;j++){
  const a=j*2.4+angle+(R()-.5)*.38,f=j===0?.06:rnd(.44,.7);
  const dx=Math.cos(a)*r*f,dz=Math.sin(a)*r*f;
  let top=j===0?h*(.84+.055*R()):h*rnd(.625,.817);
  if(pruned&&j)top=h*(.703+.116*R());
  if(j>0){
   const base=h*rnd(.29,.46),twist=(R()-.5)*.65,side=j%2?1:-1;
   const limb=(reach,turn,y)=>point([x+dx*reach-dz*turn,y,z+dz*reach+dx*turn]);
   const elbow=limb(.38+.21*R(),twist,mix(base,top,.26+.18*R()));
   const fork=limb(.75+.32*R(),twist*.82,mix(base,top,.58+.14*R()));
   const tip=limb(.96,0,top),w=dia*(.53+.21*R());
   if(willow)willowTips.push([...tip,a,r,clearance]);
   sprig(stem(base),elbow,w);
   sprig(elbow,fork,w*.63);
   sprig(fork,tip,w*.38);
   if(h>7){
    const reach=.24+.23*R(),y=mix(elbow[1],top,.57);
    const spur=limb(.78,twist+side*reach,y);
    sprig(elbow,spur,w*.42);
    sprig(spur,limb(1.27,twist+side*reach*1.35,top),w*.23);
    sprig(fork,limb(1.34,-side*reach,top*.995),w*.24)
   }
  }
  const sz=r*(j===0?.82:rnd(.5,.79));
  const shade=tone.clone().multiplyScalar(spread*(.76+.48*R()));
  const cluster=batch('leaf'+(j%4),x+dx,top,z+dz,sz,sz*rnd(.91,1.28)*(pruned?.74:1),sz*(.88+.16*R()),shade.getHex(),a,true,null,'crown');
  if(fit)cluster.premultiply(fit);
  if(clearance)clearCanopy(cluster,j%4,clearance+.16*(1+Math.cos(a)));
  if(j)branchTip(x+dx*.96,top,z+dz*.96,a,r*.74,(h-top)*.84,fit)
 }
}
function avenue(a,b,c,d,n,h=10,r=3.1,jitter=.25,clearance=0){
 row(a,b,c,d,n,(x,z)=>tree(x+rnd(-jitter,jitter),z+rnd(-jitter,jitter),h*rnd(.89,1.16),r*rnd(.84,1.16),0,clearance))
}
function bed(x,z,w,d,shrubs=false){
 pad(x,z,w+.47,d+.47,white,.147);pad(x,z,w,d,grass,.16);
 if(shrubs){
  forbid(x,z,w,d);
  box(x,.435,z,w,.59,d,0xb1c5aa);
  const n=Math.ceil(Math.max(w,d)/1.28);
  row(x-(w>d?w*.44:0),z-(w>d?0:d*.44),x+(w>d?w*.44:0),z+(w>d?0:d*.44),n,(xx,zz,j)=>batch('leaf'+j%4,xx,.75,zz,.8,rnd(.34,.57),.69,0xb9cbb0,rnd(0,pi)))
 }
}
function lamp(x,z,axis=1){
 forbid(x,z,.27,.27);
 cyl(x,2.42,z,.072,4.78,slate);cyl(x,.47,z,.145,.9,stone);
 for(let s of [-1,1]){
  beam([x,4.5,z],[x+axis*s*.66,5.15,z+(1-axis)*s*.66],.052,slate);
  ball(x+axis*s*.66,5.18,z+(1-axis)*s*.66,.21,paper)
 }
}
// A 00:39，蓝色灯杆与两侧下垂的弯臂灯
function avenueLamp(x,z){
 forbid(x,z,.27,.27);
 cyl(x,.39,z,.14,.74,0x485e66);cyl(x,2.21,z,.082,4.41,0x316581);
 cyl(x,4.65,z,.061,.68,slate);
 for(let s of [-1,1]){
  const p=a=>[x+s*.53*(1-Math.cos(a)),4.97+.56*Math.sin(a),z];
  for(let i=0;i<10;i++)beam(p(i*pi/10),p((i+1)*pi/10),.037,0x687980);
  cyl(x+s*1.06,4.92,z,.059,.27,slate);
  ball(x+s*1.06,4.71,z,.299,0xfff4df,.255,.299);
  cyl(x+s*1.06,4.8,z,.337,.13,slate);disc(x+s*1.06,4.72,z,.34,.045,ink)
 }
}
function bench(x,z,a=0){
 // 靠背与坐面沿实际朝向阻挡，沿河斜放的长椅也留出两端通道。
 const [ax,az]=at(x,z,a,-.88,0),[bx,bz]=at(x,z,a,.88,0);
 addBarrier(ax,az,bx,bz,.622);
 const b=local(x,z,a);
 for(let i=-2;i<=2;i++)b(0,.49,i*.124,2,.09,.106,0x975936);
 for(let j of [-1,1]){b(.78*j,.28,0,.13,.49,.55,white);b(.78*j,.72,-.275,.08,.49,.07,slate)}
 b(0,.88,-.285,2,.23,.065,0x955433)
}
for(let i=0;i<street.length-1;i++){
 let [x,z]=street[i],[X,Z]=street[i+1];
 row(x-9,z,X-9,Z-4,Math.ceil((Z-z)/8),(a,b)=>{if(Math.abs(b)>7)tree(a,b,rnd(9,14),rnd(3.2,4.6))});
 row(x+7,z,X+7,Z-4,Math.ceil((Z-z)/9),(a,b)=>{if(Math.abs(b)>10)tree(a,b,rnd(7,10),rnd(2.5,3.5))});
}
// 林荫道现存照片可见低路缘、粉花与对面的绿篱。三处园路开口和尺寸按漫游净距推定。
// 每个入口给出中心 z 和浅色面层宽度。深色边条和花池分界共用同一个端点。
const gardenMouths=[[13.42,1.57],[26,1.79],[41,1.79]];
const gardenRim=.105,gardenJoin=7.92,avenueEdge=5.1;
const westGaps=gardenMouths.map(([z,w])=>[z-w/2-gardenRim,z+w/2+gardenRim]);
const avenueBeds=[
 [-1,8.45,westGaps[0][0]],
 [-1,westGaps[0][1],westGaps[1][0]],
 [-1,westGaps[1][1],westGaps[2][0]],
 [-1,westGaps[2][1],52.36],
 [1,8.35,21.16],[1,28.28,40.05],[1,41.73,43.42]
];
const treeLights=[12,33,48,79,99,124,137];
// 东边的路灯原在停车棚横路的车道里，移至路口北面的短树池。
const lightStops=s=>treeLights.map(z=>s>0&&z===48?42.46:z);
for(let s of [-1,1]){
 for(let [a,b] of [[9,39],[44.8,48.1],[86,93],[116,125]]){
  if(s<0&&a===86)continue;
  // 北段花池与路口铺装一起在 planting.js 中生成，东侧末株从车道移到路口树池，保留折廊前的通道。
  if(a>=86)bed(s*6.55,(a+b)*.5,1.77,b-a);
  row(s*6.57,a,s*6.57,b,Math.floor((b-a)/8)+1,(x,z)=>tree(x,s>0&&a===44.8?42.59:z,rnd(11.8,14.35),a<50?rnd(3.78,4.49):rnd(3.12,3.83)))
 }
 for(const z of lightStops(s))avenueLamp(5.52*s,z);
 avenue(-34,6.95*s,-9,6.95*s,4,11,3.55);
 for(let x of [-34,-18,-6])lamp(x,5.42*s,0)
}
for(let [x,z] of [[-6.3,5],[5.8,130]]){
 forbid(x,z,.15,.15);cyl(x,1.77,z,.074,3.43,slate);box(x,3.03,z,2.55,.62,.11,ink);plaque(x<0?'栋梁大道':'精英大道',x,3.03,z-.06,2.08,.42,pi,'#fafdf8')
}
avenue(-69,53,-17.5,53,8,10.2,3.25,.9);
avenue(...xingzhiRow,8.8,2.88);
// 沿用原随机序列，路口第一棵退到管线和横向绿篱以南。
for(const z of eastLane.treeZ)tree(eastLane.treeX+rnd(-.20,.20),z+rnd(-.15,.15),11.4*rnd(.89,1.16),3.46*rnd(.84,1.16));
avenue(-87,139,-9,139,12,11.8,4.15,1.0);avenue(9,139,70,139,10,10.9,4,1.0);
avenue(-89,144,-8,144,13,10,3.55,1);avenue(10,144,69,144,9,10,3.9,1);
avenue(79.45,120,79.45,125,2,6,2.15,.25,3.10);
avenue(89,94,229,94,21,7.8,2.5);
avenue(128,108,142,108,3,8,2.85);tree(168,108,8,2.74);
avenue(111,193,111,235,8,9,2.91);
avenue(-42,241,-23,244,4,10,3.4);
avenue(31,242,74,244,8,9,3.6);
// 西南斜墙与弯道相距最近处不栽树。分段保留原有株数，后续树位不变。
avenue(-115,215,-90.5,230.2,5,9,3.4,.35);
avenue(-66.5,238.7,-48.5,241,4,9,3.4);
avenue(-117,205,-93,139,10,11,4,.66);
avenue(-90,127,-78,87,8,10,3.28);
avenue(-40.17,-35,-37.1,-15.94,5,8.4,2.23);
avenue(10,-7,29,-7,4,8,3);
avenue(-26,-22,-16,-22,3,7.8,2.7);avenue(7.4,-22,24,-22,5,8.1,2.42);
for(let x of [-60,-33,-13,12,34,57])bench(x,135.9,pi);
for(let x of [8,29,52,73])lamp(x,135.2,0);


// 运河对岸仅作环境参照。稀疏的树列留出桥口，独立种子避免牵动校内树位。
const bankTrees=[];
approx(()=>{
 const saved=seed;
 seed=1294;
 for(let i=1;i<west.length;i++){
  const [x,z]=west[i-1],[X,Z]=west[i];
  const count=Math.round(Math.hypot(X-x,Z-z)/11.3);
  for(let j=0;j<count;j++){
   const u=(j+.5)/count,t=mix(z,Z,u);
   if(Math.abs(t+6)<6)continue;
   // 只收西岸低垂的叶片，避免遮住两侧步行视线。净空是漫游设计值。
   const tx=mix(x,X,u)-rnd(1.66,2.1);
   bankTrees.push([tx,t]);
   tree(tx,t,rnd(7.1,9.25),rnd(2.97,3.84),0,2.65,(i+j)%3!==0)
  }
 }
 seed=saved
});
hangWillows();
