/* 分叉和叶片只在初始化时绘制一次。树、灌木和远景共用四套轮廓。
   每片叶沿小枝生长，枝梢间保留天光，控制缩小后透明度测试造成的空洞。 */
function foliageTexture(k){
 const r=motifSeed(424+k);
 const tex=graphic(512,512,ctx=>{
  ctx.lineCap='round';
  function tuft(x,y,a){
   const tone=.76+.46*r()-.17*(y/512),size=.8+.34*r();
   for(let i=0;i<11;i++){
    const dir=a+(r()-.5)*5.8,t=dir+.86*(r()-.5),d=30*Math.sqrt(r());
    const u=x+Math.sin(dir)*d,v=y-Math.cos(dir)*d;
    const L=(6+r()*6)*size,W=L*(.39+.20*r()+.03*k);
    const f=tone*(.74+.73*r()-.006*d);
    ctx.fillStyle='rgb('+f*231+','+f*247+','+f*208+')';
    const dx=Math.sin(t)*L,dy=-Math.cos(t)*L,bx=Math.cos(t)*W,by=Math.sin(t)*W;
    ctx.beginPath();ctx.moveTo(u-dx,v-dy);
    ctx.bezierCurveTo(u-dx+bx,v-dy+by,u+1.6*bx,v+1.6*by,u+dx,v+dy);
    ctx.quadraticCurveTo(u-1.85*bx,v-1.85*by,u-dx,v-dy);ctx.fill()
   }
  }
  function spray(px,py,a,len,level){
   const dx=Math.sin(a)*len,dy=-Math.cos(a)*len,x=px+dx,y=py+dy;
   ctx.beginPath();ctx.moveTo(px,py);ctx.quadraticCurveTo(px+dx*.54+dy*.09,py+dy*.54-dx*.09,x,y);
   ctx.strokeStyle=level>1?'#999568':'#a8b16b';ctx.lineWidth=.91+level*.33;ctx.stroke();
   if(level===0){tuft(x,y,a);return}
   for(let i=-1;i<=1;i++){
    const offset=i?.24+.23*r():0;
    spray(x-dx*offset,y-dy*offset,a+i*(.51+.68*r())+(r()-.5)*.46,len*(.59+.175*r()),level-1)
   }
  }
  for(let i=0;i<7;i++){
   const a=(i+.45*r())*tau/7;
   spray(227+r()*58,226+r()*60,a,48+r()*33,3)
  }
 });
 tex.anisotropy=2;
 return tex
}
