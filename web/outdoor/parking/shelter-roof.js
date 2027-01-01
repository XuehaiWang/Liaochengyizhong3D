// 停车棚屋面。
function buildEastShelterRoof({x,z,len,span,start,end,front,rear,steel,metal,dark,
 postZ,backZ,bays,bay,high,height,inclined}){
 // 一面缓坡板，前后两条边梁，外挑短檐。整个临街面敞开。
 inclined(x,z,len+.14,.077,span,.035,0x829597);
 // 沿进深分段取坡顶净高，外侧开间保持敞开，跳起才会碰到檩条。
 const bands=Math.ceil(span/.32);
 for(let j=0;j<bands;j++){
  const d=span/bands,t=rear+(j+.5)*d;
  forbid(x,t,len+.14,d,false,height(t+d/2)+.004,height(t-d/2)-.074)
 }
 for(let j=0;j<=bays*4;j++)inclined(start+j*bay/4,z,.042,.044,span+.09,-.018,0xb3bfbd);
 for(let t of [front-.06,front-.58,z+2,z,z-2,backZ,rear+.03]){
  box(x,height(t)-.119,t,len+.12,.13,.094,steel);
  forbid(x,t,len+.12,.094,false,height(t)-.054,height(t)-.184)
 }
 box(x,high-.06,front,len+.25,.121,.088,metal);
 box(x,high-.129,front-.056,len+.22,.031,.14,dark);
 forbid(x,front,len+.25,.088,false,high+.0005,high-.1205);
 forbid(x,front-.056,len+.22,.14,false,high-.1135,high-.1445);
 // 精模 EaveSteel 的前包边、后檐接水槽与每四跨一根的排水管。
 forbid(x,front+.05,len+.27,.035,false,3.2005,3.0535);
 forbid(x,front+.067,len+.3,.056,false,3.207,3.181);
 forbid(x,rear-.062,len,.221,false,2.6465,2.6055);
 forbid(x,rear-.173,len,.024,false,2.768,2.612);
 for(let i=0;i<=bays;i+=4)forbidRound(start+i*bay,rear-.088,.058,2.62,.127);
 for(let t of [postZ,backZ]){
  box(x,height(t)-.435,t,len,.21,.135,steel);
  forbid(x,t,len,.135,false,height(t)-.33,height(t)-.54);
  for(const h of [.327,.549]){
   box(x,height(t)-h,t,len,.03,.217,metal);
   forbid(x,t,len,.217,false,height(t)-h+.015,height(t)-h-.015)
  }
 }
 // 深色檐下横管与托架，背面只示意低墙，保留开敞的棚下空间。
 beam([start,2.48,postZ+.154],[end,2.48,postZ+.154],.114,dark);
 forbid(x,postZ+.154,len,.228,false,2.594,2.366);
 box(x,1.34,rear+.056,len,2.54,.12,0x918980);
 forbid(x,rear+.056,len,.12,false,2.61);
 // 墙脚深色防潮带、板缝与檐下雨水印，保留柱间净距。
 box(x,.37,rear+.122,len,.18,.014,0x767972,0,false);
 for(let i=0;i<=bays;i++){
  const u=start+i*bay;
  box(u,1.54,rear+.12,.019,2.139,.011,0x646961,0,false);
  const drip=.27+.093*(i%4);
  box(u+.028,2.61-drip/2,rear+.12,.037,drip,.01,0x7b7c72,0,false)
 }
}
