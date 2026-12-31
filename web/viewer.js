// 启动漫游。所有输入、机位和绘制函数注册后再启动首帧。
const walkView=createWalkView();
window.addEventListener('resize',resize);
window.visualViewport?.addEventListener('resize',resize);
window.visualViewport?.addEventListener('scroll',fitViewport);
startPreparation();
resize();if(!arrival.active)render()
requestAnimationFrame(frame);

// 从西门或北院进入时优先加载首屏精模。直达教室仍立即初始化。
if(arrival.active)arrival.ready.then(()=>{changed=true;Zhu.init()});else Zhu.init();
if(location.hash)openView();
else{
 jump(0,true);
 if(!$('#radar').classList.contains('mini'))$('#minimap').click()
}
