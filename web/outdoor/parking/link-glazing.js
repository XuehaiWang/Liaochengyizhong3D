// 停车棚附近连廊玻璃。
function eastLinkGlazing(){
 // 现有连廊朝东一面的窗格和玻璃明暗。与原连廊共用位置，不增加楼体。
 const {east:face,turn,south}=eastLink,length=south-turn,cz=(south+turn)/2;
 const panels=Math.round(length/1.3);
 campusPane('east',face+.036,10.39,cz,pi/2,length,9.55,145);
 for(let j=0;j<panels;j++){
  const z=cz+length*((j+.5)/panels-.5);
  for(const y of [6.91,9.65,12.97])box(face+.103,y,z,.088,.071,length/panels,0x616b60,0,false)
 }
 for(let j=0;j<=panels;j++)box(face+.142,10.36,cz+length*(j/panels-.5),.036,9.61,.047,slate,0,false);
 for(let h of [5.63,8.36,11.78,15.05])box(face+.17,h,cz,.07,.43,length,plaster,0,false);
}
