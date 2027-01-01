// 行知楼长翼。03:44 可见浅蓝色金属屋面与绿檐，04:15 可见深色脊盖。
// 西南角留出小块平顶，折廊仍接下方的楼体。压边、管帽及排水构造按外观推定。
function xingzhiCanopy(){
 const {west,east,north,south,mid,base,ridge,cutX,cutZ,level}=xingzhiRoof();
 const width=east-west,x=(west+east)/2,axis=v(1,0,0),ends=[];
 const flashing=0x7095a7,pale=0xb2cad0;
 function panel(l,r,a,b){
  const high=level(a),low=level(b);
  const length=Math.hypot(b-a,low-high);
  const tilt=new T.Quaternion().setFromAxisAngle(axis,Math.atan((high-low)/(b-a)));
  const strip=(u,w,h,offset,c,cast,start=a)=>{
   const portion=(b-start)/(b-a);
   batch('box',u,(level(start)+low)/2+offset,(start+b)/2,w,h,length*portion,c,0,cast,tilt)
  };
  strip((l+r)/2,r-l,.124,-.071,0x6799b2,true);
  // 在各自的板宽内按坡高分段，西南角短坡外的平顶仍能落脚。
  const slices=Math.ceil((high-low)/.055);
  for(let k=0;k<slices;k++){
   const p=mix(a,b,k/slices),q=mix(a,b,(k+1)/slices);
   forbid((l+r)/2,(p+q)/2,r-l,Math.abs(q-p),false,level(p)+.015,base+.17)
  }
  const [far,near]=[Math.min(a,b),Math.max(a,b)];
  xingzhiFinish.quad([l,level(near),near],[r,level(near),near],[r,level(far),far],[l,level(far),far],0x739fb7);
  // 立边咬合，板间压筋随坡铺设，板端以暗色密封垫和固定座落在檐沟上。
  for(let i=Math.ceil((l+.18)/1.08);i*1.08<r-.17;i++){
   const u=i*1.08,edge=b-Math.sign(b-a)*.144;
   batch('box',u,level(edge)+.032,edge,.108,.027,.144,0x829597,0,false,tilt);
   disc(u,level(edge)+.055,edge,.024,.025,0x48595e)
  }
  // 每条板缝沿真实坡度落下。与材质中的 1.08 米横向分缝同相位。
  for(let i=Math.ceil((l+.12)/1.08);i*1.08<r-.12;i++)
   strip(i*1.08,.033,.042,.015,0x97b9c9,false);
  for(const end of [l,r]){
   // 两段南坡相接的部分共面，只在缺口处折回封边，免得重叠闪烁。
   if(end===cutX&&end===r)continue;
   const start=end===cutX?cutZ:a,bottom=base+(end===cutX?.17:.65);
   const A=[end,bottom,start],B=[end,bottom,b],C=[end,low-.048,b],D=[end,level(start)-.048,start];
   if((b>start)===(end===l))ends.push(...A,...B,...C,...A,...C,...D);
   else ends.push(...A,...C,...B,...A,...D,...C);
   strip(end,.159,.189,-.054,flashing,true,start);
   strip(end,.201,.042,.05,pale,false,start)
  }
  // 檐口的折边落入槽内。西端短坡止于凹角，下面的挡板一直封到平顶。
  const sign=Math.sign(b-a),edge=b+sign*.055;
  const bottom=base+.17;
  box((l+r)/2,(bottom+low)/2,b,r-l,low-bottom,.112,flashing);
  box((l+r)/2,low-.04,edge,r-l+.105,.088,.067,pale);
  const gutter=b===cutZ?base+.29:base+.638;
  forbid((l+r)/2,b+sign*.128,r-l,.243,false,gutter+.138,gutter-.042);
  box((l+r)/2,gutter,b+sign*.128,r-l,.084,.243,0x485f68);
  box((l+r)/2,gutter+.061,b+sign*.222,r-l,.154,.042,slate);
  for(let u=l+.31;u<r-.14;u+=1.62){
   box(u,gutter-.068,b+sign*.135,.061,.064,.325,0x65757a,0,false);
   box(u,gutter+.015,b+sign*.256,.061,.221,.037,0x65757a,0,false)
  }
  for(const u of [l+.047,r-.047])box(u,gutter+.046,b+sign*.128,.062,.171,.226,0x48595e)
 }
 panel(west,east,mid,north);
 panel(cutX,east,mid,south);
 panel(west,cutX,mid,cutZ);
 faces(ends,white).name='gable-xWing';
 for(const end of [west,east]){
  const sign=end===west?-1:1;
  box(end+sign*.104,base+.763,mid,.201,.091,south-north+.799,0xd3d2c6);
  box(end+sign*.192,base+.694,mid,.035,.051,south-north+.788,0xacae9e,0,false)
 }
 // 凹角两侧贴住平顶做压边，沿西墙收住，不盖住下面的连廊。
 box(cutX-.071,base+.308,(cutZ+south)/2,.152,.164,south-cutZ+.381,slate);
 box(cutX-.143,base+.252,(cutZ+south)/2,.17,.048,south-cutZ+.38,0x878b84,0,false);
 // 深色脊盖扣住两坡的上沿，靠近西端的两处深色小凸起用途待核。
 for(const sign of [-1,1]){
  const tilt=new T.Quaternion().setFromAxisAngle(axis,sign*.18);
  batch('box',x,ridge+.072,mid+sign*.179,width+.21,.071,.372,0x97695e,0,true,tilt);
  box(x,ridge+.006,mid+sign*.354,width+.21,.103,.035,0x78504a,0,false);
  for(let i=1;i<17;i++)
   batch('box',west+width*i/17,ridge+.112,mid+sign*.179,.059,.027,.375,0xae8371,0,false,tilt)
 }
 box(x,ridge+.126,mid,width+.21,.052,.068,0x9e6b5c,0,false);
 forbid(x,mid,width+.21,.743,false,ridge+.152,ridge-.062);
 for(const u of [west+width*.253,west+width*.414]){
  forbid(u,mid,.579,.69,false,ridge+.225,ridge+.017);
  forbidRound(u,mid,.161,ridge+.81,ridge+.185);
  forbidRound(u,mid,.285,ridge+.8505,ridge+.7675);
  box(u,ridge+.121,mid,.579,.208,.69,slate);
  cyl(u,ridge+.41,mid,.161,.45,0x55666b);
  cyl(u,ridge+.59,mid,.218,.066,pale);
  cyl(u,ridge+.696,mid,.128,.166,slate);
  cyl(u,ridge+.809,mid,.285,.083,0x485b60)
 }
 // 顶层南廊也有一条窄平顶，绿檐向东西两端折回，盖到顶板边缘。
 const front=sitePlan.xWing[3],lipZ=front+2.021,h=base+.384;
 const band=(u,z,w,d)=>{
  forbid(u,z,w+.088,d+.088,false,h+.2865,h-.219);
  box(u,h,z,w,.438,d,greenTrim);
  box(u,h+.251,z,w+.088,.071,d+.088,white)
 };
 band(x,lipZ,width+.086,.192);
 for(const u of [west+.058,east-.058])band(u,(front+lipZ-.094)/2,.186,lipZ-front-.094);
 box(x,base+.194,front+1.027,width-.32,.046,1.796,0x828486,0,false);
 forbid(x,front+1.027,width-.32,1.796,false,base+.217,base+.171);
 for(const u of [west+.48+4*(width-.96)/10,west+.48+8*(width-.96)/10]){
  box(u,base+.685,south+.168,.33,.19,.308,0x647371);
  // 贴着女儿墙翻过屋面，与南廊柱前的立管相接。
  beam([u,base+.908,south+.14],[u,base+.908,front+.28],.071,0x829597);
  beam([u,base+.907,front+.28],[u,base+.694,lipZ+.21],.071,0x829597);
  cyl(u,base+.355,lipZ+.21,.071,.72,0x829597);
  box(u,base+.698,lipZ+.21,.211,.157,.215,0x65757a)
 }
}
