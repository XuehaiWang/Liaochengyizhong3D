// 栋梁大道玻璃连廊。
function avenueBridge(motto){
 const {north,south,deck,panes,bays,accents}=avenueLink;
 const x=avenueCenter,z=(north+south)/2,length=avenueSpan,depth=south-north;
 const span=length/bays,frame=0x647371,trimBar=0xacb7a9,fascia=0xeae7dc;
 const bottom=panes[0][0],top=panes[1][1],middle=(panes[0][1]+panes[1][0])/2;
 const beamH=panes[1][0]-panes[0][1];
 // 底梁、腰梁与顶板相接，保留两侧玻璃之间的净空。廊内门位和通行楼层待核。
 box(x,(5.19+bottom)/2,z,length,bottom-5.19,depth+.1,0x454f53);
 forbid(x,z,length,depth+.1,false,bottom,5.19);
 for(let k=0;k<7;k++){
  const at=z+(k-3)*depth/7;
  box(x,5.124,at,length,.15,.14,0x333d3f);
  forbid(x,at,length,.14,false,5.199,5.049)
 }
 box(x,middle,z,length,beamH,depth+.09,plaster);
 forbid(x,z,length,depth+.09,false,middle+beamH/2,middle-beamH/2);
 box(x,(deck-.156+top)/2,z,length,deck-.156-top,depth+.1,plaster);
 box(x,deck-.078,z,length+.006,.156,depth+.2,roof);
 forbid(x,z,length+.006,depth+.2,false,deck,top);
 for(const side of [-1,1]){
  const u=x+side*(length/2-.176);
  box(u,(bottom+top)/2,z,.354,top-bottom,depth,white);
  forbid(u,z,.354,depth,false,top,bottom);
  for(const t of [north+.47,south-.47]){
   box(u-side*.118,4.964,t,.516,.491,.62,white);
   box(u-side*.104,4.718,t,.54,.089,.668,trimBar);
   forbid(u-side*.104,t,.54,.668,false,5.2095,4.6735)
  }
 }
 // A 00:39 的南面两排各十四开间，窄框按三等分横向收口。
 for(const side of [-1,1]){
  const edge=side<0?north:south;
  campusPane('avenue',x,(bottom+top)/2,edge,side<0?pi:0,length-.18,top-bottom,71);
  // 窗墙仅占两侧，女儿墙随 roofDetails 生成，楼板之间的中心仍然留空。
  forbid(x,edge,length,.17,false,top,bottom);
  const layer=(y,h,d,c,offset=.062)=>box(x,y,edge+side*offset,length,h,d,c,0,false);
  for(const [i,[lo,hi]] of panes.entries()){
   const h=hi-lo,y=(hi+lo)/2;
   for(let j=0;j<=bays;j++){
    const u=x+(j-bays/2)*span;
    box(u,y,edge+side*.011,.115,h,.149,frame,0,false);
    box(u,y,edge+side*.113,.071,h,.066,trimBar,0,false)
   }
   for(const f of [1/3,2/3])layer(lo+f*h,.052,.068,frame,.018);
   for(const j of accents[i]){
    const u=x+(j+.5-bays/2)*span;
    box(u,y,edge+side*.009,span-.105,h/3-.04,.058,frame,0,false);
    box(u,y,edge+side*.046,span-.19,h/3-.132,.023,0xb18173,0,false)
   }
   // 透过端部窗格可见下方细栏，按画面估计高度和间距。
   layer(lo+.9,.051,.05,0x778481,-.34);
   for(let j=0;j<=bays*3;j++)
    box(x+(j/3-bays/2)*span,lo+.45,edge-side*.34,.029,.9,.035,0x778481,0,false)
  }
  layer(middle,beamH,.279,fascia);
  layer(top+.77,1.54,.308,fascia);
  for(let j=-6;j<=6;j++)box(x+j*span,top+.772,edge+side*.222,.016,1.49,.017,trim,0,false);
  // 北面下沿有校训。南面底梁可见深色底面，上檐题字尚难辨认。
  const lower=side<0?1.025:.324;
  layer(bottom-lower/2,lower,.294,fascia);
  forbid(x,edge+side*.062,length,.294,false,bottom,bottom-lower);
  forbid(x,edge+side*.062,length,.279,false,middle+beamH/2,middle-beamH/2);
  forbid(x,edge+side*.062,length,.308,false,top+1.54,top);
  if(side<0)plaque(motto,x,bottom-.514,edge-.23,length*.79,.85,pi,'#aa3036')
 }
}
