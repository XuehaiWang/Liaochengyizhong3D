// 车棚周边公用设施。
function eastShelterUtilities({steel,metal,light,dark,height},{wallZ,corner,faceZ,outX}){
 // 画面中段横跨道路的管线。管道和下垂线缆都高于步行视点。
 const lineX=81.61,postT=53.15;
 for(let i of [-1,1]){
  let a=postT+i*.192;
  box(lineX,2.19,a,.059,4.35,.06,steel);
  for(let j=0;j<5;j++)beam([lineX,.22+.79*j,a],[lineX,1.01+.79*j,postT-i*.192],.018,dark)
 }
 // 两脚落在同一块底板上。基础不越过临街铺砖的边界。
 box(lineX,.133,postT,.51,.175,.64,trim);
 box(lineX,.231,postT,.423,.027,.578,steel);
 for(const s of [-1,1])for(const t of [-1,1])
  cyl(lineX+s*.158,.265,postT+t*.231,.022,.053,metal);
 forbid(lineX,postT,.51,.64,false,.2445);
 forbid(lineX,postT,.059,.444,false,4.365);
 const poles=[89.42,104.39,122.45,138.94],poleZ=44.18;
 for(let X of poles){
  const t=poleZ;
  cyl(X,4.33,t,.147,8.64,0xafa796);
  cyl(X,height(t)+.03,t,.197,.089,steel);
  for(let y of [4.02,4.64,6.71,7.67]){
   cyl(X,y,t,.184,.069,steel);box(X,y+.05,t,.09,.088,1.08,metal)
  }
  beam([X,5.8,t],[X,6.12,t+1.44],.064,steel);
  box(X,6.12,t+1.46,.31,.13,.667,light);forbidRound(X,t,.147,8.65)
 }
 const pipeX=93.2,pipeZ=postT+.19;
 beam([lineX,4.53,pipeZ],[pipeX,4.53,pipeZ],.122,dark);
 beam([pipeX,4.53,pipeZ],[pipeX,4.53,poleZ],.122,dark);
 beam([pipeX,4.53,poleZ],[poles[0],4.53,poleZ],.122,dark);
 beam([pipeX,4.53,pipeZ],[corner,4.53,pipeZ],.12,dark);
 box(lineX,4.381,postT,.41,.104,.69,steel);
 box(lineX,4.125,postT,.079,.44,.082,steel);
 for(let h of [4.02,4.29])box(lineX,h,postT,.073,.044,.433,steel);
 for(let X of [lineX+.21,pipeX-.26,pipeX+.26,corner-.19]){
  beam([X-.052,4.53,pipeZ],[X+.052,4.53,pipeZ],.143,steel)
 }
 box(outX+.08,4.217,faceZ+.18,.233,.621,.375,steel);
 function cable(a,b,drop,r){
  let p=a;
  for(let j=1;j<=14;j++){
   const u=j/14,q=a.map((v,k)=>mix(v,b[k],u)-(k===1?4*drop*u*(1-u):0));
   beam(p,q,r,dark);p=q
  }
 }
 for(let j=0;j<4;j++){
  const h=4.31-j*.099;
  cable([lineX,h,postT],[poles[0],4.04,poleZ],.24+j*.109,.015+j*.002);
  let a=[lineX,h,postT];
  for(let [X,t] of [[98.1,52.93],[101.93,52.93],[104.14,56.1],[117.7,56.1],[131,56.1],[142.61,56.1]]){
   let b=[X,h+.19*Math.cos(X+j),t];
   if(j===0){
    box(X,4.131,t,.111,.762,.119,steel);
    // 转角前后墙面错开，逐一把原有悬空线架接回所属墙面。
    const cornerMount=t<faceZ;
    for(let y of [3.89,4.38])strip(X,t,cornerMount?Math.min(X,outX-.072):X,
      cornerMount?faceZ+.04:wallZ-.113,.058,.046,y,steel,false)
   }
   cable(a,b,rnd(.12,.53),.017+j*.002);a=b
  }
 }
 for(let h of [4.02,6.74,7.68]){
  let a=[poles[0],h,poleZ];
  for(let X of poles.slice(1)){
   const b=[X,h,poleZ];cable(a,b,.42,.021);a=b
  }
 }
}
