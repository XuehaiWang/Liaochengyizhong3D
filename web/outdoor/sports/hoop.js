// 篮球架。
function basketballHoop(x,z,s){
 const post=z+s*hoopHardware.post,board=z-s*hoopHardware.board,rim=z-s*hoopHardware.rim,orange=0xc95631;
 const saved=showProxy;
 ao(x,post,1.86,1.64,.069);
 showProxy='stadium';
 box(x,1.59,post,.104,3,.128,slate);box(x,.398,post,.62,.67,.7,stone);
 box(x,3.43,board,1.83,1.095,.11,white);
 box(x,3.34,board-s*.066,.61,.49,.025,0xc46a47);
 box(x,3.34,board-s*.087,.522,.403,.02,white);
 // 后撑落在篮板横梁，圈座连接篮板与网圈。
 box(x,3.27,board+s*.085,1.48,.078,.067,slate);
 beam([x,2.41,post],[x,3.46,board+s*.055],.065,slate);
 for(const side of [-1,1])beam([x,2.04,post],[x+.7*side,3.27,board+s*.085],.025,slate);
 box(x,3.05,board-s*.14,.13,.062,.20,orange);
 const ring=[],count=10;
 for(let i=0;i<count;i++){
  const q=tau*i/count;
  const point=(a,r,y)=>[x+Math.cos(a)*r,y,rim+Math.sin(a)*r];
  for(const dir of [-1,1])beam(point(q,.24,3.04),point(q+dir*pi/count,.145,2.61),.0065,white);
  for(const a of [q,q+pi/count])ring.push([x+.24*Math.cos(a),rim+.24*Math.sin(a)])
 }
 chain(ring,.035,.04,3.05,orange,true,false);
 showProxy=saved;
 // 低座、护套和悬空篮板分开，篮下净空供步行。
 forbid(x,post,.62,.7,false,.382);
 forbid(x,post,.31,.356,false,3.05);
 forbid(x,board,1.84,.10,false,4.04,2.91);
 forbid(x,rim,.48,.48,false,hoopHardware.height+.014,hoopHardware.height-.435);
 return rim
}
