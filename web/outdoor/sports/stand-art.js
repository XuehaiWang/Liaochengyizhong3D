// 日常运动主题原创画面。底图与上方电子条屏互相独立，不固定任何一届运动会。
function drawStandBackdrop(c,w,h){
 const rand=motifSeed(1998);
 c.scale(w/1920,h/510);
 const sky=c.createLinearGradient(0,0,0,445);
 for(const [t,color] of [[0,'#75b7c7'],[.4,'#dbdfcd'],[.78,'#f4dfb6'],[1,'#ffa664']])sky.addColorStop(t,color);
 c.fillStyle=sky;c.fillRect(0,0,1920,510);
 function shape(fill,path){
  c.fillStyle=fill;c.fill(new Path2D(path))
 }
 function circle(x,y,r,color){
  c.beginPath();c.arc(x,y,r,0,tau);c.fillStyle=color;c.fill()
 }
 // 日出与水岸由三层远丘相叠，飘带向运动者的朝向拔起。
 circle(1393,241,199,'#f6dfaf');
 circle(1393,241,176,'#ed8651');
 for(let i=0;i<3;i++){
  c.beginPath();c.moveTo(0,510);
  for(let x=0;x<=1920;x+=12){
   const y=305+i*39+43*Math.sin(x*.0063+2*i)+14*Math.cos(x*.018-i)+rand()*8;
   c.lineTo(x,y)
  }
  c.lineTo(1920,510);c.fillStyle=['#9cbbab','#428c91','#14677a'][i];c.fill()
 }
 shape('#eaa442','M0 332Q480 512 1050 399T1920 201V510H0Z');
 shape('#cb5538','M0 351Q504 542 1110 408T1920 263V510H0Z');
 shape('#923846','M0 395Q661 574 1180 441T1920 316V510H0Z');
 shape('#143f56','M500 510C1010 508 1460 330 1920 379V510Z');
 for(let i=0;i<4;i++){
  c.strokeStyle='#f6d9ad';c.lineWidth=2.1;
  c.beginPath();c.moveTo(670+163*i,514);
  c.bezierCurveTo(1240+84*i,454,1440+69*i,348+39*i,1925,393+32*i);c.stroke()
 }
 // 冲刺人形，俯身、摆臂和蹬地腿以弧线收笔。
 const ink='#133b50',light='#fff1cf';
 c.save();c.translate(57,-9);
 shape(ink,'M1319 228Q1370 233 1405 247L1457 200L1450 181Q1463 176 1482 199L1472 217L1424 275Q1411 284 1395 280L1324 264Z');
 shape(ink,'M1249 289Q1283 314 1278 343L1194 396Q1182 404 1157 398L1049 371L1020 386L1003 384Q1005 372 1034 343L1057 352L1162 358L1228 292Z');
 shape(light,'M1228 260Q1266 183 1325 172L1345 152L1376 170L1361 194Q1350 236 1307 263L1294 295L1237 282Z');
 shape(light,'M1325 178Q1286 160 1247 156L1170 196L1145 194L1127 209L1165 219L1251 188L1292 213Z');
 shape(light,'M1332 149Q1323 118 1348 104Q1379 90 1391 118L1387 143L1373 162L1358 162Z');
 shape(light,'M1229 258L1269 264Q1292 264 1319 274L1398 296Q1418 303 1405 333L1348 438L1370 460L1315 454L1319 437L1351 338L1236 322Q1201 306 1229 258Z');
 shape(ink,'M1228 249L1300 275L1345 282L1322 335L1236 322Q1194 311 1228 249Z');
 c.restore();
 c.textAlign='center';c.textBaseline='middle';c.fillStyle=ink;
 c.font='bold 32px "Microsoft YaHei",sans-serif';
 c.fillText('聊 城 一 中   ·   阳 光 体 育',584,95);
 c.save();c.transform(1,0,-.125,1,32,0);
 c.font='900 164px "STXingkai","FZShuTi","Microsoft YaHei",sans-serif';
 c.fillText('向阳奔跑',584,220);c.restore();
 for(const x of [235,847])c.fillRect(x,93,86,2);
 // 幕布接片与轻褪色，纯图形保留高清边缘。
 for(let x=0;x<1920;x++){
  const a=.029+.021*Math.cos(x*.099+Math.sin(x*.21))+.022*rand();
  c.fillStyle='rgba(34,31,28,'+a+')';c.fillRect(x,0,1,510)
 }
 for(let x=0;x<=1920;x+=320){
  c.fillStyle='#28293417';c.fillRect(x,0,1.8,510);
  c.fillStyle='#fff1ce40';c.fillRect(x+2,0,1,510)
 }
 const shade=c.createLinearGradient(0,0,0,510);
 for(const [t,color] of [[0,'#121b2c66'],[.27,'#17293c14'],[.81,'#17293c0d'],[1,'#17293c53']])shade.addColorStop(t,color);
 c.fillStyle=shade;c.fillRect(0,0,1920,510)
}

function drawStandDisplay(c,w,h){
 c.fillStyle='#1d171d';c.fillRect(0,0,w,h);
 c.textAlign='center';c.textBaseline='middle';c.font='bold 144px "Microsoft YaHei",sans-serif';
 c.fillStyle='#ff4841';c.shadowColor='#ea2333';c.shadowBlur=13;
 const title=[...'山东省聊城第一中学　阳光体育'];
 title.forEach((s,i)=>c.fillText(s,w/2+(i-(title.length-1)*.5)*238,h*.543));
 c.shadowBlur=0;c.fillStyle='#190f1973';
 for(let i=0;i<w;i+=5)c.fillRect(i,0,1,h);
 for(let i=0;i<h;i+=5)c.fillRect(0,i,w,1);
 for(let i=0;i<w;i+=256)c.fillRect(i,0,2,h)
}

function addStandGraphics(group){
 for(const [name,width,height,y,z,texture] of [
  ['SportsMural',16.69,4.4,5.427,stadiumPlan.curtain,graphic(3840,1020,drawStandBackdrop)],
  ['StandLED',18.55,.921,8.237,.789,graphic(3840,192,drawStandDisplay)]
 ]){
  const mat=new T.MeshBasicMaterial({map:texture,toneMapped:false});
  mat.onBeforeCompile=s=>{
   Object.assign(s.uniforms,styleUniforms);
   s.fragmentShader='uniform float modelStudy;\n'+s.fragmentShader.replace('#include <map_fragment>',
    '#include <map_fragment>\n diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.564),modelStudy);')
  };
  const plane=new T.Mesh(new T.PlaneGeometry(width,height),mat);
  plane.name=name;plane.position.set(0,y,z);plane.rotation.y=pi;
  group.add(plane)
 }
}
