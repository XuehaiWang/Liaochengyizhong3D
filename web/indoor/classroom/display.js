// 教室显示屏内容。
function paintClassroomScreen(c,w,h){
 c.fillStyle='#e3eef2';c.fillRect(0,0,w,h);
 c.fillStyle='#275371';c.fillRect(0,0,w,96);
 c.font='bold 43px "PingFang SC", sans-serif';c.fillStyle='#f7fbfd';c.fillText('三角函数     /     五点作图法',42,63);
 c.font='italic 42px Georgia,serif';c.fillText('y = sin x',736,62);
 // 每隔六格对应 π/2，每隔四格对应一个纵坐标单位。
 const x0=92,y0=304,span=750,amp=122;
 c.strokeStyle='#bdcfd9';c.lineWidth=1;c.beginPath();
 for(let i=0;i<=25;i++){
  const x=x0+span*i/24;c.moveTo(x,y0-amp*1.5);c.lineTo(x,y0+amp*1.5)
 }
 for(let i=-6;i<=6;i++){
  const y=y0+amp*i/4;c.moveTo(x0,y);c.lineTo(x0+span*25/24,y)
 }
 c.stroke();
 lessonGraph(c,x0,y0,span,amp,'#39627d','#d88e39');
 c.font='italic 31px Georgia,serif';c.fillStyle='#254d6b';
 c.fillText('x',897,y0+10);c.fillText('y',51,144);
 c.font='bold 31px Georgia,serif';c.textAlign='center';
 c.fillText('1',58,y0-amp+10);c.fillText('−1',52,y0+amp+10);
 for(let j=0;j<=4;j++){
  const x=x0+j*span/4,y=y0-Math.sin(j*pi/2)*amp;
  if(j%2){
   c.setLineDash([8,6]);c.strokeStyle='#508599';c.lineWidth=2;
   c.beginPath();c.moveTo(x,y0);c.lineTo(x,y);c.stroke();c.setLineDash([])
  }
  c.beginPath();c.arc(x,y,9,0,tau);c.fill();
  c.fillText(['0','π/2','π','3π/2','2π'][j],x+[-20,0,18,0,10][j],y0+(j===2||j===3?-25:48))
 }
}
