// 全屏与截图。
$('#expand').onclick=async()=>{
 try{
  if(document.fullscreenElement)return await document.exitFullscreen();
  await document.documentElement.requestFullscreen()
 }catch{toast('当前窗口不支持全屏，可使用浏览器的全屏菜单');return}
 // 只在主动全屏后申请。无法锁定方向时继续使用横向画布。
 if(!phoneLandscape||!document.fullscreenElement||!screen.orientation?.lock)return;
 try{
  await screen.orientation.lock('landscape');
  const unlock=()=>screen.orientation.unlock();
  if(document.fullscreenElement)document.addEventListener('fullscreenchange',unlock,{once:true});
  else unlock()
 }catch{}
};
function capture(){
 render();
 const output=document.createElement('canvas');output.width=canvas.width;output.height=canvas.height;
 const ctx=output.getContext('2d'),gradient=ctx.createLinearGradient(0,0,0,output.height);
 gradient.addColorStop(0,'#bdd9e1');gradient.addColorStop(.53,'#ebefec');gradient.addColorStop(1,'#eaedea');
 ctx.fillStyle=gradient;ctx.fillRect(0,0,output.width,output.height);
 ctx.drawImage(canvas,0,0);output.toBlob(blob=>{
  if(!blob)return toast('未能保存，请重试');
  const a=document.createElement('a');a.href=URL.createObjectURL(blob);a.download='聊城一中老校区-'+(Zhu.inView()?$('#roomName').textContent:study?study.name:placeBook.get(selected)?.name??'全校鸟瞰')+'-'+['晴日','夕照','白模'][seasonLight]+'.png';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),3300)
 },'image/png')
}
$('#shot').onclick=capture;
