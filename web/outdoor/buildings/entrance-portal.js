// 教学楼入口门厅。
function portal(x,z,dir,label,w=10,type=0){
 const b=local(x,z,dir),cap=type===1,west=label==='创培学院',tight=label==='圆梦楼'||label==='追梦楼';
 const dep=tight?1.84:cap?3.24:2.82,height=cap?4.63:4.1,stairs=cap?7:3;
 const floor=.07+stairs*.147,granite=cap?0xd2bb9c:0xbaa48d,metal=0xa3a19a,stonePost=cap?0x694f44:0xd8d0c2;
 const entryW=w*.79,across=Math.abs(Math.sin(dir))>.5;
 // 三处仅供看外观的门厅设玻璃门阻挡，筑梦楼入口仍由室内模型处理。
 if(cap)porchSteps.push({x,z,turned:west,run:5.5,width:w,cap});
 else{
  const run=dep-.26+stairs*.36;
  const frame=(offset,width,depth)=>forbid(...at(x,z,dir,0,offset),across?depth:width,across?width:depth);
  frame(.224,w*.929,.494);
  frame(.589,entryW+.698,.276);
  frame(.712,entryW*.75,.092);
  porchSteps.push({x,z,turned:across,run,width:w+.21+stairs*.32});
  b(0,.029,run/2,w+.21+stairs*.32,.075,run,granite)
 }
 for(let j=0;j<stairs;j++){
  let run=dep-.26+(stairs-j)*(tight?.276:.36),width=w+.21+(stairs-j)*.32;
  b(0,.14+j*.147,run/2,width,.152,run,granite);
  b(0,.193+j*.147,run,width+.026,.044,.093,0xe8ddca);
  for(let s of [-1,0,1])b(s*width/4,.219+j*.147,run-.155,.014,.009,.36,0x847367,false)
 }
 const head=height-.45,mid=(head+floor)*.5;
 if(!cap){
 b(0,mid,.224,w*.929,head-floor+.25,.494,stonePost);
 b(0,mid,.495,entryW,head-floor,.172,0x415257);
 for(let j=-4;j<4;j++){
  let u=entryW*(j+.5)/8;
  b(u,mid,.58,entryW/8-.073,head-floor-.08,.056,glass,false);
  b(u-entryW/16,mid,.633,.073,head-floor,.085,metal,false);
  b(u,floor+1.17,.637,entryW/8-.06,.052,.026,0xe2ab33,false);
  if([-3,-2,1,2].includes(j)){
   const handle=u+(.4*entryW/8)*(j%2?1:-1);
   b(handle,floor+1.15,.735,.034,.72,.046,0xe2d7b8);
   for(const h of [.86,1.44])b(handle,floor+h,.667,.036,.043,.145,metal,false)
  }
 }
 b(0,head-.52,.655,entryW,.093,.095,metal);
 for(let j of [-1,0,1]){
  const a=j*(entryW/2+.161);
  b(a,mid,.597,j?.375:.41,head-floor+.24,.227,stonePost);
  for(let k=0;k<4;k++)b(a,floor+.74*k,.716,.37,.014,.021,0x827267,false)
 }
 }
 for(let j of [-1,1]){
  const u=j*(w*.5-.43),reach=cap?.68:dep-.42;
  b(u,height*.49,reach,.54,height,.51,cap?stonePost:cladding);
  b(u,floor+.36,reach,.61,.76,.57,cap?stonePost:0xa49683);
  if(!cap)b(u,2.28,reach+.271,.234,2.12,.055,0xa3392d);
  const [xx,zz]=at(x,z,dir,u,reach);
  forbid(xx,zz,across?.57:.61,across?.61:.57,false,floor+.74);
  forbid(xx,zz,across?.51:.54,across?.54:.51,false,height)
 }
 b(0,head+.09,dep/2,w+.36,.23,dep+.12,0xe5d9c6);
 forbid(...at(x,z,dir,0,dep/2),across?dep+.12:w+.36,across?w+.36:dep+.12,false,height+.48,head-.025);
 for(let j=-2;j<=2;j++)b(w*.17*j,head-.05,dep*.71,.21,.05,.21,0xfff2c5,false);
 if(cap){
  b(0,height-.11,dep/2,w+.55,.64,dep+.4,faceTile);
  hip(...at(x,z,dir,0,dep/2),height+.19,across?dep+1:w+1.2,across?w+1.2:dep+1,.97,across?.54:w-2.97,across?w-2.97:.54,tile,.3);
  if(west){
   b(0,3.93,dep-.03,5.12,.97,.18,0x523632);
   const [u,l]=at(x,z,dir,0,dep+.07);
   plaque(label,u,3.871,l,4.16,.724,dir,'#c0322d','','"Kaiti SC","KaiTi",serif');
   for(const side of [-1,1]){
    const [px,pz]=at(x,z,dir,side*3.15,.51);
    b(side*3.15,2.39,.469,.908,.522,.061,0xede6d6);
    b(side*3.15,2.611,.512,.916,.131,.038,0x972e30);
    plaque(side===1?'高一教学楼':'创培学院',px,2.362,pz,.739,.155,dir,'#494343')
   }
  }else{
   const [u,l]=at(x,z,dir,0,dep*.545);
   for(let s of [-1,0,1])b(s*2.05,height+1.32,dep*.5,.082,.94,.086,0x536b62);
   plaque(label,u,height+2.01,l,6.19,1.47,dir,'#cf3927')
  }
 }else{
  b(0,height,dep*.5,w+.52,.96,dep+.29,0xe9e6d9);
  for(let j=-5;j<=5;j++)b(j*w/10,height,dep+.16,.012,.97,.019,0xb2b2ac,false);
  for(let s of [-1,1])b(0,height+s*.482,dep/2,w+.65,.066,dep+.51,0xcfcfca);
  const [u,l]=at(x,z,dir,0,dep+.19);
  plaque(label,u,height,l,Math.min(label.length*1.063,w*.83),.855,dir,'#b21e18')
 }
}
