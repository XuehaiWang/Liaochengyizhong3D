// 同一张软影图的下方留给讲台。局部 +Z 朝画面右侧，+X 朝远端。
function lecternShade(c){
 const r=motifSeed(882),sx=334/.672,sz=800/1.61;
 c.save();
 c.beginPath();c.rect(0,0,800,334);c.clip();
 for(let j=0;j<480;j++){
  const x=r()*950-240,y=r()*334;
  c.strokeStyle=r()>.47?'#37241026':'#f5d89415';
  c.lineWidth=.4+r()*1.2;c.beginPath();c.moveTo(x,y);
  c.bezierCurveTo(x+115,y-4+r()*8,x+210,y-6+r()*12,x+244+r()*165,y+r()*4-2);c.stroke()
 }
 function shade(x,z,w,d,blur,alpha){
  c.save();c.translate(400+(z-4)*sz,167-(x-1.32)*sx);
  c.shadowColor='rgba(31,18,10,'+alpha+')';c.shadowBlur=blur;
  c.shadowOffsetX=-blur*.23;c.shadowOffsetY=blur*.22;
  c.fillStyle='#291a12';
  c.fillRect(-d*sz/2,-w*sx/2,d*sz,w*sx);c.restore()
 }
 // 尺寸来自 study.py 的底座、书本、话筒和显示器。
 shade(1.342,3.568,.175,.31,9,.97);
 shade(1.401,4.48,.215,.151,14,.98);
 shade(1.15,4.09,.22,.30,7,.82);
 shade(1.47,3.32,.213,.119,10,.95);
 shade(1.605,4.04,.015,.015,6,.86);
 c.restore()
}
