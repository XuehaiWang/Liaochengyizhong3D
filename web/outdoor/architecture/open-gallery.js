// 简模的栏墙、柱和梁板随各自楼栋撤下，精模按实际外廊接管。
function galleryBlock(x,z,w,d,top,bottom){
 forbid(x,z,w,d,false,top,bottom);
 proxyPosts[showProxy].add(blocks.at(-1))
}

// 追梦、圆梦楼精模载入前的白砖栏墙和圆管护栏。短跨保留三根立柱。
function galleryRail(x,z,span,base,alongX=true){
 const steel=0xb6bfc3,half=span/2;
 const at=u=>alongX?[x+u,z]:[x,z+u];
 const [a,b]=at(-half),[c,d]=at(half);
 box(x,base+.5,z,alongX?span:.25,1,alongX?.25:span,0xf6f5f4);
 galleryBlock(x,z,alongX?span:.25,alongX?.25:span,base+1,base);
 // 圆管与砖墙之间的净空不足以容纳人物，栏顶到上一层梁底保持开放。
 galleryBlock(x,z,alongX?span:.064,alongX?.064:span,base+1.352,base+1);
 beam([a,base+1.32,b],[c,base+1.32,d],.032,steel);
 row(...at(.16-half),...at(half-.16),span<4?3:5,(u,t)=>{
  cyl(u,base+1.16,t,.024,.32,steel);
  cyl(u,base+1.01,t,.056,.02,slate)
 })
}

function openGallery(x,z,len,bays){
 const step=len/bays,span=step-.74;
 for(let i=0;i<=bays;i++){
  const X=x-len/2+i*step;
  box(X,7.67,z+1.5,.74,15.14,.83,white);
  box(X,.49,z+1.5,.81,.91,.91,trim);
  galleryBlock(X,z+1.5,.74,.83,15.24,.1);
  galleryBlock(X,z+1.5,.81,.91,.945,.035);
  for(let k=1;k<4;k++)box(X,3.82*k+.72,z+1.94,.52,1.26,.082,0xb89c93);
  if(i===bays)continue;
  for(let k=0;k<4;k++)galleryRail(X+step/2,z+1.5,span,3.82*k+.138)
 }
 for(let k=1;k<=4;k++){
  box(x,3.82*k,z+.88,len+.7,.34,2,white);
  galleryBlock(x,z+.88,len+.7,2,3.82*k+.17,3.82*k-.17)
 }
 galleryBlock(x,z+1.86,len+.68,.22,15.79,15.05);
 box(x,15.42,z+1.86,len+.68,.74,.22,greenTrim)
}

// 天井北面和两端。东端从二层起，底层保留大道通往天井的穿堂。
function courtGalleries(){
 const west=sitePlan.yuanW[1],east=sitePlan.yuanE[0],north=sitePlan.yuanN[3],south=sitePlan.yuanS[2];
 function run(start,end,edge,bays,alongX,first){
  const at=u=>alongX?[u,edge]:[edge,u],step=(end-start)/bays;
  const low=3.82*first,high=3.82*4;
  for(let j=0;j<=bays;j++){
   const [x,z]=at(start+j*step);
   box(x,(low+high)/2,z,.46,high-low,.46,white);
   galleryBlock(x,z,.46,.46,high,low);
   if(j===bays)continue;
   const mid=at(start+(j+.5)*step);
   for(let k=first;k<4;k++)galleryRail(...mid,step-.46,3.82*k+.138,alongX)
  }
 }
 run(west,east,north+.2,5,true,0);
 run(north,south,west+.2,2,false,0);
 run(north,south,east-.2,2,false,1)
}
