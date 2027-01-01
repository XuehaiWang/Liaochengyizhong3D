/* 一中运河桥。长、宽、跨度参照《聊城百科全书》，拱矢、桥面纵坡、石栏分格为估算。
   局部 u 沿桥向东，t 向南。桥面、通行范围、岸线断口和水面阴影共用同一条轴。 */
const canalBridge=(()=>{
 const length=36,width=9,span=18,water=-2.68;
 const co=26/Math.hypot(26,5),si=5/Math.hypot(26,5);
 const cx=-106.42,cz=-5+(cx+118)*5/26;
 const point=(u,t)=>[cx+u*co-t*si,cz+u*si+t*co];
 const along=(x,z)=>(x-cx)*co+(z-cz)*si,across=(x,z)=>(z-cz)*co-(x-cx)*si;
 const deck=u=>.043+.61*Math.cos(Math.min(1,Math.abs(u)/14.5)*pi/2)**2;
 const height=(x,z)=>{
  const u=along(x,z);
  return Math.abs(u)<=length/2&&Math.abs(across(x,z))<=width/2?deck(u):0
 };
 return {length,width,span,water,point,along,across,deck,height,co,si,cx,cz}
})();

// 两岸对应的顶点成对连接，水边距离随岸线弯折，不以包围盒代替河面。
function canalWater(){
 const {water}=canalBridge,vertices=[],distance=[],indices=[];
 styleUniforms.canalLevel={value:water};
 for(let i=0;i<shore.length;i++){
  for(const line of [shore,west])vertices.push(line[i][0],water,line[i][1]);
  distance.push(0,1);
  const j=i*2;
  if(i)indices.push(j-2,j-1,j,j,j-1,j+1)
 }
 const g=new T.BufferGeometry();
 g.setAttribute('position',new T.Float32BufferAttribute(vertices,3));
 g.setAttribute('bank',new T.Float32BufferAttribute(distance,1));
 g.setIndex(indices);
 addWater(g,water,canalBridge)
}

