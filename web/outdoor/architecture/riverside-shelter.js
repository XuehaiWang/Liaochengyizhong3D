// 03:44、03:58 可辨浅色双坡顶和细柱。04:15 西北端收短，棚下物品与用途待核。
function riversideShelter(){
 const {x,half,north,south,ridge,drop,inset,frames,planters,hedgeX}=westShelter;
 const slope=drop/half,head=u=>westShelter.head(u),post=(u,i)=>westShelter.post(u,i);
 const edgeY=u=>ridge-slope*Math.abs(u);
 const frame=0xcdcfca,cap=0x879b9f;
 // 同一条斜边控制屋面、铺地和第一榀梁，不再把柱脚排到围墙外。
 slab(westOutline(.19),.057,.065,0xd2cec3);
 const skin=[];
 function quad(a,b,c,d){skin.push(...a,...b,...c,...a,...c,...d)}
 function member(a,b,w,h,c,cast=true){
  shelterBeamSpace(a,b,w,h);
  const p=v(...a),q=v(...b),mid=p.clone().lerp(q,.5);
  const right=q.sub(p).normalize();
  const tilt=new T.Quaternion().setFromUnitVectors(v(1,0,0),right.x<0?right.negate():right);
  batch('box',mid.x,mid.y,mid.z,p.distanceTo(mid)*2,h,w,c,0,cast,tilt)
 }
 for(const side of [-1,1]){
  const u=side*half,X=x+u,h=edgeY(u),n=head(u);
  // 西北角有斜切，按坡形收短每一带的北端，屋檐下留出净空。
  const bands=Math.ceil(half/.18);
  for(let j=0;j<bands;j++){
   const width=half/bands,offset=side*width*(j+.5),begin=head(offset);
   forbid(x+offset,(begin+south)/2,width,south-begin,false,edgeY(offset),edgeY(offset)-.087)
  }
  const A=[x,ridge,north],B=[X,h,n],C=[X,h,south],D=[x,ridge,south];
  const [a,b,c,d]=[A,B,C,D].map(([U,H,Z])=>[U,H-.087,Z]);
  if(side<0){quad(A,B,C,D);quad(a,d,c,b)}else{quad(A,D,C,B);quad(a,b,c,d)}
  quad(A,a,b,B);quad(B,b,c,C);quad(C,c,d,D);
  member(A,B,.132,.119,white);member(D,C,.132,.119,white);
  box(X,h-.068,(south+n)/2,.155,.203,south-n+.1,white);
  forbid(X,(south+n)/2,.155,south-n+.1,false,h+.0335,h-.1695);
  box(X+side*.067,h-.103,(south+n)/2,.04,.042,south-n+.086,cap,0,false);
  // 侧梁连续落在柱头上，屋面接缝在梁架之间。
  const U=side*inset,P=x+U,seat=edgeY(U)-.223,start=head(U);
  box(P,seat,(south+start)/2,.17,.177,south-start,frame);
  forbid(P,(south+start)/2,.17,south-start,false,seat+.0885,seat-.0885);
  for(let i=0;i<frames;i++){
   const z=post(U,i),Z=post(0,i),top=seat-.072;
   cyl(P,(.054+top)/2,z,.074,top-.054,plaster);
   cyl(P,.208,z,.143,.312,0xbab7af);cyl(P,.372,z,.136,.056,cap);
   cyl(P,top-.04,z,.126,.129,white);
   forbidRound(P,z,.143,.4);
   forbidRound(P,z,.074,top);
   forbidRound(P,z,.126,top+.025,top-.105);
   const point=(v,offset)=>[x+side*v,edgeY(v)+offset,z+(head(side*v)-head(U))*(i===0?1:0)];
   member(point(0,-.138),point(half,-.138),.116,.142,frame);
   member([P,seat-.61,z],point(inset-.66,-.175),.076,.076,plaster);
   if(i+1<frames){
    const next=post(U,i+1);
    member([x,ridge+.008,(Z+post(0,i+1))/2],[X,h+.008,(z+next)/2],.043,.029,0xc5ceca,false)
   }
  }
 }
 faces(skin,0xe6e9e7).name='west-shelter';
 box(x,ridge+.02,(north+south)/2,.19,.095,south-north+.15,0xb5c2c4);
 box(x,ridge-.178,(north+south)/2,.138,.182,south-north,frame);
 forbid(x,(north+south)/2,.138,south-north,false,ridge-.087,ridge-.269);
 forbid(x,(north+south)/2,.19,south-north+.15,false,ridge+.0675,ridge-.0275);
 for(let i=0;i<frames;i++){
  const z=post(0,i),y=edgeY(inset)-.245;
  member([x-inset,y,post(-inset,i)],[x,y,z],.112,.11,frame);
  member([x,y,z],[x+inset,y,post(inset,i)],.112,.11,frame);
  box(x,(y+ridge-.18)/2,z,.083,ridge-.18-y,.086,frame);
  forbid(x,z,.083,.086,false,ridge-.18,y)
 }
 // 棚东绿带给沿楼小径和两处横向通行留出空隙。局部取样不改变其他树的位置。
 for(const z of westShelter.crossings)pad((x+hedgeX)/2+.84,z,hedgeX-x+1.74,1.43,0xe3ddce,.074);
 const random=motifSeed(14764);
 for(const [a,b] of planters){
  const len=b-a,z=(a+b)/2;
  box(hedgeX,.096,z,1.39,.19,len,trim);
  pad(hedgeX,z,1.17,len-.24,grass,.206);
  forbid(hedgeX,z,1.39,len,false,.206);
  row(hedgeX,a+.61,hedgeX,b-.61,Math.ceil(len/.83),(p,q,j)=>{
   batch('leaf'+j%4,p,.49,q,.414,.26+.13*random(),.54,j%2?0x7c945a:0x91a578,random()*.18)
  })
 }
}
