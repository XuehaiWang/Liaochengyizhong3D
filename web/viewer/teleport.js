// 跳转步行机位。保留旧调用方传入数字序号的用法。
function jump(key,immediate=false,pose){
 switchList(false);
 closeMenus();stopInput();if(key==='overview'||(typeof key==='number'&&key<0)){home();return}
 const place=placeBook.get(key);
 if(!place)throw new Error('未登记地点 '+key);
 const {x,z,px,py,pz}=placePose(place,ow/oh,pose);
 setWalk(x,z);selected=place.index;selectedSpot=[pos.x,pos.z];camYaw=Math.atan2(px-x,z-pz);
 camPitch=Math.atan2(py-pos.y,Math.hypot(px-x,pz-z));
 const frameGround=place.frame==='always'||((place.frame==='wide'||!!pose)&&ow/oh>.78);
 walkView.frameDetail(!!place.detail);
 lens=frameGround?1:0;leavingShot=false;ui();
 if(!immediate&&!matchMedia('(prefers-reduced-motion:reduce)').matches)canvas.animate([{opacity:.58},{opacity:1}],{duration:305,easing:'ease-out'});
}
