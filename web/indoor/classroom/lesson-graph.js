// 课堂函数图像。
function lessonGraph(c,x,y,w,h,ink,curve){
 const end=x+w+40,top=y-h*1.35;
 c.lineWidth=3;c.strokeStyle=ink;c.lineJoin='round';
 c.beginPath();c.moveTo(x-15,y);c.lineTo(end,y);
 c.moveTo(end-13,y-5);c.lineTo(end,y);c.lineTo(end-13,y+5);
 c.moveTo(x,y+h*1.35);c.lineTo(x,top);
 c.moveTo(x-5,top+13);c.lineTo(x,top);c.lineTo(x+5,top+13);
 for(const v of [y-h,y+h]){c.moveTo(x-6,v);c.lineTo(x+6,v)}
 for(let j=1;j<=4;j++){c.moveTo(x+j*w/4,y-6);c.lineTo(x+j*w/4,y+6)}
 c.stroke();
 c.strokeStyle=curve;c.lineWidth=5;c.beginPath();
 for(let j=0;j<=256;j++)c.lineTo(x+j*w/256,y-Math.sin(tau*j/256)*h);
 c.stroke()
}
