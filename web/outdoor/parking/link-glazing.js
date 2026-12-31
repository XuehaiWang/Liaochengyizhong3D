// 停车棚附近连廊玻璃。
function eastLinkGlazing(){
 // 现有连廊朝东一面的窗格和玻璃明暗。与原连廊共用位置，不增加楼体。
 const {east:face,turn,south}=eastLink,length=south-turn,cz=(south+turn)/2;
 const panels=Math.round(length/1.3);
 const reflection=graphic(1024,512,(ctx,W,H)=>{
  const sky=ctx.createLinearGradient(0,0,0,H);
  sky.addColorStop(0,'#f5ebce');sky.addColorStop(.49,'#dfdfcc');
  sky.addColorStop(1,'#91acad');ctx.fillStyle=sky;ctx.fillRect(0,0,W,H);
  for(let j=0;j<panels;j++){
   ctx.fillStyle=j%3===1?'#f7f4db33':'#657d8120';ctx.fillRect(W*j/panels,0,W/panels,H)
  }
  for(let j=0;j<3;j++){
   const y=[18,187,350][j];
   ctx.fillStyle='#596e7733';ctx.fillRect(0,y,W,6);
   ctx.fillStyle='#ffffec44';ctx.fillRect(0,y+108,W,21)
  }
 });
 const glazing=new T.Mesh(new T.PlaneGeometry(length,9.55),new T.MeshBasicMaterial({map:reflection}));
 glazing.rotation.y=pi/2;glazing.position.set(face+.024,10.39,cz);scene.add(glazing);
 for(let j=0;j<=panels;j++)box(face+.142,10.36,cz+length*(j/panels-.5),.036,9.61,.047,slate,0,false);
 for(let h of [5.63,8.36,11.78,15.05])box(face+.17,h,cz,.07,.43,length,plaster,0,false);
}
