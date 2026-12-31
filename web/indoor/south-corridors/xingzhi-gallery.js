// 行知楼廊道。
function xingzhiGallery({bay,south,frame},left,west,eastEnd,levels,floor,rooms,height){
 // glassLink 的外壳自梁底至屋面占去首跨西段。只处理外轮廓，不推定室内连通层。
 const {endEast:edge,soffit,deck}=eastLink;
 const run=bay*.5,z=south+1.79,colWidth=j=>j%2?.73:1.01;
 const sillTop=floor+.176,sideStart=sitePlan.xFront[3];
 // 二层板仍在梁下。矮墙只做到梁底，西端收至相邻的平顶楼。
 const lowY=(soffit+sillTop)/2,lowH=soffit-sillTop;
 box((left+edge)/2,lowY,z,edge-left,lowH,.207,white);
 box(west+.11,lowY,(sideStart+z)/2,.225,lowH,z-sideStart+.008,white);
 // 玻璃与首跨的交缝处共用一条竖框，承接被截短的横梁和栏杆。
 const railTop=floor*(levels-1)+1.35;
 box(edge+.08,(railTop+sillTop)/2,z,.22,railTop-sillTop,.43,plaster);
 for(let j=0;j<=rooms*2;j++){
  const x=left+run*j,w=colWidth(j);
  if(j===0){
   box(x,soffit*.5,z,w,soffit,.479,white);
   box(x,(height+deck)*.5,z,w,height-deck,.479,white)
  }else box(x,height*.5,z,w,height,.479,white);
  box(x,.483,z,w+.063,.774,.535,trim);
  forbid(x,z,w+.063,.535);
  if(j>0&&j%4===0){
   // 落水管避开外挑的楼板线脚，背后卡箍固定到廊柱。
   box(x,height*.5,z+.44,.102,height,.126,0xb4b3aa);
   box(x,height-.01,z+.33,.102,.124,.325,0xb4b3aa);
   for(let i=0;i<levels;i++)box(x,i*floor+1.029,z+.37,.142,.084,.29,slate,0,false)
  }
  for(let i=1;i<levels&&j<rooms*2;i++){
   const a=j?x+w*.5:edge,b=x+run-colWidth(j+1)*.5;
   const y=i*floor,mid=(a+b)*.5,opening=b-a+.008;
   box(mid,y+.609,z,opening,.91,.207,white);
   box(mid,y+1.074,z,opening,.076,.282,trim);
   box(mid,y+1.317,z,opening,.062,.071,frame);
   for(let k=-2;k<=2;k++)box(mid+k*opening/5,y+1.197,z,.04,.226,.047,slate,0,false)
  }
 }
 for(let i=1;i<=levels;i++){
  const y=i*floor;
  const start=y>soffit&&y<deck?edge:west;
  const mid=(start+eastEnd)/2,length=eastEnd-start;
  box(mid,y,south+1.025,length+.028,.352,2.146,plaster);
  box(mid,y-.142,z+.096,length+.083,.486,.456,white);
  box(mid,y+.103,z+.327,length+.105,.083,.089,trim,0,false);
  if(i===levels)continue;
  box(eastEnd-.128,y+.619,(south+z)/2,.225,.913,z-south+.008,white);
  box(eastEnd-.128,y+1.206,(south+z)/2,.114,.284,z-south+.008,frame)
 }
}
