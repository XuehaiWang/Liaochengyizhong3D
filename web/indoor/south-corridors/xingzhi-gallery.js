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
 forbid((left+edge)/2,z,edge-left,.207,false,soffit,sillTop);
 forbid(west+.11,(sideStart+z)/2,.225,z-sideStart+.008,false,soffit,sillTop);
 // 玻璃与首跨的交缝处共用一条竖框，承接被截短的横梁和栏杆。
 const railTop=floor*(levels-1)+1.35;
 box(edge+.08,(railTop+sillTop)/2,z,.22,railTop-sillTop,.43,plaster);
 forbid(edge+.08,z,.22,.43,false,railTop,sillTop);
 for(let j=0;j<=rooms*2;j++){
  const x=left+run*j,w=colWidth(j);
  if(j===0){
   box(x,soffit*.5,z,w,soffit,.479,white);
   box(x,(height+deck)*.5,z,w,height-deck,.479,white)
  }else box(x,height*.5,z,w,height,.479,white);
  box(x,.483,z,w+.063,.774,.535,0xaca897);
  xingzhiFinish.foot(x,z,w+.073,.545,.14,.864);
  box(x,.88,z,w+.076,.044,.555,0xaca897,0,false);
  box(x,.913,z,w+.03,.019,.511,0x647371,0,false);
  box(x,3.321,z,w+.235,.221,.592,0xeae7dc);
  box(x,3.193,z,w+.087,.041,.512,0xacb7a9,0,false);
  ao(x,z,1.92,1.41,.143);
  forbid(x,z,w+.076,.555,false,.923);
  forbid(x,z,w,.479,false,height);
  forbid(x,z,w+.235,.592,false,3.432,3.21);
  forbid(x,z,w+.087,.512,false,3.214,3.1725);
  if(j>0&&j%4===0){
   // 落水管避开外挑的楼板线脚，背后卡箍固定到廊柱。
   const face=z+.44;
   cyl(x,(height+.25)/2,face,.066,height-.25,0xb0b7b7);
   forbidRound(x,face,.082,height);
   for(let i=0;i<levels;i++){
    const lo=i*floor;
    for(const h of [lo+.813,lo+2.958]){
     box(x,h,z+.335,.179,.052,.162,0x65757a,0,false);
     cyl(x,h,face,.081,.049,0x647478);
     for(const s of [-1,1])beam([x+s*.071,h,face],[x+s*.071,h,face+.053],.012,0x48595e)
    }
    cyl(x,lo+.359,face,.078,.109,0x829597);
    disc(x,lo+.309,face,.082,.018,0x48595e)
   }
   beam([x,.274,face],[x,.159,face+.147],.067,0x829597);
   beam([x,.164,face+.141],[x,.105,face+.164],.079,0x48595e);
   pad(x,face+.248,.416,.392,0x647371,.074);
   pad(x,face+.248,.356,.348,0x373e39,.082);
   for(let k=-2;k<=2;k++)pad(x+.063*k,face+.248,.024,.347,0x65757a,.09);
   ao(x,face+.237,1.21,1.7,.071)
  }
  for(let i=1;i<levels&&j<rooms*2;i++){
   const a=j?x+w*.5:edge,b=x+run-colWidth(j+1)*.5;
   const y=i*floor,mid=(a+b)*.5,opening=b-a+.008;
   box(mid,y+.609,z,opening,.91,.207,white);
   box(mid,y+1.074,z,opening,.076,.282,trim);
   box(mid,y+1.317,z,opening,.062,.071,frame);
   forbid(mid,z,opening,.207,false,y+1.112,y+.154);
   forbid(mid,z,opening,.071,false,y+1.348,y+1.084);
   for(let k=-2;k<=2;k++)box(mid+k*opening/5,y+1.197,z,.04,.226,.047,slate,0,false)
  }
 }
 for(let i=1;i<=levels;i++){
  const y=i*floor;
  const start=y>soffit&&y<deck?edge:west;
  const mid=(start+eastEnd)/2,length=eastEnd-start;
  box(mid,y,south+1.025,length+.028,.352,2.146,plaster);
  // 逐层收至折廊外缘，不把首层柱间或上层步道合成整堵墙。
  forbid(mid,south+1.025,length+.028,2.146,false,y+.176,y-.176);
  forbid(mid,z+.096,length+.083,.456,false,y+.101,y-.385);
  forbid(mid,z+.327,length+.105,.089,false,y+.1445,y+.0615);
  box(mid,y-.142,z+.096,length+.083,.486,.456,white);
  box(mid,y+.103,z+.327,length+.105,.083,.089,trim,0,false);
  if(i===levels)continue;
  forbid(eastEnd-.128,(south+z)/2,.225,z-south+.008,false,y+1.348,y+.1625);
  box(eastEnd-.128,y+.619,(south+z)/2,.225,.913,z-south+.008,white);
  box(eastEnd-.128,y+1.206,(south+z)/2,.114,.284,z-south+.008,frame)
 }
}
