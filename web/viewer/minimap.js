// 小地图绘制、折叠与点选。
function drawMap(){
 let ctx=$('#map').getContext('2d');ctx.setTransform(1,0,0,1,0,0);ctx.clearRect(0,0,520,424);
 ctx.setTransform(mapFrame.scale,0,0,mapFrame.scale,mapFrame.x,mapFrame.y);
 const poly=(pts,c)=>{ctx.fillStyle=c;ctx.beginPath();pts.forEach(([x,z])=>ctx.lineTo(x,z));ctx.closePath();ctx.fill()};
 poly([...shore,...west.slice().reverse()],'#bcdbd9');poly(platform,'#e7ede6');poly(campus,'#d6e3d3');poly(westLanding,'#d6e3d3');poly(pathOnBridge,'#fafaf6');
 ctx.beginPath();ctx.strokeStyle='#b9c6c5';ctx.lineWidth=5.34;
 for(const [x,z] of westRoad)ctx.lineTo(x,z);
 ctx.stroke();
 ctx.beginPath();ctx.strokeStyle='#fafaf6';ctx.lineWidth=3.12;
 for(const [x,z] of bankWalk)ctx.lineTo(x,z);
 ctx.stroke();
 ctx.fillStyle='#fafaf6';for(let [x,z,w,d] of mapRoads)ctx.fillRect(x-w/2,z-d/2,w,d);
 ctx.fillStyle='#a5c18d';
 for(const {beds,treeX,half} of [eastLane,buildLane]){
  for(const [a,b] of beds)ctx.fillRect(treeX-half,a,2*half,b-a)
 }
 for(let [x,z,w,d,approx] of footprints){ctx.fillStyle=approx&&$('#pending').getAttribute('aria-pressed')==='true'?'#ddb472':'#97a9a2';ctx.fillRect(x-w/2,z-d/2,w,d)}
 poly(oval(inner+laneWidth*laneCount),'#9bb9bd');poly(oval(inner),'#a9c6aa');ctx.strokeStyle='#fff';ctx.lineWidth=1.7;ctx.strokeRect(fx-47,fz-32,94,64);
 poly(eastLinkOutline(),'#a7b7be');
 ctx.fillRect(sitePlan.yuanN[1],avenueLink.north,avenueSpan,avenueLink.south-avenueLink.north);
 ctx.fillStyle='#658b88';ctx.fillRect(-42.88,109.38,4.5,17.7);
 ctx.fillStyle='#b87852';for(let x of [-49.42,-35.78])ctx.fillRect(x,100.7,4.03,34.11);
 poly(westOutline(),$('#pending').getAttribute('aria-pressed')==='true'?'#ddb472':'#a7b7be');
 poly(westGarage.outline(),'#fafaf6');
 poly(westGarage.outline(westGarage.cover),$('#pending').getAttribute('aria-pressed')==='true'?'#ddb472':'#a7b7be');
 ctx.fillStyle='#b87852';
 ctx.fillRect(westArbor.x-westArbor.half,westArbor.z-westArbor.run,2*westArbor.half,2*westArbor.run);
 ctx.strokeStyle='#fafaf6';
 ctx.fillStyle='#fafaf6';
 ctx.fillRect(westShelter.x-1.9,westShelter.south,3.8,134-westShelter.south);
 for(const z of [100,...westArbor.crossings])ctx.fillRect(westShelter.x,z-.71,14.68,1.42);
 ctx.fillRect(sitePlan.courtW[0],eastCourt.z-2.37,eastCourt.right-sitePlan.courtW[0],4.74);
 for(const [width,path] of [...geographyPaths,[1.02,yuanPath],...eastCourt.paths]){
  ctx.beginPath();ctx.lineWidth=width;
  for(const [x,z] of path)ctx.lineTo(x,z);
  ctx.stroke()
 }
 ctx.beginPath();ctx.arc(-25.1,28.4,5.65,-.85,2.22);ctx.strokeStyle='#b87852';ctx.lineWidth=2.41;ctx.stroke();
 ctx.fillStyle='#285c52';ctx.font='bold 14px Arial';ctx.fillText('P',eastBay.x-5,eastBay.z+5);
 ctx.fillText('P',westGarage.axis(29)-4.5,34);
 ctx.fillStyle='#a3c0b4';for(let dx of [-1,1])for(let dz of [-1,0,1])ctx.fillRect(hoops.x+dx*hoops.dx-7.5,hoops.z+dz*hoops.dz-14,15,28);
 for(const [x,z,across] of smallCourts.centers){
  const {length,width}=smallCourts,[w,h]=across?[length,width]:[width,length];
  ctx.fillRect(x-w/2,z-h/2,w,h)
 }
 ctx.fillStyle='#43635d';ctx.font='bold 23px Arial';ctx.fillText('N',-137,-41);poly([[-129,-75],[-135,-64],[-123,-64]],'#43635d');
 ctx.translate(clamp(pos.x,siteBounds.min.x,siteBounds.max.x),clamp(pos.z,siteBounds.min.y,siteBounds.max.y));ctx.rotate(camYaw);
 poly([[-29,-47],[0,4],[29,-47]],'#17775e38');
 ctx.shadowColor='#11362a55';ctx.shadowBlur=6;ctx.beginPath();ctx.moveTo(0,-19);ctx.lineTo(12,12);ctx.lineTo(0,8);ctx.lineTo(-12,12);ctx.closePath();ctx.fillStyle='#12604e';ctx.strokeStyle='white';ctx.lineWidth=4;ctx.stroke();ctx.fill()
}
$('#map').onclick=e=>{
 const r=e.target.getBoundingClientRect(),x=((e.clientX-r.x)*520/r.width-mapFrame.x)/mapFrame.scale,z=((e.clientY-r.y)*424/r.height-mapFrame.y)/mapFrame.scale;
 const p=safeSpot(x,z,21);if(!p){toast('请点击校园范围内的位置');return}
 if(mode==='fly'){pos.x=p[0];pos.z=p[1];changed=true}
 else setWalk(...p)
};
$('#minimap').onclick=()=>{
 let mini=$('#radar').classList.toggle('mini');$('#minimap').innerHTML=svg(mini?'map':'close');$('#minimap').title=mini?'展开小地图':'收起小地图';
 if(!mini)drawMap()
};
