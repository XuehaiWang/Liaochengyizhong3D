// 手机始终用横向画布，竖持时把整个界面顺时针旋转，触点做逆变换。
let phoneLandscape=false,sideways=false;
function playPoint(e,rect){
 return sideways
  ?{x:e.clientY-rect.top,y:rect.right-e.clientX,width:rect.height,height:rect.width}
  :{x:e.clientX-rect.left,y:e.clientY-rect.top,width:rect.width,height:rect.height}
}
// 嵌入式浏览器缩放后，可见区域可能小于布局视口。
function fitViewport(){
 const viewport=window.visualViewport,x=viewport?.offsetLeft||0,y=viewport?.offsetTop||0;
 const fitted=viewport&&(viewport.width<innerWidth-.75||viewport.height<innerHeight-.75);
 document.body.style.transform=sideways?'translate('+(x+oh)+'px,'+y+'px) rotate(90deg)':
  x||y||fitted?'translate('+x+'px,'+y+'px)':'';
}
function resize(){
 const viewport=window.visualViewport,{style,classList}=document.body;
 const w=Math.max(1,Math.round(viewport?.width||innerWidth)),h=Math.max(1,Math.round(viewport?.height||innerHeight));
 phoneLandscape=coarse&&Math.min(w,h)<=600;
 const rotate=phoneLandscape&&h>w;
 if(ow&&sideways!==rotate)stopInput();
 sideways=rotate;
 ow=sideways?h:w;oh=sideways?w:h;
 classList.toggle('phone-landscape',phoneLandscape);
 classList.toggle('sideways',sideways);
 classList.toggle('phone-compact',phoneLandscape&&ow<750);
 classList.toggle('phone-short',phoneLandscape&&oh<370);
 const fit=phoneLandscape||w<innerWidth-.75||h<innerHeight-.75;
 style.width=fit?ow+'px':'';
 style.height=fit?oh+'px':'';
 style.setProperty('--visibleWidth',ow+'px');
 style.setProperty('--visibleHeight',fit?oh+'px':'100dvh');fitViewport();
 renderer.setPixelRatio(Math.min(devicePixelRatio,coarse?1.7:2,Math.sqrt(5.2e6/(ow*oh))));
 renderer.setSize(ow,oh,false);if(atHome)home();else setFov();changed=true
}
