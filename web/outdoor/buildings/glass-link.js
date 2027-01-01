// 只复原可见的连廊外壳。折段的窗格、层高与支撑位置暂用直段的做法。
function glassLink(){
 const outline=eastLinkOutline();
 const {west,east,endWest,endEast,north,turn,south,soffit,deck}=eastLink;
 // 按折廊外壳四段实际投影限高。内外两个凹角和梁下的路都保持畅通。
 function span(l,r,a,b){
  forbid((l+r)/2,(a+b)/2,r-l,b-a,false,deck,soffit)
 }
 span(west,east,north,south);
 span(east,endEast,north,turn);
 span(endWest,endEast,sitePlan.xFront[3],north);
 span(sitePlan.xWing[0],endEast,sitePlan.xWing[3],sitePlan.xFront[3]);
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
  strip(x,z,X,Z,.37,1.02,5.15,0xeae7dc);
  flatRail(x,z,X,Z,.37,5.66,soffit);
  strip(x,z,X,Z,.403,.055,5.638,0x647371,false);
  strip(x,z,X,Z,.414,.041,4.716,0xacb7a9,false);
  strip(x,z,X,Z,.55,.36,15.47,0xeae7dc);
  flatRail(x,z,X,Z,.55,deck,15.29);
  strip(x,z,X,Z,.582,.049,15.302,0x647371,false);
  if(!eastFace)for(const h of [8.34,11.75]){
   strip(x,z,X,Z,.241,.515,h,0xeae7dc,false);
   strip(x,z,X,Z,.349,.063,h+.258,0xacb7a9,false)
  }
  strip(x,z,X,Z,.22,.58,15.93,0xeeeadd);
  flatRail(x,z,X,Z,.22,16.266,15.64);
  strip(x,z,X,Z,.31,.092,16.22,lip)
 }
 // 横框与压顶在四个直角共用一根转角立框，填上两段水平构件之间的缺口。
 for(const [x,z] of [[west,north],[endWest,north],[endEast,turn],[east,turn]]){
  forbid(x,z,.312,.312,false,15.285,5.615);
  forbid(x,z,.375,.375,false,5.661,4.639);
  forbid(x,z,.553,.553,false,15.652,15.288);
  forbid(x,z,.224,.224,false,16.266,15.6385);
  box(x,10.45,z,.312,9.67,.312,plaster);
  box(x,5.15,z,.375,1.022,.375,white);
  box(x,15.47,z,.553,.364,.553,white);
  box(x,15.93,z,.224,.583,.224,0xeeeadd);
  box(x,16.22,z,.314,.095,.314,lip)
 }
 // 廊底纵横梁、灯槽与转角接缝按外部可见范围推定，梁下保留通路。
 for(const x of [14.95,18.2]){
  box(x,soffit-.156,(north+south)/2,.474,.328,south-north,0xeae7dc);
  forbid(x,(north+south)/2,.474,south-north,false,soffit,soffit-.3675);
  box(x,soffit-.341,(north+south)/2,.363,.053,south-north,0xacb7a9,0,false)
 }
 for(const z of [north+.89,turn-.89]){
  box((east+endEast)/2,soffit-.141,z,endEast-east+.494,.298,.442,0xeae7dc);
  forbid((east+endEast)/2,z,endEast-east+.494,.442,false,soffit,soffit-.29)
 }
 for(const [x,z,a] of [[16.5,41,0],[16.5,46.9,0],[16.5,52.8,0],[22.83,39.5,pi/2],[27.9,37.48,0]]){
  box(x,soffit-.051,z,.28,.111,1.37,0x647371,a,false);
  forbid(x,z,a?1.37:.28,a?.28:1.37,false,soffit,soffit-.138);
  box(x,soffit-.113,z,.213,.05,1.287,0xfff4df,a,false)
 }
 for(const z of [eastLink.north+1.01,eastLink.south-2.4]){
  box((west+east)/2,soffit-.158,z,east-west+.04,.394,.6,0xeae7dc);
  forbid((west+east)/2,z,east-west+.04,.6,false,soffit,soffit-.355);
  for(const x of [14.95,18.2]){
   box(x,2.5,z,.55,5,.55,white);
   box(x,.386,z,.657,.694,.657,0xaca897);
   xingzhiFinish.foot(x,z,.667,.667,.048,.731);
   box(x,.743,z,.678,.05,.678,0xacb7a9,0,false);
   box(x,4.317,z,.889,.301,.889,0xeae7dc);
   box(x,4.116,z,.673,.113,.673,0xacb7a9,0,false);
   ao(x,z,1.66,1.74,.064);
   forbid(x,z,.678,.678,false,.768);
   forbid(x,z,.55,.55,false,5);
   forbid(x,z,.889,.889,false,4.468,4.1665);
   forbid(x,z,.673,.673,false,4.1725,4.0595)
  }
 }
}