function buildCanal(){
 const {width,length,span,point,along,across,deck,co,si,water}=canalBridge;
 const half=width/2,end=length/2,rail=half-.235;
 const R=motifSeed(199907),yaw=-Math.atan2(si,co);
 const xyz=(u,y,t)=>{const [x,z]=point(u,t);return [x,y,z]};
 const ashlar=0x968e82,cap=0xc2b9a8,edge=0xaca495,railStone=0xd6cdbb;
 // 断面沿圆弧取样，拱脚以下做直壁。洞内留空，倒影相机也能从桥洞看见对岸。
 const radius=span/2,rise=2.29,top=deck(0)-.79;
 const rad=(radius*radius+rise*rise)/(2*rise),theta=Math.asin(radius/rad);
 const arch=(angle,offset=0)=>[(rad+offset)*Math.sin(angle),top-rad+(rad+offset)*Math.cos(angle)];
 const surface=(name,finishId)=>{
  const positions=[],colors=[],uv=[],idx=[],col=new T.Color();
  function quad(a,b,c,d,color,shade=1){
   const k=positions.length/3;
   col.setHex(color).multiplyScalar(shade);
   for(const [u,y,t] of [a,b,c,d]){
    positions.push(...xyz(u,y,t));colors.push(col.r,col.g,col.b);
    uv.push(u,finishId===finish.quay?y:t)
   }
   idx.push(k,k+1,k+2,k,k+2,k+3)
  }
  function done(){
   const g=new T.BufferGeometry();
   for(const [key,values,n] of [['position',positions,3],['uv',uv,2],['color',colors,3]])
    g.setAttribute(key,new T.Float32BufferAttribute(values,n));
   g.setIndex(idx);g.computeVertexNormals();
   const m=new T.MeshLambertMaterial({side:T.DoubleSide,vertexColors:true});
   dressMaterial(m,finishId);
   const mesh=new T.Mesh(g,m);
   mesh.name=name;mesh.castShadow=mesh.receiveShadow=true;scene.add(mesh)
  }
  return {quad,done}
 };
 const walls=surface('canal-arch',finish.quay),stonework=surface('canal-voussoirs',finish.granite);
 const paving=surface('canal-deck',finish.asphalt);
 const sides=[-1,1],segments=37;
 function spanPanel(u,y,U,Y){
  for(const s of sides){
   const t=s*(half-.05);
   walls.quad([u,y,t],[U,Y,t],[U,deck(U)-.07,t],[u,deck(u)-.07,t],ashlar)
  }
 }
 for(let j=0;j<segments;j++){
  const a=theta*(2*j/segments-1),b=theta*(2*(j+1)/segments-1);
  const [u,y]=arch(a),[U,Y]=arch(b);
  spanPanel(u,y,U,Y);
  // 拱腹分行砌石，入口向内减光。每块拱券有独立端面和退缝。
  for(let i=0;i<9;i++){
   const t=-half+i;
   stonework.quad([u,y,t],[U,Y,t],[U,Y,t+1],[u,y,t+1],ashlar,
    (.27+.36*Math.abs(i-4)/4)*(.87+.19*R()))
  }
  for(const s of sides){
   const key=j===Math.floor(segments/2),t=s*(half+(key?.115:.066));
   const p=arch(a+.00055,-.005),q=arch(b-.00055,-.005);
   const r=arch(b-.00055,key?.59:.436),l=arch(a+.00055,key?.59:.436);
   const shade=.82+.22*R();
   stonework.quad([...p,t],[...q,t],[...r,t],[...l,t],key?railStone:cap,shade);
   for(const [f,g] of [[p,q],[q,r],[r,l],[l,p]])
    stonework.quad([...f,t],[...g,t],[...g,s*(half-.055)],[...f,s*(half-.055)],edge,shade*.78)
  }
 }
 const spring=top-rise;
 for(const s of sides){
  const x=s*radius;
  walls.quad([x,water-.35,-half],[x,spring,-half],[x,spring,half],[x,water-.35,half],ashlar,.55);
  for(const side of sides){
   const t=side*(half-.05);
   walls.quad([x,water-.35,t],[x,spring,t],[s*end,spring,t],[s*end,water-.35,t],ashlar)
  }
  for(let i=0;i<9;i++)spanPanel(x+i*s,spring,x+(i+1)*s,spring);
 }
 // 以同一个坡度函数放样，车行面和路缘之间留出深色浅沟。
 for(let i=0;i<72;i++){
  const a=-end+i*.5,b=a+.5;
  const band=(surface,t,T,h,c)=>surface.quad([a,deck(a)+h,t],[b,deck(b)+h,t],[b,deck(b)+h,T],[a,deck(a)+h,T],c);
  band(paving,3.96,-3.96,0,0x656463);
  for(const s of sides){
   band(stonework,s*3.96,s*half,.005,edge);
   band(stonework,s*3.81,s*3.96,.004,0x4c4a45);
   const t=s*half;
   stonework.quad([a,deck(a),t],[b,deck(b),t],[b,deck(b)-.18,t],[a,deck(a)-.18,t],cap);
  }
 }
 walls.done();stonework.done();paving.done();
 // 石栏安装到路缘上，柱脚竖直，板、扶手和下沿顺着桥面坡度走。
 function post(u,t,s){
  const [x,z]=point(u,t),h=deck(u);
  const piece=(base,high,w,c)=>box(x,h+base+high/2,z,w,high,w,c,yaw);
  piece(0,.225,.43,edge);piece(.225,.075,.38,cap);piece(.30,.72,.284,railStone);
  piece(1.02,.059,.33,edge);piece(1.079,.091,.37,railStone);piece(1.17,.055,.295,cap);
  if(s){
   piece(1.225,.074,.237,railStone);
   batch('orb',x,h+1.394,z,.14,.128,.14,railStone,yaw)
  }
 }
 function beamAt(a,b,t,base,w,h,c){
  const dy=deck(b)-deck(a),len=Math.hypot(b-a,dy);
  const rot=new T.Quaternion().setFromAxisAngle(up,yaw)
   .multiply(new T.Quaternion().setFromAxisAngle(v(0,0,1),Math.atan2(dy,b-a)));
  const [x,z]=point((a+b)*.5,t);
  batch('box',x,(deck(a)+deck(b))*.5+base,z,len,h,w,c,0,true,rot)
 }
 // 桥栏从西岸步道边缘向东伸到引道。两侧岸栏在与桥栏的交点收口。
 function meet(line,t){
  for(let i=1;i<line.length;i++){
   const a=line[i-1],b=line[i],lo=across(...a),hi=across(...b);
   if(t<lo||t>hi)continue;
   const u=mix(along(...a),along(...b),(t-lo)/(hi-lo));
   return {i,u,p:point(u,t)}
  }
 }
 const ends=[west,shore].map(line=>sides.map(s=>meet(line,s*rail)));
 for(let side=0;side<2;side++){
  const s=sides[side],t=s*rail,lo=ends[0][side].u,hi=end-.24;
  const n=14;
  addBarrier(...point(lo,t),...point(hi,t),.53);
  for(let i=0;i<=n;i++){
   const a=mix(lo,hi,i/n),b=mix(lo,hi,(i+1)/n);
   post(a,t,i===0||i===n);
   if(i===n)break;
   beamAt(a,b,t,.092,.45,.18,edge);
   beamAt(a,b,t,.223,.28,.082,railStone);
   beamAt(a,b,t,.402,.143,.265,cap);
   beamAt(a+.18,b-.18,t,.407,.158,.17,edge);
   beamAt(a,b,t,.566,.208,.084,railStone);
   beamAt(a,b,t,.96,.229,.117,railStone);
   beamAt(a,b,t,.884,.158,.051,cap);
   for(let j=1;j<=4;j++){
    const u=mix(a,b,j/5);
    beamAt(u-.055,u+.055,t,.735,.113,.275,railStone)
   }
  }
 }
 for(const u of [-14.8,14.8])beamAt(u-.022,u+.022,0,.004,7.91,.008,0x393b39);
 // 石砌驳岸不跨越桥头。先沿两侧做连续临水墙，再分段处理压顶和深色透空栏。
 function quay(line,ends){
  chain(line,.63,-water+.28,(water-.28)/2,ashlar);
  const [a,b]=ends;
  for(const pts of [line.slice(0,a.i).concat([a.p]),[b.p,...line.slice(b.i)]]){
   chain(pts,.8,.17,-.015,edge);
   chain(pts,.74,.074,.096,cap);
   chain(pts,.67,.134,water+.18,0x605f51);
   for(const h of [.31,.86,1.053])chain(pts,h>1?.091:.05,.056,h,0x434b48);
   for(let i=1;i<pts.length;i++){
    const p=pts[i-1],q=pts[i],dx=q[0]-p[0],dz=q[1]-p[1];
    const bays=Math.ceil(Math.hypot(dx,dz)/3.1),ang=Math.atan2(-dz,dx);
    addBarrier(...p,...q,.59);
    row(...p,...q,1+bays*8,(x,z,j)=>{
     if(j===0&&i>1)return;
     if(j%8)box(x,.59,z,.032,.566,.035,0x424843,ang,false);
     else if(Math.abs(across(x,z))>rail+.25){
      box(x,.235,z,.343,.22,.343,edge,ang);
      box(x,.736,z,.236,.846,.236,cap,ang);
      box(x,1.176,z,.315,.081,.315,railStone,ang)
     }
    })
   }
  }
 }
 quay(shore,ends[1]);
 approx(()=>{
  slab([...west,...outerBank.slice().reverse()],-.003,-water+.12,0x95aa82,0,false);
  quay(west,ends[0]);
  chain(bankWalk,3.46,.043,.007,trim,false,false);
  chain(bankWalk,3.12,.046,.013,stone,false,false);
  // 西岸车行道与步道分开。路宽、树距和路沿按现有底座估算。
  chain(westRoad,5.34,.06,-.008,road,false,false);
  // 临桥一侧的边线为桥头留出车行口。
  const lane=dx=>westRoad.map(([x,z])=>[x+dx,z]);
  chain(lane(-2.48),.095,.014,.025,0xe5dfc9,false,false);
  const inner=lane(2.48),a=meet(inner,-4),b=meet(inner,4);
  for(const line of [inner.slice(0,a.i).concat([a.p]),[b.p,...inner.slice(b.i)]])
   chain(line,.095,.014,.025,0xe5dfc9,false,false);
  strip(...point(-22,0),...point(-17.97,0),8.02,.045,.017,road,false)
 });
 return [point(-end,-rail),point(end,-rail),point(end,rail),point(-end,rail)]
}
