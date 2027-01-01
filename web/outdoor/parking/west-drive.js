// 西门内的地下车库入口。沿实地航拍可见的长顶转向，坡底只示意库门，不推定停车层平面。
function buildWestDrive(g){
 const {line,start,mouth,lintel,end,half,wall,axis,level}=g;
 const point=(z,u,h=0)=>[axis(z)+u,level(z)+h,z];
 const floor=[],chevrons=[],paint=[],concrete=[],skirt=[];
 const paintUV=new Map([[paint,[]],[chevrons,[]]]);
 function quad(target,a,b,c,d){
  target.push(...a,...b,...c,...a,...c,...d);
  paintUV.get(target)?.push(0,0,0,1,1,1,0,0,1,1,1,0)
 }
 function band(target,a,b,x,w,h){
  quad(target,point(a,x-w/2,h),point(b,x-w/2,h),point(b,x+w/2,h),point(a,x+w/2,h))
 }
 // 两道车辙之间保留浅色混凝土，分缝和防滑槽只着色，不改变踏面。
 for(let i=1;i<line.length;i++){
  const [a,x]=line[i-1],[b,X]=line[i];
  band(floor,a,b,0,half*2+.02,0);
  band(paint,a,b,0,.095,.009);
  if(a<start)continue;
  for(let side of [-1,1]){
   const u=half*side,v=(half+wall)*side,mid=(u+v)/2;
   const from=point(a,u,-.09),to=point(b,u,-.09);
   quad(concrete,from,to,[X+u,.57,b],[x+u,.57,a]);
   quad(concrete,[x+v,-.09,a],[x+v,.57,a],[X+v,.57,b],[X+v,-.09,b]);
   quad(skirt,point(a,u-side*.01),point(b,u-side*.01),point(b,u-side*.01,.22),point(a,u-side*.01,.22));
   strip(x+mid,a,X+mid,b,wall+.084,.084,.61,0xbab4a6);
   flatRail(x+mid,a,X+mid,b,wall+.05,1.19);
   for(const y of [.79,1.16])beam([x+mid,y,a],[X+mid,y,b],y===.79?.019:.032,0x435558);
   const n=Math.ceil((b-a)/1.55);
   for(let j=0;j<n;j++){
    const z=a+j*(b-a)/n,t=axis(z)+mid;
    cyl(t,.913,z,.034,.529,0x445754);
    cyl(t,.673,z,.074,.049,slate)
   }
   band(chevrons,a,b,side*(half-.26),.085,.011)
  }
 }
 for(let z=13.35;z<lintel-.19;z+=.32){
  for(let s of [-1,1]){
   const a=point(z,s*.27,.006),b=point(z+.156,s*3.03,.006);
   quad(skirt,a,b,point(z+.183,s*3.03,.006),point(z+.027,s*.27,.006))
  }
 }
 // 面向南时西侧下行，东侧上行。
 for(let s of [-1,1]){
  const u=-s*half/2,z=7.88;
  band(chevrons,z-s*1.52,z+s*.34,u,.19,.012);
  const tip=point(z+s*1.52,u,.012);
  chevrons.push(...point(z+s*.33,u-.51,.012),...tip,...point(z+s*.33,u+.51,.012));
  paintUV.get(chevrons).push(0,0,.5,1,1,0);
  const x=axis(start)+s*(half+wall/2);
  box(x,.32,start,wall+.04,.59,.19,0x344040);
  for(let j=0;j<3;j++)box(x,.14+.185*j,start-.101,wall+.041,.092,.022,laneYellow);
  for(const X of [x-.118,x+.118])cyl(X,.661,start,.018,.021,slate)
 }
 // 以车道中心为横坐标、当地路面为零高，车辙和墙根的污迹跟随弯道。
 function cement(verts,color){
  const mesh=faces(verts,color),uv=[];
  for(let i=0;i<verts.length;i+=3){
   const z=verts[i+2];
   uv.push(verts[i]-axis(z),verts[i+1]-level(z))
  }
  mesh.geometry.setAttribute('uv',new T.Float32BufferAttribute(uv,2));
  return mesh
 }
 const drive=cement(floor,0xaaa89f);
 drive.name='west-garage-drive';drive.castShadow=false;
 cement(concrete,0xc7c5b8);
 for(const [verts,uv] of paintUV){
  const stripe=faces(verts,verts===paint?laneYellow:laneWhite);
  stripe.geometry.setAttribute('uv',new T.Float32BufferAttribute(uv,2));
  stripe.castShadow=false
 }
 faces(skirt,0x676c68).castShadow=false;
 for(const z of [start-.45,end-2.04]){
  const x=axis(z),y=level(z);
  box(x,y-.014,z,half*2-.03,.048,.236,0x394546,0,false);
  for(let j=-42;j<=42;j++)box(x+j*.077,y+.012,z,.036,.009,.221,0x737b77,0,false);
  for(let s of [-1,1])box(x,y+.015,z+s*.112,half*2,.012,.024,0x848f8a,0,false)
 }
 // 路侧蓝牌从门洞和路口都可见，只以通用 P 标示用途。
 const px=axis(mouth)+half+.56,pz=8.68,angle=pi+.53;
 cyl(px,1.37,pz,.055,2.73,slate);
 cyl(px,.178,pz,.123,.34,0xa69f93);
 forbidRound(px,pz,.123,.35);forbidRound(px,pz,.055,2.74);
 const post=local(px,pz,angle);
 post(0,2.35,0,1.04,1.04,.081,0x5a676b);
 post(0,2.35,.048,1,1,.019,white);
 post(0,2.35,.061,.944,.944,.013,0x185992);
 const [sx,sz]=at(px,pz,angle,0,.074);
 plaque('P',sx,2.34,sz,1.18,.84,angle,'#ffffff','','Arial');
 flatRail(...at(px,pz,angle,-.52,0),...at(px,pz,angle,.52,0),.1,2.87,1.83);
}
