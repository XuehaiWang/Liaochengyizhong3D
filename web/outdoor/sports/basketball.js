// 篮球场布局。
function buildBasketballCourts({pitch,outline,circle}){
 pad(hoops.x,hoops.z,hoops.width,hoops.depth,0xb58271,.063);
 for(let x of [hoops.x-hoops.dx,hoops.x+hoops.dx])for(let z of [hoops.z-hoops.dz,hoops.z,hoops.z+hoops.dz]){
  pad(x,z,15,28,0x81a591,.076);outline(x,z,14.91,27.84,.096,.085);
  // 以卫星图中的浅色中圈、红色罚球区校准色块。
  disc(x,.079,z,1.735,.009,0xd9cebe);
  circle(x,z,1.74,.096,0,tau,.085);pitch(x,z,14.91,.085,.096);
  for(let s of [-1,1]){
   const Z=z+s*hoopHardware.baseline,rim=basketballHoop(x,Z,s);
   pad(x,Z-s*2.81,4.87,5.62,0xb58271,.085);
   pitch(x,Z-s*5.62,4.87,.085,.096);
   for(const side of [-1,1]){
    for(const u of [1.76,2.61,3.48,4.39])pitch(x+side*2.55,Z-s*u,.21,.061,.096);
    pitch(x+side*1.25,(Z+rim)*.5,.058,Math.abs(Z-rim),.096);
    pitch(x+side*2.435,Z-s*2.81,.085,5.62,.096);
    pitch(x+side*6.4,(Z+rim)/2,.085,Math.abs(Z-rim),.096)
   }
   circle(x,rim,1.25,.096,s>0?pi:0,pi,.058);
   circle(x,Z-s*5.62,1.77,.096,0,tau,.085);
   circle(x,rim,6.4,.096,s>0?pi:0,pi,.085)
  }
 }
}
