// 室内标牌绘制。
function paintWingSign(c,{kind,label,floor,w,h}){
 const green='#194943',paper='#eef3f1',gold='#f7d98f',red='#962d31';
 function rect(x,y,a,b,color){
  c.fillStyle=color;c.fillRect(x,y,a,b)
 }
 function title(text,x,y,size,maxWidth,color){
  const em=[...text].reduce((n,ch)=>n+(ch.charCodeAt(0)<128 ? .6 : 1),0);
  const px=Math.min(size,Math.floor(maxWidth/Math.max(1,em)));
  c.font='bold '+px+'px "PingFang SC","Microsoft YaHei","Noto Sans CJK SC",sans-serif';
  c.fillStyle=color;c.textAlign='center';c.textBaseline='middle';
  c.fillText(text,x,y,maxWidth)
 }
 function dot(x,y,r,color){
  c.fillStyle=color;c.beginPath();c.arc(x,y,r,0,Math.PI*2);c.fill()
 }
 function path(points,width=7){
  c.lineWidth=width;c.lineJoin=c.lineCap='round';c.strokeStyle=paper;
  c.beginPath();points.forEach(([x,y],i)=>i?c.lineTo(x,y):c.moveTo(x,y));c.stroke()
 }
 function person(x,skirt){
  dot(x,54,10,paper);
  path([[x-18,99],[x-10,76],[x+10,76],[x+18,99]],8);
  path([[x-7,141],[x-7,102],[x+7,102],[x+7,141]],8);
  rect(x-10,76,20,33,paper);
  if(skirt){
   c.fillStyle=paper;c.beginPath();c.moveTo(x,64);
   c.lineTo(x-19,117);c.lineTo(x+19,117);c.fill()
  }
 }
 // 边缘留色，缩小或斜看时避免采到隔壁图块。
 rect(-8,-8,w+16,h+16,kind==='room'?'#243438':green);
 if(kind==='floor'){
  title(String(floor)+'F',w/2,140,154,235,gold);
  rect(48,233,w-96,4,gold);
  title(label,w/2,296,59,w-28,paper)
 }else if(kind==='direction'){
  rect(25,29,6,h-58,gold);rect(w-31,29,6,h-58,gold);
  title(label,w/2,h*.53,92,w-98,paper)
 }else if(kind==='room'){
  rect(5,5,w-10,h-10,'#adaea7');
  rect(13,13,w-26,h-26,'#f2ebd9');
  rect(120,24,3,h-48,'#b6ac98');
  title(floor+'F',69,97,69,96,red);
  title(label,247,100,91,201,'#4a4136');
  for(const x of [12,w-12])for(const y of [12,h-12])dot(x,y,4,'#726956')
 }else if(kind==='screen'){
  rect(0,0,w,h,'#252930');
  rect(12,12,w-24,h-29,'#163754');
  rect(12,12,w-24,44,'#215b73');
  title('电子班牌',96,35,27,150,paper);
  title(label,85,115,52,125,'#f5da98');
  for(let i=0;i<4;i++)rect(160,83+i*21,130-i%2*29,6,i?'#81a7b7':'#c6d7d5');
  dot(w-21,h-9,3,'#92eab5')
 }else if(kind==='water'){
  rect(0,0,w,h,'#246489');
  rect(4,4,w-8,3,paper);rect(4,h-7,w-8,3,paper);
  title(label,w/2,h*.55,72,w-68,paper);
  for(const x of [42,w-42])dot(x,49,7,'#94cdd6')
 }else{
  rect(125,6,w-131,h-12,paper);
  if(kind==='lift'){
   path([[31,58],[47,42],[63,58]]);
   path([[72,42],[88,58],[104,42]]);
   path([[32,148],[32,77],[100,77],[100,148],[32,148]]);
   path([[66,78],[66,147]],5)
  }else if(label.includes('男')!==label.includes('女'))person(65,label.includes('女'));
  else {person(40,false);person(91,true)}
  title(label,251,100,76,224,kind==='lift'?green:red)
 }
}
