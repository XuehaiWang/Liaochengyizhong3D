// 在 Three.js 之前只预取出生点所需的精模。其余区域沿用按距离加载。
const arrival=(()=>{
 const find=id=>document.querySelector('#'+id);
 const cover=find('arrival'),app=find('campusApp'),meter=find('gateMeter');
 const status=find('gateStatus'),bytes=find('gateBytes'),retry=find('gateRetry');
 const arc=find('gateArc'),tip=find('gateTip'),value=find('gateValue');
 const key=location.hash.slice(1);
 const west=['','walk','gate','westgate','guard','plaques','window','duty','schoolwall','tsinghua'];
 const [x,y,z]=key.startsWith('look=')?key.slice(5).split(',').map(Number):[];
 const north=['forecourt','globe','garden','parking','shelter','baywest','entries','link','underlink','eastbay'].includes(key);
 const id=north?'north':'westgate',region=north?'北院':'西门';
 if(north)meter.setAttribute('aria-label','北院加载进度');
 let active=north||west.includes(key)||Math.hypot(x+45,y-3,z)<136;
 let pending,finishing=false,failed=false,last=-1,entered;
 const ready=new Promise(resolve=>{entered=resolve});
 function reveal(){
  cover.hidden=true;app.inert=false;active=false;entered()
 }
 function paint(percent,label,detail=''){
  if(!active||failed)return;
  const n=Math.floor(percent);
  if(last!==n){
   last=n;
   value.textContent=String(n);
   meter.setAttribute('aria-valuenow',String(n));
   arc.setAttribute('stroke-dashoffset',String(100-n));
   tip.style.transform='rotate('+n*3.6+'deg)'
  }
  if(status.textContent!==label)status.textContent=label;
  if(bytes.textContent!==detail)bytes.textContent=detail
 }
 const mb=n=>(n/1e6).toFixed(2);
 // 各阶段占固定区间，区间内只按字节数或实际完成的贴图数推进。
 function progress(stage,done,total){
  if(!active)return;
  switch(stage){
   case 'network':case 'cache':case 'raw':
    paint(78*done/total,stage==='cache'?'读取'+region+'缓存':stage==='raw'?'加载原始模型':'下载'+region+'模型',mb(done)+' / '+mb(total)+' MB');break;
   case 'offline':paint(0,'读取离线模型');break;
   case 'decode':paint(78+13*done/total,done===total?'校验'+region+'模型':'解压'+region+'模型');break;
   case 'model':paint(92,'装配'+region+'模型');break;
   case 'texture':paint(92+6*done/total,'载入砖瓦与牌匾',done+' / '+total+' 张贴图');break;
   case 'compile':paint(98,'准备光照与材质');break;
   case 'detail':paint(98,'载入西门近景');break;
   case 'draw':paint(99,'绘制'+region);break;
  }
 }
 function fail(message){
  if(!active||failed)return;
  failed=true;
  status.textContent=message;bytes.textContent='';
  retry.hidden=false;retry.onclick=()=>location.reload()
 }
 function drawn(){
  if(!active||finishing||failed)return;
  finishing=true;
  // 先提交完整场景，再在下一个绘制周期撤下遮罩。减少动态效果时跳过渐隐。
  requestAnimationFrame(()=>{
   if(failed)return;
   paint(100,region+'已就绪');
   if(!cover.animate||matchMedia('(prefers-reduced-motion: reduce)').matches){reveal();return}
   cover.animate([{opacity:1},{opacity:0}],{duration:300,easing:'ease-out',fill:'forwards'}).finished.then(reveal,reveal)
  })
 }
 if(active){
  window.addEventListener('error',e=>{
   if(e.target?.tagName==='SCRIPT'||e.message)fail('校园启动失败，请重试')
  },true);
  pending=loadModelData(id,progress);
  // 下载可能在场景代码执行前失败，错误由取走这份 Promise 的加载器处理。
  pending.catch(()=>{})
 }else reveal();
 return {
  ready,north,id,skip:reveal,get active(){return active},
  take(){const data=pending;pending=null;return data},
  progress,fail,drawn
 }
})();
