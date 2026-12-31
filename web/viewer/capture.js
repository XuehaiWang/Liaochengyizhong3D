// 全屏与截图。
$('#expand').onclick=async()=>{
 try{if(document.fullscreenElement)await document.exitFullscreen();else await document.documentElement.requestFullscreen()}
 catch{toast('当前窗口不支持全屏，可使用浏览器的全屏菜单')}
};
function capture(){
 render();
 const output=document.createElement('canvas');output.width=canvas.width;output.height=canvas.height;
 const ctx=output.getContext('2d'),gradient=ctx.createLinearGradient(0,0,0,output.height);
 gradient.addColorStop(0,'#bdd9e1');gradient.addColorStop(.53,'#ebefec');gradient.addColorStop(1,'#eaedea');
 ctx.fillStyle=gradient;ctx.fillRect(0,0,output.width,output.height);
 ctx.drawImage(canvas,0,0);output.toBlob(blob=>{
  if(!blob)return toast('未能保存，请重试');
  const a=document.createElement('a');a.href=URL.createObjectURL(blob);a.download='聊城一中老校区-'+(Zhu.inView()?$('#roomName').textContent:study?study.name:selected>=0?points[selected][0]:'全校鸟瞰')+'-'+['晴日','夕照','白模'][seasonLight]+'.png';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),3300)
 },'image/png')
}
$('#shot').onclick=capture;
