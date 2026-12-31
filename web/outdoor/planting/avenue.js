// 栋梁大道花带。
function plantAvenueBeds(spread,R,fill){
 for(let s of [-1,1]){
  for(const [start,end] of [[9,20.1],[30.4,39],[44.8,48.1],[117,125]]){
   const h=end-start;
   spread(6.54*s,(start+end)/2,1.65,h,Math.ceil((s<0?74:23)*h),s<0?.88:.04,start<100?.157:.16);
  }
  // 北段新增地被单独取样，保留南庭、校门和地理园原有随机序列。
  for(const [a,b] of [[8.36,9],[20.1,30.4],[39,44.8],[48.1,52.36]])
   spread(6.56*s,(a+b)/2,1.65,b-a,Math.ceil((s<0?65:21)*(b-a)),s<0?.75:.04,.157,fill);
  for(let z=117;z<=125;z+=1.2)box(5.52*s,.151,z,.276,.087,1.175,0xd7d1c5,0,false);
  pad(s*4.41,124.11,.428,.724,0x363c3e,.049);
  for(let k=-4;k<=4;k++)pad(s*4.41,124.11+k*.076,.395,.032,slate,.054);
  spread(s===1?32.3:58.74,119.95,8.9,.46,85,.31);
  for(let z of [25,36,95,123]){
   if(s===-1&&z<38||z===25&&s===1||z===95&&s===-1)continue;
   let x=s*6.44;
   for(let i=-2;i<=2;i++){
    batch('leaf1',x,.43,z+i*.51,.61,.413,.56,i%2?0x365331:0x4d6b30,R()*pi)
   }
  }
 }
}
