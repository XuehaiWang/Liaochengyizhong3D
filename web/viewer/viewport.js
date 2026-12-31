// 视口大小和分辨率。
// 嵌入式浏览器缩放后，可见区域可能小于布局视口。相机、控件和触点共用可见范围。
function fitViewport(){
 const viewport=window.visualViewport;
 document.body.style.transform=viewport&&(viewport.offsetLeft||viewport.offsetTop||viewport.width<innerWidth-.75||viewport.height<innerHeight-.75)?'translate('+viewport.offsetLeft+'px,'+viewport.offsetTop+'px)':'';
}
function resize(){
 const viewport=window.visualViewport;
 ow=Math.max(1,Math.round(viewport?.width||innerWidth));oh=Math.max(1,Math.round(viewport?.height||innerHeight));
 const fitted=viewport&&(viewport.width<innerWidth-.75||viewport.height<innerHeight-.75);
 document.body.style.width=fitted?'calc(100vw * '+(viewport.width/innerWidth)+')':'';
 document.body.style.height=fitted?'calc(100dvh * '+(viewport.height/innerHeight)+')':'';
 document.body.style.setProperty('--visibleHeight',fitted?oh+'px':'100dvh');fitViewport();
 renderer.setPixelRatio(Math.min(devicePixelRatio,coarse?1.7:2,Math.sqrt(5.2e6/(ow*oh))));
 renderer.setSize(ow,oh,false);if(atHome)home();else setFov();changed=true
}
