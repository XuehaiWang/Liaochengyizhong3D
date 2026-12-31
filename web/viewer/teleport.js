// 跳转步行机位。
function jump(i,immediate=false,pose){
 switchList(false);
 closeMenus();stopInput();if(i<0){home();return}
 let [name,x,z,px,py,pz]=points[i];
 if(pose)[x,z,px,py,pz]=pose;
 if(ow/oh<.82){
  if(i===44){x=-61.2;z=-3.7;py=3.88}
  if(i===45)x=-52.55;
  if(i===48){x=-60.8;z=9.36}
 }
 // 竖屏收进路牌和近侧篮架，保留宽屏机位与自定义取景。
 if(!pose&&ow/oh<.75){
  if(i===4){x=15.6;z=0;px=46.7;py=7.26;pz=0}
  if(i===5){x=-8.3;z=26.73;px=-12.32;py=1.52;pz=29.66}
  if(i===15){x=2;z=131.3;px=65;pz=137.7}
  if(i===18){x=82.4;z=156.71;px=83.8;py=2.52;pz=149.9}
 }
 if(i===17&&!pose){
  // 横屏站在小球门前取景，竖屏向场中后退，保留两翼窗户。
  z=Math.min(z,stadiumPlan.z+2-Math.min(64,23.4*oh/ow))
 }
 if(i===25&&ow/oh<1.38){z=ow/oh<.78?17.6:29.8;px=.8;py=4.35}
 if(i===0&&ow/oh<.75){x=-96;z=-.26;pz=2.06;py=5.28}
 setWalk(x,z);selected=i;selectedSpot=[pos.x,pos.z];camYaw=Math.atan2(px-x,z-pz);
 camPitch=Math.atan2(py-pos.y,Math.hypot(px-x,pz-z));
 const frameGround=i===17||i===parkingShot||((i===6||i===11||!!pose)&&ow/oh>.78);
 walkView.frameDetail(i>=44&&i<=48);
 lens=frameGround?1:0;leavingShot=false;ui();
 if(!immediate&&!matchMedia('(prefers-reduced-motion:reduce)').matches)canvas.animate([{opacity:.58},{opacity:1}],{duration:305,easing:'ease-out'});
}
