// 花坛和树池。
function bed(x,z,w,d,shrubs=false){
 pad(x,z,w+.47,d+.47,white,.147);pad(x,z,w,d,grass,.16);
 if(shrubs){
  // 将实体绿篱顶面作为支撑。零散叶尖不另设阻挡。
  forbid(x,z,w,d,false,.73);
  box(x,.435,z,w,.59,d,0xb1c5aa);
  const n=Math.ceil(Math.max(w,d)/1.28);
  row(x-(w>d?w*.44:0),z-(w>d?0:d*.44),x+(w>d?w*.44:0),z+(w>d?0:d*.44),n,(xx,zz,j)=>batch('leaf'+j%4,xx,.75,zz,.8,rnd(.34,.57),.69,0xb9cbb0,rnd(0,pi)))
 }
}
