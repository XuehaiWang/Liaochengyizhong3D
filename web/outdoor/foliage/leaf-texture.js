/* 每簇树叶共用一种枝叶图样和交错叶丛，CPU 不需逐片建叶。 */
function foliageTexture(k){
 const r=motifSeed(424+k);
 const tex=graphic(512,512,(ctx,w,h)=>{
  const spray=(px,py,a,len,level)=>{
   const dx=Math.sin(a),dy=-Math.cos(a),x=px+dx*len,y=py+dy*len;
   ctx.beginPath();ctx.moveTo(px,py);ctx.lineTo(x,y);ctx.strokeStyle='#686146';ctx.lineWidth=.89+level*.34;ctx.stroke();
   if(level>0){
    for(let i=-1;i<=1;i++)spray(x-dx*(i?.21:0)*len,y-dy*(i?.21:0)*len,a+i*(.44+.86*r())+(r()-.5)*.55,len*(.58+.25*r()),level-1)
   }else{
    const group=.91+.31*r()-.28*(y/512);
    for(let j=0;j<23;j++){
     const t=r()*Math.PI*2,d=32*Math.sqrt(r()),u=x+Math.sin(t)*d,v=y+Math.cos(t)*d;
     const top=group*(1.13+.48*r()-d*.011);
     ctx.fillStyle='rgb('+Math.min(255,top*215)+','+Math.min(255,top*236)+','+Math.min(255,top*195)+')';
     ctx.beginPath();ctx.ellipse(u,v,2.8+r()*2.6,5.4+r()*4.6,t+.3,0,Math.PI*2);ctx.fill()
    }
   }
  };
  for(let i=0;i<13;i++)spray(256,264,i*Math.PI*2/13,53+r()*35,3);
 });
 tex.anisotropy=2;
 return tex
}
