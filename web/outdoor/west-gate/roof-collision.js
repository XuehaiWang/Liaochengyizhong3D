// 与 modeling/westgate/kit.py 的三组檐口、屋脊共用尺度。碰撞独立于精模下载和显隐。
function westGateRoofs(){
 const scale=1.14,level=y=>.042+y*scale;
 const cx=-44.7104,cz=6.17-13.53*scale;
 const eave=level(2.47);
 // 只有檐板以上为实体。按瓦垄起坡分层收窄，保留墙外、柱间可步行的净空。
 function hipRoof(x,z,w,d,topW,topD,ridge,under,color,flare){
  hip(x,z,eave,w*scale,d*scale,ridge-eave,topW*scale,topD*scale,color,flare);
  for(let i=0;i<=7;i++){
   const t=i/7,y=mix(eave,ridge,.39*t+.61*t**2.2);
   forbid(x,z,scale*mix(w,topW,t),scale*mix(d,topD,t),false,y+.08,under)
  }
 }
 hipRoof(cx,6.17-13.39*scale,5.64,8.94,4.35,6.65,level(3.24),level(2.47-.1875),0x456866,.14);
 pavilion(cx,cz,3.42,3.17);
 hipRoof(-46.2608,7.02+2.075*scale,2.78,10.2,.23,8.47,level(3.37),level(2.47-.181),0x365d58,.13);

 // 上层沿八根柱的轴线围网，保留四角的屋面。梁枋与亭顶使用八边形截面。
 const vertices=Array.from({length:8},(_,i)=>{
  const a=(i+.5)*pi/4,r=1.96*scale;
  return [cx+r*Math.cos(a),cz+r*Math.sin(a)]
 });
 for(const [i,[x,z]] of vertices.entries()){
  forbidRound(x,z,.112*scale,level(4.696),level(3.196));
  flatRail(x,z,...vertices[(i+1)%8],.055*scale,level(4.696),level(3.196))
 }
 function octagon(radius,base,top){
  // 四个相交的长方形刚好覆盖正八边形，不挡住斜边以外的空间。
  const half=radius*Math.cos(pi/8),depth=2*radius*Math.sin(pi/8);
  for(let i=0;i<4;i++){
   const dx=half*Math.cos(i*pi/4),dz=half*Math.sin(i*pi/4);
   flatRail(cx-dx,cz-dz,cx+dx,cz+dz,depth,top,base)
  }
 }
 octagon(1.97*scale,level(4.49),level(5.18));
 for(let i=0;i<=12;i++){
  const t=i/12,y=level(mix(5.18,7.22,.39*t+.61*t**3));
  octagon(mix(5.59,.18,t)*scale/2,level(5.18),y+.08)
 }
 forbidRound(cx,cz,.16*scale,level(7.633),level(7.19))
}
