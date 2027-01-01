// 校园路灯。
function lamp(x,z,axis=1){
 forbidRound(x,z,.145,.92);forbidRound(x,z,.072,4.81);
 cyl(x,2.42,z,.072,4.78,slate);cyl(x,.47,z,.145,.9,stone);
 for(let s of [-1,1]){
  beam([x,4.5,z],[x+axis*s*.66,5.15,z+(1-axis)*s*.66],.052,slate);
  ball(x+axis*s*.66,5.18,z+(1-axis)*s*.66,.21,paper)
 }
}
// A 00:39，蓝色灯杆与两侧下垂的弯臂灯
function avenueLamp(x,z){
 forbidRound(x,z,.14,.76);forbidRound(x,z,.082,5.02);
 cyl(x,.39,z,.14,.74,0x485e66);cyl(x,2.21,z,.082,4.41,0x316581);
 cyl(x,4.65,z,.061,.68,slate);
 for(let s of [-1,1]){
  const p=a=>[x+s*.53*(1-Math.cos(a)),4.97+.56*Math.sin(a),z];
  for(let i=0;i<10;i++)beam(p(i*pi/10),p((i+1)*pi/10),.037,0x687980);
  cyl(x+s*1.06,4.92,z,.059,.27,slate);
  ball(x+s*1.06,4.71,z,.299,0xfff4df,.255,.299);
  cyl(x+s*1.06,4.8,z,.337,.13,slate);disc(x+s*1.06,4.72,z,.34,.045,ink)
 }
}
