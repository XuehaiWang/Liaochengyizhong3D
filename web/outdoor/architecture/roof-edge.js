// 屋檐收边。
function roofEdge(x,z,w,d,y){
 box(x,y,z,w,.21,d,z>95?0x979794:0xd5ccb8);
 for(let s of [-1,1])for(let [a,b,W,D] of [[x,z+s*d/2,w,.28],[x+s*w/2,z,.28,d]]){
  box(a,y+.43,b,W,.86,D,white);
  box(a,y+.77,b,W+.16,.59,D+.16,greenTrim);
  box(a,y+1.13,b,W+.29,.14,D+.29,lip)
 }
}
