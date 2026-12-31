// 板书等比居中后，擦痕与粉笔灰需在画布边缘自然消退。
function fadeChalkEdges(c,w,h){
 c.save();
 c.globalCompositeOperation='destination-out';
 for(const [dx,dy] of [[w,0],[0,h]]){
  const mask=c.createLinearGradient(0,0,dx,dy),edge=36/(dx+dy);
  mask.addColorStop(0,'black');mask.addColorStop(edge,'transparent');
  mask.addColorStop(1-edge,'transparent');mask.addColorStop(1,'black');
  c.fillStyle=mask;c.fillRect(0,0,w,h)
 }
 c.restore()
}

function paintClassroomBoards(c,w){
 c.save();
 const r=motifSeed(116);
 c.fillStyle='#e6f2d4';
 for(let i=0;i<9100;i++){c.globalAlpha=r()*.22;c.fillRect(r()*w,r()*510,1+r()*6,1)}
 c.globalAlpha=.95;
 c.font='54px "Kaiti SC","KaiTi",serif';c.fillText('正弦函数的图像与性质',54,86);
 c.font='italic 56px Georgia,serif';c.fillStyle='#ffce84';c.fillText('y = sin x',60,184);
 c.font='45px "Kaiti SC","KaiTi",serif';
 c.fillStyle='#e6f2d4';c.fillText('值域',62,293);c.fillText('最小正周期',62,395);
 c.font='45px Georgia,serif';c.fillStyle='#a3dfde';
 c.fillText('[ −1, 1 ]',324,293);c.fillText('2π',324,395);
 lessonGraph(c,710,250,590,137,'#d8e4d4','#ffce84');
 c.fillStyle='#e6f2d4';c.font='italic 39px Georgia,serif';
 c.fillText('O',665,297);c.fillText('x',1352,262);c.fillText('y',672,75);
 c.textAlign='right';c.fillText('1',688,127);c.fillText('−1',688,401);
 c.textAlign='center';
 c.fillText('π/2',857.5,299);c.fillText('π',1005,225);
 c.fillText('3π/2',1152.5,225);c.fillText('2π',1300,299);
 c.restore();
 fadeChalkEdges(c,w,510);
 c.translate(0,542);rearChalk(c);
 fadeChalkEdges(c,w,464)
}
