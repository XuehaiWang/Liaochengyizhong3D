// 停车棚附近红色立面。
function buildRedFacade({steel,metal,light}){
 // 街对面只复原可见的红色临路面、凸出的窗间墙及空调。其余面用中性体块收口。
 const red=0xda4338,deep=0xb7352b,edge=0xac392e,windowBlue=0x475e68;
 const wallZ=northPlan.shelter.wall,corner=98.1,stop=142.7,faceZ=53.04,H=11.36;
 const length=stop-corner,center=(corner+stop)/2;
 box(center,H*.5,wallZ+4.96,length,H,9.92,plaster);
 // 红色饰面收进转角内，避免与西端浅色墙面重叠闪烁。
 const paintLeft=corner+3.64,paintWidth=stop+.02-paintLeft,paintX=paintLeft+paintWidth/2;
 box(paintX,H*.5,wallZ,paintWidth,H,.25,red);
 box(paintX,.69,wallZ-.12,paintWidth,1.3,.09,deep);
 box(center,H+.069,wallZ+4.96,length+.26,.23,10.28,trim);
 box(center,H+.22,wallZ+4.96,length-.36,.12,9.4,roof);
 forbid(center,wallZ+4.96,length,9.92,true,H+.28);
 forbid(center,wallZ+4.96,length+.26,10.28,false,H+.184,H-.046);
 const pierX=corner+1.85,pierZ=(faceZ+wallZ)/2,outX=corner+3.7;
 box(pierX,H*.5,pierZ,3.7,H,wallZ-faceZ,red);
 box(pierX,.64,pierZ,3.74,1.2,wallZ-faceZ+.036,deep);
 box(pierX,H+.072,pierZ,3.96,.236,wallZ-faceZ+.16,trim);
 forbid(pierX,pierZ,3.7,wallZ-faceZ,true,H);
 forbid(pierX,pierZ,3.96,wallZ-faceZ+.16,false,H+.19,H-.046);
 for(let y of [1.24,3.64,5.05,7.42,8.83]){
  box(paintX,y,wallZ-.13,paintWidth,.026,.017,edge,0,false);
  box(outX+.008,y,pierZ,.02,.026,wallZ-faceZ,edge,0,false);
  box(pierX,y,faceZ-.01,3.74,.026,.018,edge,0,false)
 }
 for(let i=0;i<3;i++){
  const y=2.22+i*3.55;
  box(outX+.035,y,pierZ,.08,1.85,1.57,windowBlue);
  box(outX+.091,y-.91,pierZ,.127,.062,1.6,light);
  for(let offset of i?[-.54,-.155]:[-.289,.289]){
   box(outX+.117,y+offset,pierZ,.041,.032,1.59,metal)
  }
  for(let s of [-1,1])box(outX+.091,y,pierZ+s*.783,.058,1.86,.031,light);
  for(let s of [-1,1])box(outX+.082,y+.39,pierZ+s*.353,.044,1.05,.036,0x687b7b);
  for(let k=-5;k<=5;k++)box(outX+.108,y-(i?.53:0),pierZ+k*.149,.03,i?.76:1.78,.027,metal,0,false);
  for(let j=0;j<15;j++){
   const X=103.08+j*2.688;
   box(X,y,wallZ-.154,1.45,1.87,.071,windowBlue);
   box(X,y-.92,wallZ-.21,1.57,.056,.15,light);
   box(X,y+.34,wallZ-.205,1.5,.043,.052,metal);
   box(X,y,wallZ-.205,.047,1.81,.054,metal);
   if(!i)for(let k=-4;k<=4;k++)box(X+k*.159,y,wallZ-.238,.022,1.85,.028,metal,0,false);
   // 外机转角的百叶与墙上托架。深浅线条以实例绘制。
   let a=X+1.23,b=y-.023,t=wallZ-.338;
   box(a,b,t,.73,.639,.282,plaster);
   box(a,b,t-.145,.558,.56,.022,0x657578);
   box(a+.37,b,t,.018,.565,.214,0x5f7074);
   // 贴墙的浅色线管从机顶折回窗侧，走向按左侧近景估计。
   const elbow=[a-.241,b+.502,t+.035];
   beam([a-.241,b+.3,t],elbow,.016,light);
   beam(elbow,[a-.447,b+.715,wallZ-.116],.016,light);
   for(let k=-4;k<=4;k++){
    box(a,b+k*.06,t-.159,.558,.019,.023,metal,0,false);
    box(a+.388,b+k*.06,t,.014,.013,.212,metal,0,false)
   }
   for(let s of [-1,1]){
    box(a+s*.27,b-.348,t+.023,.055,.054,.411,steel);
    beam([a+s*.27,b-.61,wallZ-.135],[a+s*.27,b-.37,t-.122],.016,steel)
   }
  }
 }
 for(let j=0;j<6;j++){
  const X=102.08+j*8.064;
  cyl(X,H/2,wallZ-.255,.071,H,light);
  for(let y of [1.8,5.5,9.21])cyl(X,y,wallZ-.255,.094,.064,steel)
 }
 return {deep,wallZ,corner,stop,faceZ,outX}
}
