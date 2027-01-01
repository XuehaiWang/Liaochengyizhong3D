// 停车棚支架和立柱。
function buildEastShelterSupports({x,z,len,span,start,front,rear,steel,metal,light,
 postZ,backZ,bays,bay,high,height,inclined},notice){
 // 檐管在檩条下方。托板兜住管底，斜撑从管外接到挑梁下翼缘。
 function pipeBracket(X){
  box(X,2.348,postZ+.142,.121,.043,.364,metal);
  box(X,2.603,postZ+.146,.088,.034,.286,steel);
  box(X,2.477,postZ+.023,.082,.25,.032,steel);
  beam([X,2.36,postZ+.294],[X,high-.317,front-.086],.034,metal)
 }
 for(let i=0;i<=bays;i++){
  let xx=start+i*bay;
  inclined(xx,z,.09,.21,span,.204,steel);
  inclined(xx,z,.151,.031,span,.318,metal);
  for(let t of [postZ,backZ]){
   const h=height(t)-.19;
   box(xx,h*.5,t,.092,h,.092,steel);
   box(xx,.114,t,.19,.069,.19,metal);
   box(xx,h-.28,t,.174,.33,.174,metal);
   forbid(xx,t,.19,.19,false,.149);
   forbid(xx,t,.106,.106,false,h);ao(xx,t,1.48,1.5,.096);
   for(let s of [-1,1]){
    if(i===0&&s<0||i===bays&&s>0)continue;
    beam([xx,2.024,t],[xx+s*.78,height(t)-.532,t],.037,metal)
   }
   const side=t===postZ?-1:1;
   beam([xx,2.14,t],[xx,height(t+side*.85)-.32,t+side*.85],.044,steel)
  }
  pipeBracket(xx);
  if(i%2===0){
   beam([xx,high-.18,front-.37],[xx,high+.09,front+.39],.025,steel);
   box(xx,high+.09,front+.27,.133,.064,.55,light);
   box(xx,high+.052,front+.32,.103,.021,.388,white)
  }
  if(i===bays)continue;
  const middle=xx+bay*.5;
  inclined(middle,z,.061,.215,span,.194,steel);
  inclined(middle,z,.138,.031,span,.31,metal);
  pipeBracket(middle);
  box(middle,height(z)-.369,z,1.16,.079,.178,white);
  ao(xx+bay/2,z,7.9,span*1.4,.09);
  if(i%2===0)notice(xx+.47,front-.28,[3,1,3,2,1,0,3,1][i/2]);
 }
 // 支撑边上的窄边带，不预设停放的车型、数量及双排车道。
 for(let j=1;j<6;j++)pad(x,rear+span*j/6,len,.022,0x969f9d,.088);
 box(x,.18,rear+.34,len,.2,.42,0x899894);
 forbid(x,rear+.34,len,.42,false,.28);
}
