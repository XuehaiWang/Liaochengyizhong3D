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
  rect(11,11,w-22,h-22,'#10383a');
  rect(11,11,w-22,10,'#619d96');
  title(label,w/2,99,98,w-52,gold);
  dot(w-28,h-26,5,'#8eecbc')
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
