// 停车棚支架和立柱。
function buildEastShelterSupports({x,z,len,span,start,front,rear,steel,metal,light,
 postZ,backZ,bays,bay,high,height,inclined},notice){
 function brace(a,b,r,color){
  beam(a,b,r,color);shelterBeamSpace(a,b,2*r)
 }
 function rafter(X,w,h,offset,lip,lower){
  inclined(X,z,w,h,span,offset,steel);
  inclined(X,z,lip,.031,span,lower,metal);
  shelterBeamSpace([X,height(rear)-lower,rear],[X,height(front)-lower,front],lip,.031);
  shelterBeamSpace([X,height(rear)-offset,rear],[X,height(front)-offset,front],w,h)
 }
 // 檐管在檩条下方。托板兜住管底，斜撑从管外接到挑梁下翼缘。
 function pipeBracket(X){
  box(X,2.348,postZ+.142,.121,.043,.364,metal);
  box(X,2.603,postZ+.146,.088,.034,.286,steel);
  box(X,2.477,postZ+.023,.082,.25,.032,steel);
  forbid(X,postZ+.142,.121,.364,false,2.3695,2.3265);
  forbid(X,postZ+.146,.088,.286,false,2.62,2.586);
  brace([X,2.36,postZ+.294],[X,high-.317,front-.086],.034,metal)
 }
 for(let i=0;i<=bays;i++){
  let xx=start+i*bay;
  rafter(xx,.09,.21,.204,.151,.318);
  for(let t of [postZ,backZ]){
   const h=height(t)-.19;
   box(xx,h*.5,t,.092,h,.092,steel);
   box(xx,.114,t,.19,.069,.19,metal);
   box(xx,h-.28,t,.174,.33,.174,metal);
   forbid(xx,t,.19,.19,false,.149);
   forbid(xx,t,.174,.174,false,h-.115,h-.445);
   forbid(xx,t,.092,.092,false,h);ao(xx,t,1.48,1.5,.096);
   for(let s of [-1,1]){
    if(i===0&&s<0||i===bays&&s>0)continue;
    brace([xx,2.024,t],[xx+s*.78,height(t)-.532,t],.037,metal)
   }
   const side=t===postZ?-1:1;
   brace([xx,2.14,t],[xx,height(t+side*.85)-.32,t+side*.85],.044,steel)
  }
  pipeBracket(xx);
  if(i%2===0){
   brace([xx,high-.18,front-.37],[xx,high+.09,front+.39],.025,steel);
   box(xx,high+.09,front+.27,.133,.064,.55,light);
   forbid(xx,front+.27,.133,.55,false,high+.122,high+.0415);
   box(xx,high+.052,front+.32,.103,.021,.388,white)
  }
  if(i===bays)continue;
  const middle=xx+bay*.5;
  rafter(middle,.061,.215,.194,.138,.31);
  pipeBracket(middle);
  box(middle,height(z)-.369,z,1.16,.079,.178,white);
  forbid(middle,z,1.16,.178,false,height(z)-.3295,height(z)-.4085);
  ao(xx+bay/2,z,7.9,span*1.4,.09);
  if(i%2===0)notice(xx+.47,front-.28,[3,1,3,2,1,0,3,1][i/2]);
 }
 // 支撑边上的窄边带，不预设停放的车型、数量及双排车道。
 for(let j=1;j<6;j++)pad(x,rear+span*j/6,len,.022,0x969f9d,.088);
 box(x,.18,rear+.34,len,.2,.42,0x899894);
 forbid(x,rear+.34,len,.42,false,.28);
}
