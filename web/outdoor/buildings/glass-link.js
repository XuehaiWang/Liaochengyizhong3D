// 只复原可见的连廊外壳。折段的窗格、层高与支撑位置暂用直段的做法。
function glassLink(){
 const outline=eastLinkOutline();
 slab(outline,15.42,10.45,0x98afb0,0,true);
 slab(outline,eastLink.soffit+1.02,1.02,white,0,true);
 slab(outline,eastLink.deck,.36,white,0,true);
 for(let i=1;i<outline.length;i++){
  const [x,z]=outline[i-1],[X,Z]=outline[i];
  // 两处端面嵌入楼体。东侧长窗由 parking.js 按视频取景补出。
  if(Math.max(z,Z)<=sitePlan.xFront[3])continue;
  const eastFace=x===eastLink.east&&x===X;
  const count=Math.max(1,Math.round(Math.hypot(X-x,Z-z)/1.35));
  if(!eastFace){
   row(x,z,X,Z,count+1,(a,b,j)=>{
    if((j>0&&j<count)||b===sitePlan.xWing[3]||b===sitePlan.xFront[3]||b===eastLink.south)
     box(a,10.36,b,.177,10.55,.177,plaster)
   });
   for(const h of [5.75,7.98,8.68,11.4,12.1,14.83])strip(x,z,X,Z,.29,.138,h,plaster)
  }
  strip(x,z,X,Z,.37,1.02,5.15,white);
  strip(x,z,X,Z,.55,.36,15.47,white);
  strip(x,z,X,Z,.22,.58,15.93,0xeeeadd);
  strip(x,z,X,Z,.31,.092,16.22,lip)
 }
 // 横框与压顶在四个直角共用一根转角立框，填上两段水平构件之间的缺口。
 const {west,east,endWest,endEast,north,turn}=eastLink;
 for(const [x,z] of [[west,north],[endWest,north],[endEast,turn],[east,turn]]){
  box(x,10.45,z,.312,9.67,.312,plaster);
  box(x,5.15,z,.375,1.022,.375,white);
  box(x,15.47,z,.553,.364,.553,white);
  box(x,15.93,z,.224,.583,.224,0xeeeadd);
  box(x,16.22,z,.314,.095,.314,lip)
 }
 for(const z of [eastLink.north+1.01,eastLink.south-2.4]){
  for(const x of [14.95,18.2]){
   box(x,2.5,z,.55,5,.55,white);forbid(x,z,.56,.56)
  }
 }
}
