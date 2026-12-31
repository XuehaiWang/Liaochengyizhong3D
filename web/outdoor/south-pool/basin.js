// 九龙池池体简模。
function buildJiulongBasin(mid,poolZ){
 box(mid,.19,poolZ,3.99,.33,17.74,0xa4a9a3);
 forbid(mid,poolZ,4.36,17.84);
 // B 03:58、04:15 可见长池和横向铺地分带。石块压顶分段留缝，尺度为估计值。
 function coping(x,z,dx,dz,n){
  box(x,.389,z,dx,.14,dz,mute);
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
  bed(mid,zz,2.13,4.23,true);
  forbid(mid,zz,2.58,4.68);
  forbid(mid,zz+s*1.91,2.4,2.46);
  disc(mid,.21,zz+s*1.86,1.29,.22,white);disc(mid,.34,zz+s*1.86,1.01,.1,grass)
 }
 // 保留旧池中 55 组水草原来占用的随机序列，保持山石轮廓。
 for(let i=0;i<55*3;i++)rnd();
 for(let [dx,dz,h,r] of [[.68,-3.9,1.36,.53],[-.27,-2.72,2.2,.89],[.4,-1.29,1.64,.72],[-.5,-.46,2.99,.88],[.15,1.12,2.02,1],[.67,2.47,1.78,.59],[-.42,3.1,1.14,.69],[-.84,4.15,.86,.39]]){
  crag(mid+dx,poolZ+dz,h,r,dz<0?0x85857d:0x737c77)
 }
}
