// 停车棚屋面。
function buildEastShelterRoof({x,z,len,span,start,end,front,rear,steel,metal,dark,
 postZ,backZ,bays,bay,high,height,inclined}){
 // 一面缓坡板，前后两条边梁，外挑短檐。整个临街面敞开。
 inclined(x,z,len+.14,.077,span,.035,0x819599);
 for(let j=0;j<=bays*4;j++)inclined(start+j*bay/4,z,.042,.044,span+.09,-.018,0xb3bfbd);
 for(let t of [front-.06,front-.58,z+2,z,z-2,backZ,rear+.03]){
  box(x,height(t)-.119,t,len+.12,.13,.094,steel)
 }
 box(x,high-.06,front,len+.25,.121,.088,metal);
 box(x,high-.129,front-.056,len+.22,.031,.14,dark);
 for(let t of [postZ,backZ]){
  box(x,height(t)-.435,t,len,.21,.135,steel);
  for(let h of [.327,.549])box(x,height(t)-h,t,len,.03,.217,metal)
 }
 // 深色檐下横管与托架，背面只示意低墙，保留开敞的棚下空间。
 beam([start,2.48,postZ+.154],[end,2.48,postZ+.154],.114,dark);
 box(x,1.34,rear+.056,len,2.54,.12,0x919c9c);
 forbid(x,rear+.056,len,.12);
}
