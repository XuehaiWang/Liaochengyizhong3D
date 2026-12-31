// 车棚周边道路铺装。
function paving(a,b,l,r,c=0xe3ddce,y=.074){
 const rect=[(a+b)/2,(l+r)/2,b-a,r-l];
 box(rect[0],y/2,rect[1],b-a,y,r-l,c,0,false);mapRoads.push(rect)
}
function drain(X,t){
 pad(X,t,.421,.755,0xa3a69e,.055);
 pad(X,t,.378,.704,0x3a4548,.061);
 for(let k=-4;k<=4;k++)pad(X,t+.075*k,.369,.024,slate,.069);
}
