// 示意板书延续前排课件的例子。圆上的点和正弦曲线上的点取同一角度。
function rearChalk(c){
 const r=motifSeed(441),chalk='#e4e7d4',gold='#ffcc7d',blue='#92d6df';
 c.save();
 c.beginPath();c.rect(0,0,1440,464);c.clip();
 // 板擦扫过的浅痕，边缘留一些底色。
 for(let i=0;i<27;i++){
  c.save();c.translate(r()*1440,r()*464);c.rotate(r()*.55-.35);
  c.scale(218,46);
  const band=c.createRadialGradient(0,0,0,0,0,1);
  band.addColorStop(0,'#d2e0cf0d');band.addColorStop(.56,'#d2e0cf08');band.addColorStop(1,'#d2e0cf00');
  c.fillStyle=band;c.fillRect(-1,-1,2,2);c.restore()
 }
 c.lineJoin='round';c.lineCap='round';
 c.translate(0,5);c.rotate(-.006);
 function line(x,y,u,v,ink=chalk,width=3){
  c.lineWidth=width;c.strokeStyle=ink;c.beginPath();c.moveTo(x,y);
  c.quadraticCurveTo((x+u)/2+r()*3-1.5,(y+v)/2+r()*3-1.5,u,v);c.stroke()
 }
 function label(text,x,y,color=chalk,size=32){
  c.font='italic '+size+'px Georgia,serif';c.fillStyle=color;c.fillText(text,x,y)
 }
 function axes(x,y,left,right){
  line(left,y,right,y);line(right-15,y-6,right,y);line(right-15,y+6,right,y);
  line(x,y+170,x,y-170);line(x-6,y-155,x,y-170);line(x+6,y-155,x,y-170);
  label('O',x-34,y+35);label('y',x-27,y-152)
 }
 const cy=254,radius=134,cx=221,angle=pi/4,start=520,span=790;
 const px=cx+radius*Math.cos(angle),py=cy-radius*Math.sin(angle),gx=start+span*angle/tau;
 c.fillStyle=gold;
 c.font='46px "Kaiti SC","KaiTi","STKaiti",serif';c.fillText('单位圆',152,59);
 label('y = sin x',827,66,gold,48);
 axes(cx,cy,46,422);axes(start,cy,467,1368);
 label('x',402,cy+33);label('x',1355,cy+36);
 c.strokeStyle=blue;c.lineWidth=4.2;c.beginPath();c.arc(cx,cy,radius,0,tau);c.stroke();
 line(cx,cy,px,py,gold,5);line(px,py,px,cy,blue);
 c.beginPath();c.arc(cx,cy,49,-angle,0);c.stroke();label('x',cx+54,cy-19,gold);
 c.setLineDash([9,10]);line(px,py,gx,py,blue,2.6);line(gx,py,gx,cy,gold,2.6);c.setLineDash([]);
 c.strokeStyle=gold;c.lineWidth=5;c.beginPath();
 for(let j=0;j<=256;j++){
  const t=j/256;
  c.lineTo(start+span*t,cy-radius*Math.sin(t*tau)+(r()-.5)*1.3)
 }
 c.stroke();
 for(const x of [px,gx]){
  c.fillStyle=chalk;c.beginPath();c.arc(x,py,7,0,tau);c.fill()
 }
 label('P',px+11,py-12);label('sin x',365,cy-30,blue,29);
 label('1',start-28,cy-radius+9);label('−1',start-53,cy+radius+10);
 label('x',gx-7,cy+42,gold);
 for(let j=1;j<=4;j++){
  const x=start+j*span/4;
  line(x,cy-5,x,cy+6);label(['π/2','π','3π/2','2π'][j-1],x-[19,8,28,16][j-1],cy+42)
 }
 // 让粉笔线条露出少量板面颗粒。
 c.globalCompositeOperation='destination-out';
 for(let j=0;j<13000;j++){
  c.globalAlpha=.1+.6*r();c.fillRect(r()*1440,r()*464,1+2*r(),1.2)
 }
 c.restore()
}
