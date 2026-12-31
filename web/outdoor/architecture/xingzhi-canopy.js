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
  strip((l+r)/2,r-l,.124,-.062,0x6799b2,true);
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
  box((l+r)/2,gutter,b+sign*.128,r-l,.084,.243,0x485f68);
  box((l+r)/2,gutter+.061,b+sign*.222,r-l,.154,.042,slate)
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
 for(const u of [west+width*.253,west+width*.414]){
  box(u,ridge+.121,mid,.579,.208,.69,slate);
  cyl(u,ridge+.41,mid,.161,.45,0x55666b);
  cyl(u,ridge+.59,mid,.218,.066,pale);
  cyl(u,ridge+.696,mid,.128,.166,slate);
  cyl(u,ridge+.809,mid,.285,.083,0x485b60)
 }
 // 顶层南廊也有一条窄平顶，绿檐向东西两端折回，盖到顶板边缘。
 const front=sitePlan.xWing[3],lipZ=front+2.021,h=base+.384;
 const band=(u,z,w,d)=>{
  box(u,h,z,w,.438,d,greenTrim);
  box(u,h+.251,z,w+.088,.071,d+.088,white)
 };
 band(x,lipZ,width+.086,.192);
 for(const u of [west+.058,east-.058])band(u,(front+lipZ-.094)/2,.186,lipZ-front-.094);
 box(x,base+.194,front+1.027,width-.32,.046,1.796,0x828486,0,false)
}
