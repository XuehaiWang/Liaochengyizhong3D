// 屋檐收边。
function roofEdge(x,z,w,d,y){
 forbid(x,z,w,d,false,y+.105,y-.105);
 box(x,y,z,w,.21,d,z>95?0x979794:0xd5ccb8);
 for(let s of [-1,1])for(let [a,b,W,D] of [[x,z+s*d/2,w,.28],[x+s*w/2,z,.28,d]]){
  forbid(a,b,W,D,false,y+.86,y);
  forbid(a,b,W+.16,D+.16,false,y+1.065,y+.475);
  forbid(a,b,W+.29,D+.29,false,y+1.2,y+1.06);
  box(a,y+.43,b,W,.86,D,white);
  box(a,y+.77,b,W+.16,.59,D+.16,greenTrim);
  box(a,y+1.13,b,W+.29,.14,D+.29,lip)
 }
}
