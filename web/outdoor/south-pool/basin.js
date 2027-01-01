// 九龙池池体简模。
function buildJiulongBasin(mid,poolZ){
 box(mid,.19,poolZ,3.99,.33,17.74,0xa4a9a3);
 // 水面保留不可入水边界，四条压顶另作可落脚的石沿。
 forbid(mid,poolZ,3.296,17.04);
 // B 03:58、04:15 可见长池和横向铺地分带。石块压顶分段留缝，尺度为估计值。
 function coping(x,z,dx,dz,n){
  box(x,.389,z,dx,.14,dz,mute);
  forbid(x,z,dx,dz,false,.515);
  const w=dx>dz?dx/n:dx,d=dx>dz?dz:dz/n;
  for(let i=0;i<n;i++){
   const t=i-(n-1)/2;
   box(x+(dx>dz?t*w:0),.476,z+(dx>dz?0:t*d),w-.012,.076,d-.012,plaster)
  }
 }
 for(let s of [-1,1]){
  coping(mid+s*1.83,poolZ,.366,17.04,16);
  coping(mid,poolZ+8.705*s,4.03,.37,4);
  for(let offset of [8.93,12.02])pad(mid,poolZ+offset*s,9.81,.162,slate,.079);
  let zz=poolZ+s*14.36;
  bed(mid,zz,2.13,4.23);
  // 与近景长方石池、圆形端部对应，不在中间虚设一整块绿篱。
  for(let side of [-1,1]){
   box(mid+1.185*side,.193,zz,.21,.26,4.68,0xbcb5a8);
   box(mid,.193,zz+2.23*side,2.15,.26,.22,0xc3bbae);
   batch('leaf0',mid,.59,zz+1.46*side,1.1,.73,1.04,0x537141)
  }
  // 保持简模假山的局部随机序列。
  for(let i=0;i<8;i++)rnd();
  // 长方花坛、圆池边沿、松干分别处理。
  forbid(mid,zz,2.58,4.68,false,.323);
  forbidRound(mid,zz+s*1.86,1.29,.324);
  forbidRound(mid,zz+s*1.86,1.01,.39);
  forbidRound(mid,zz,.1,2.9);
  cyl(mid,1.5,zz,.089,2.8,0x504233);
  for(let i=0;i<4;i++)batch('leaf'+i,mid+.25*Math.cos(2.4*i),1.04+i*.597,zz+.25*Math.sin(2.4*i),
   1.09-.14*i,.48,.95-.1*i,0x466634,i)
  disc(mid,.21,zz+s*1.86,1.29,.22,white);disc(mid,.34,zz+s*1.86,1.01,.1,grass)
 }
 // 保留旧池中 55 组水草原来占用的随机序列，保持山石轮廓。
 for(let i=0;i<55*3;i++)rnd();
 for(let [dx,dz,h,r] of [[.68,-3.9,1.36,.53],[-.27,-2.72,2.2,.89],[.4,-1.29,1.64,.72],[-.5,-.46,2.99,.88],[.15,1.12,2.02,1],[.67,2.47,1.78,.59],[-.42,3.1,1.14,.69],[-.84,4.15,.86,.39]]){
  crag(mid+dx,poolZ+dz,h,r,dz<0?0x85857d:0x737c77)
 }
}
