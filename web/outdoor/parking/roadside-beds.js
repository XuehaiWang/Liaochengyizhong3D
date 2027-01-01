// 车棚沿路树池。
function roadsideBeds({east,treeX,half,beds},R){
 const west=treeX-half,right=treeX+half,edge=0xc9c5b8;
 for(const [l,r] of beds){
  const mid=(l+r)/2,len=r-l,w=2*half;
  // 石材包边，池内留出树根周围的土圈。树冠位置与小地图上的种植范围相同。
  box(treeX,.094,mid,w-.054,.188,len-.054,0xaaa99f,0,false);
  pad(treeX,mid,w-.32,len-.32,0x9fb095,.194);
  // 沿石、草面分开落脚，树干继续由行道树各自阻挡。
  forbid(treeX,mid,w,len,false,.194);
  const n=Math.round(len/1.22);
  for(const s of [-1,1]){
   for(let j=0;j<n;j++)box(treeX+s*(half-.083),.184,l+(j+.5)*len/n,.166,.109,len/n-.014,j%3?edge:0xbebcb0,0,false);
   box(treeX,.184,mid+s*(len-.165)/2,w-.354,.109,.165,edge,0,false);
   forbid(treeX+s*(half-.083),mid,.166,len,false,.2385);
   forbid(treeX,mid+s*(len-.165)/2,w-.354,.165,false,.2385)
  }
  const stems=trunks.filter(([x,z])=>x>west&&x<right&&z>l&&z<r);
  for(const [x,z] of stems){
   disc(x,.195,z,.412,.014,0x6d604c,.376);
   for(let j=0;j<6;j++){
    const angle=R()*tau,t=R()*.18+.073;
    const dx=x+.66*Math.cos(angle),dz=z+.63*Math.sin(angle);
    if(dx>west+.41&&dx<right-.41)
     batch('leaf1',dx,.228+t*.4,dz,t,.89*t,1.13*t,j%2?0x698454:0x728953,angle)
   }
  }
  // 雨水箅在树池外侧，两边的步道在横向开口处相通。
  drain(east-.22,r-.84);
  for(let j=0;j<2;j++){
   const z=mix(l+.51,r-.51,j);
   for(let k=-1;k<=1;k++)batch('leaf1',treeX+.5*k,.323,z,.365,.177+R()*.11,.293,k?0x546d40:0x708a56,R()*.27)
  }
 }
}
