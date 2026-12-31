// 地理园球面彩绘。经纬度和大洲为示意，褪色、擦痕在涂层坐标中随球体转动。
function weatherGlobe(ctx){
 const r=motifSeed(16319);
 for(let i=0;i<1100;i++){
  const x=r()*360-180,y=r()*174-87,radius=.3+4.2*r();
  const haze=ctx.createRadialGradient(x,y,0,x,y,radius);
  haze.addColorStop(0,i%3?'#f9e2a423':'#49341b25');haze.addColorStop(1,'#f3e6b400');
  ctx.fillStyle=haze;ctx.fillRect(x-radius,y-radius,radius*2,radius*2)
 }
 for(let i=0;i<17000;i++){
  ctx.fillStyle=i%3?'#ece6c62f':'#35403036';
  ctx.fillRect(r()*360-180,r()*180-90,.11+r()*.33,.09+r()*.16)
 }
 // 赤道和回归线随经纬展开绘制。避免填入无法辨认的校内题款。
 ctx.strokeStyle='#f3d88ea0';ctx.lineWidth=.43;
 for(const lat of [-23.44,0,23.44]){
  ctx.beginPath();ctx.setLineDash(lat?[2.9,1.4]:[]);
  ctx.moveTo(-180,lat);ctx.lineTo(180,lat);ctx.stroke()
 }
 ctx.setLineDash([]);
 ctx.fillStyle='#f6e6bdcb';ctx.textAlign='center';ctx.font='2.7px sans-serif';
 for(let x=-165;x<=165;x+=15){
  ctx.fillText(Math.abs(x)+'°',x,-1.2);
  for(let y=-60;y<=60;y+=15)if(y!==0){
   ctx.fillRect(x-.62,y-.14,1.24,.28);ctx.fillRect(x-.14,y-.62,.28,1.24)
  }
 }
}
