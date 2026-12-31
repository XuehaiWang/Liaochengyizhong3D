/* 正北朝上。静态分区只在进入或换层时绘制，移动时只更新当前位置和朝向。
   图和点击共用同一比例，所有楼层沿用包含外伸门厅的楼体范围。 */
const wingMapCache=new WeakMap();
const wingMapFrame={width:240,padding:12,header:27};

function drawWingMap(canvas,data,i,x,z,yaw,here=indoorPosition(data,i,x,z,yaw)){
 let plan=wingMapCache.get(canvas);
 if(!plan||plan.data!==data||plan.i!==i){
  plan=makeWingMap(data,i);
  wingMapCache.set(canvas,plan);
  canvas.width=plan.base.width;canvas.height=plan.base.height;
  canvas.style.width=wingMapFrame.width+'px';canvas.style.maxWidth='100%';canvas.style.height='auto'
 }
 const {base,left,top,scale,point,halls,font}=plan,c=canvas.getContext('2d');
 // 台阶在图外。跨过门槛前把标记投到门边，留出完整箭头和顶栏的空间。
 const {padding:pad,header}=wingMapFrame;
 const px=Math.max(pad,Math.min(base.width/2-pad,left+x*scale));
 const py=Math.max(header,Math.min(base.height/2-pad,top+z*scale));
 c.drawImage(base,0,0);
 c.save();c.scale(2,2);
 // 房间太小，当前位置的文字移到顶栏，底色标明所在格。
 c.font='600 11px '+font;c.textBaseline='middle';
 const stair=here.stair;
 c.textAlign='left';c.fillStyle='#fff6df';c.fillText(here.place,45,10,stair?.progress?70:137);
 c.textAlign='right';c.fillStyle='#ffda84';c.fillText(here.facing,228,10);
 if(stair?.progress){
  // 高度刻度与行走位置一起重绘，楼层底图仍然复用。中点代表折返平台。
  c.font='600 10px '+font;
  c.fillText((stair.lower+1)+'F',132,10);
  c.textAlign='left';c.fillText((stair.lower+2)+'F',172,10);
  const x=137+30*stair.progress;
  c.fillStyle='#769d92';c.fillRect(137,9,30,2);c.fillRect(151.5,7,1,6);
  c.fillStyle='#ffda84';c.fillRect(137,9,x-137,2);
  c.beginPath();c.arc(x,10,3.5,0,Math.PI*2);c.fill()
 }
 const zone=here.zone;
 if(zone&&zone.kind!=='hall'&&zone.kind!=='link'&&zone.kind!=='court'){
  const [a,b,d,e]=zone.rect;
  c.fillStyle='#ffd57d';
  c.fillRect(left+a*scale+.65,top+b*scale+.65,(d-a)*scale-1.3,(e-b)*scale-1.3)
 }
 // 南廊纵深只有几个像素。人走到中央时，文字让到一旁。
 c.font='600 10px '+font;c.textAlign='center';
 for(const {cx,cy,text,w} of halls){
  const half=text.length*5+3,near=Math.abs(py-cy)<16&&Math.abs(px-cx)<half+10;
  const tx=near&&w>half*4+20?cx+(px<cx?1:-1)*w*.28:cx;
  c.fillStyle='#77b6a8';
  c.beginPath();c.roundRect(tx-half,cy-6.5,half*2,13,5);c.fill();
  c.fillStyle='#0b2926';c.fillText(text,tx,cy+.5)
 }
 c.translate(px,py);
 c.rotate(yaw);
 c.fillStyle='#092d2b';c.strokeStyle='#fff9e8';c.lineJoin='round';c.lineWidth=1.25;
 c.beginPath();c.moveTo(0,-10.5);c.arc(0,0,5,-.49,Math.PI+.49);c.closePath();
 c.fill();c.stroke();
 c.fillStyle='#ffc44b';c.beginPath();c.arc(0,0,2.8,0,2*Math.PI);c.fill();
 c.restore();
 return point
}
