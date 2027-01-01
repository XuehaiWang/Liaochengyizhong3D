// 地理园景观。
function geographyGarden(){
 gardenApproaches();
 const {x:cx,z:cz,start:a0,end:a1,inner:ri,outer:ro,globe:[X,Z],pavilion:[px,pz]}=northPlan.grove;
 const aged=0x99513c,board=0xb6714c;
 const loc=(a,r)=>[cx+r*Math.cos(a),cz+r*Math.sin(a)];
 // 木撑内外缘不等宽。按精模的梯形断面逐层缩短，让人能从两支撑中间起跳。
 function knee(point,width,low,high,inner0,inner1,outer0,outer1){
  for(let i=0;i<6;i++){
   const t=i/6,T=(i+1)/6;
   flatRail(...point(mix(inner0,inner1,T)),...point(mix(outer0,outer1,t)),width,
    mix(low,high,T),mix(low,high,t))
  }
 }
 const edge=westGarage.gardenEdge;
 bed((edge-8.9)/2,30,-8.9-edge,38.1);
 avenue(edge+.63,13.74,edge+.63,43,6,8.1,2.65,.16,3.86);avenue(-36,46,-16,46,5,7,2.2);
 for(let [x,z] of [[-12,14],[-13,21],[-11,37],[-11,44],[-29,13],[-35,19]])tree(x,z,8,2.35);
 // A 00:30 的浅色曲径有深色收边，绕过地球仪圆台后接入方亭铺地。
 const paths=geographyPaths;
 const border=paths.flatMap(([w,path])=>ribbonVertices(path,w+2*gardenRim,.174,false,.009));
 faces(paths.flatMap(([w,path])=>ribbonVertices(path,w,.186,false,.174)),0xe3ddce).castShadow=false;
 pathRibbon([[-19.59,19.86],[-25,18.5],[-29,20],[-32,26],[-35,29]],1.12,.179,stone);
 pad(-19,38.47,9.36,6.86,0xe3ddce,.193);
 for(let i=0;i<=11;i++)pad(-23.6+i*.82,38.47,.028,6.83,trim,.2);
 for(let i=0;i<9;i++)pad(-19,35.15+i*.82,9.36,.028,trim,.201);
 const wear=motifSeed(190430);
 const arc=Array.from({length:14},(_,i)=>loc(mix(a0,a1,i/13),5.65));
 faces(border.concat(ribbonVertices(arc,2.68,.204)),slate).castShadow=false;
 pathRibbon(arc,2.37,.223,0xe0c4a6);
 for(let i=0;i<=27;i++){
  let a=mix(a1+.09,a0+tau-.11,i/27);
  const [x,z]=loc(a,5.65+(wear()-.5)*.076);
  const tilt=-a+(wear()-.5)*.037;
  pad(x,z,1.048,.392,0x665f52,.201,tilt);
  pad(x,z,1.005+wear()*.026,.351+wear()*.022,[0xc5bfaa,0xb2ac9c,0xbdb9ad][i%3],.23+wear()*.006,tilt)
 }
 for(let i=0;i<=7;i++){
  const a=mix(a0,a1,i/7),inner=loc(a,ri),outer=loc(a,ro);
  for(const p of [inner,outer]){woodPost(...p,2.74,.105,aged,board,0xaca897);ao(...p,1.49,1.49,.23)}
  strip(...inner,...outer,.155,.139,2.773,aged);
  flatRail(...inner,...outer,.155,2.843,2.703);
  for(const side of [-1,1])knee(u=>loc(a,5.64+side*u),.124,2.24,2.707,.826,.392,.915,.559);
  if(i<7&&i!==2&&i!==5)gardenBench(...outer,...loc(a+(a1-a0)/7,ro),-1,aged,board)
 }
 for(let r of [ri,ro]){
  const pts=Array.from({length:49},(_,i)=>loc(mix(a0,a1,i/48),r));
  chain(pts,.18,.26,2.94,aged);
  for(let i=0;i<pts.length-1;i++)flatRail(...pts[i],...pts[i+1],.18,3.07,2.81)
 }
 for(let j=0;j<=49;j++){
  let a=mix(a0-.03,a1+.03,j/49);
  strip(...loc(a,4.17),...loc(a,7.14),.112,.22,3.14,[board,0x99553e,0xb47556,board][Math.floor(wear()*4)]);
  flatRail(...loc(a,4.129),...loc(a,7.181),.112,3.25,3.03)
 }
 for(let [dx,dz,h,r] of northPlan.grove.stones){
  proxyMeshes.north.push(crag(cx+dx,cz+dz,h,r,0x535d5a));
  forbid(cx+dx,cz+dz,1.53*r,1.53*r,false,.15+h)
 }
 for(let j=0;j<19;j++){
  let a=j*2.4,[x,z]=loc(a,rnd(1.6,3.49));
  batch('leaf'+j%4,x,.47,z,.62,rnd(.36,.73),.72,j%2?0x749774:0x88aa7c,a)
 }
 for(let i=0;i<17;i++){
  const a=mix(3.83,4.84,i/16),[x,z]=loc(a,7.3);
  batch('leaf2',x,.68,z,1.42,.68,.81,0x648369,-a)
 }
 // 小亭及两处方形树池
 for(let dx of [-1.5,1.5])for(let dz of [-1.5,1.5]){
  woodPost(px+dx,pz+dz,3,.12,aged,board,0xaca897);
  ao(px+dx,pz+dz,1.74,1.74,.361)
 }
 box(px,.25,pz,4.03,.21,4.03,stone);box(px,3.19,pz,3.81,.28,3.81,aged);
 forbid(px,pz,3.81,3.81,false,3.33,3.05);
 for(const side of [-1,1]){
  forbid(px+side*1.5,pz,.185,3.56,false,3.06,2.89);
  forbid(px,pz+side*1.5,3.56,.185,false,3.06,2.89);
  for(const end of [-1,1]){
   knee(u=>[px+end*u,pz+side*1.5],.12,2.45,2.915,1.38,.91,1.49,1.12);
   knee(u=>[px+side*1.5,pz+end*u],.12,2.45,2.915,1.38,.91,1.49,1.12)
  }
  for(const [r,len,w,low,high] of [[2.371,4.83,.09,3.2535,3.3165],[2.301,4.69,.09,3.1855,3.2485]]){
   forbid(px,pz+side*r,len,w,false,high,low);
   forbid(px+side*r,pz,w,len,false,high,low)
  }
  for(let i=-7;i<=7;i++){
   forbid(px+i*.274,pz+side*2.114,.102,.425,false,3.281,3.147);
   forbid(px+side*2.114,pz+i*.274,.425,.102,false,3.281,3.147)
  }
 }
 hip(px,pz,3.31,4.82,4.82,1.31,.13,.13,0xce7862,.05);
 // 四面按 PavilionTiles 的 13 行瓦向上收分，檐外和瓦顶上方均保留净空。
 for(let j=0;j<13;j++){
  const t=j/13,w=2*(2.425-2.345*t);
  forbid(px,pz,w,w,false,3.391+1.31*t,3.241)
 }
 forbidRound(px,pz,.223,4.84,4.535);
 for(let x of [-16.6,-22.5]){
  pad(x,41.55,2.14,1.95,slate,.24);pad(x,41.55,1.7,1.51,grass,.25);
  batch('leaf0',x,.65,41.55,.71,.7,.73,0x8da781);
 }
 // 景墙有上下两道实墙，柱间只留下照片上的窄窗。
 for(let z of [18.9,22.2,25.5]){
  box(-33,1.15,z,.32,2.2,.42,white);box(-33,2.36,z,.5,.18,.69,stone);
  forbid(-33,z,.32,.42,false,2.25);
  forbid(-33,z,.5,.69,false,2.45,2.27);
  if(z<25){
   box(-33,.53,z+1.65,.31,.84,3.3,white);box(-33,2.05,z+1.65,.31,.64,3.3,white);
   forbid(-33,z+1.65,.31,3.3,false,.95);
   forbid(-33,z+1.65,.31,3.3,false,2.37,1.73);
   box(-33,.95,z+1.65,.384,.045,2.88,0xb8b7aa);
   forbid(-33,z+1.65,.384,2.88,false,.9725,.9275);
   box(-33,.266,z+1.65,.336,.28,2.88,0xb9b5a9,0,false)
  }
 }
 // 地球仪圆台、子午圈与球轴。轴倾角和底座分层按示意处理。
 ao(X,Z,5.3,5.3,.192);
 disc(X,.245,Z,1.59,.17,0xa05445);disc(X,.332,Z,1.53,.053,0xb97666);
 disc(X,.407,Z,.66,.115,0xaca897);disc(X,.54,Z,.527,.16,slate);
 disc(X,.623,Z,.355,.055,0xaca897);cyl(X,.719,Z,.131,.174,slate);
 const planet=graphic(2048,1024,(ctx,w,h)=>{
  // 地球仪的小幅示意图，简化大洲轮廓，保留经纬网。
  const water=ctx.createLinearGradient(0,0,0,h);
  water.addColorStop(0,'#82c4d7');water.addColorStop(.42,'#2f8db3');water.addColorStop(1,'#277193');
  ctx.fillStyle=water;ctx.fillRect(0,0,w,h);ctx.scale(w/360,h/180);ctx.translate(180,90);
  function land(p,c='#98b567'){
   ctx.beginPath();
   for(let i=0;i<p.length;i++){
    const [x,y]=p[i],[X,Y]=p[(i+1)%p.length];
    const n=Math.ceil(Math.hypot(X-x,Y-y)*1.9);
    ctx.lineTo(x,-y);
    for(let j=1;j<n;j++){
     const s=j/n;
     ctx.lineTo(mix(x,X,s)+.37*Math.sin(y+j*17),-mix(y,Y,s)+.32*Math.cos(x+5*j))
    }
   }
   ctx.closePath();ctx.strokeStyle='#20677d';ctx.lineWidth=1.41;ctx.stroke();
   ctx.fillStyle=c;ctx.fill();ctx.lineWidth=.46;ctx.strokeStyle='#e7d69d';ctx.stroke();
   ctx.save();ctx.clip();
   const topography=motifSeed(918+p.length);
   for(let j=0;j<1400;j++){
    ctx.fillStyle=j%2?'#b7833b36':'#416c433f';
    ctx.fillRect(topography()*360-180,topography()*180-90,topography()*6,topography()*3)
   }
   ctx.restore()
  }
  land([[-9,36],[-6,44],[0,44],[-4,49],[10,55],[7,59],[19,70],[37,68],[49,70],[69,68],[88,77],[111,73],[116,69],[140,71],[163,69],[179,66],[164,60],[159,51],[151,58],[143,60],[135,55],[140,49],[135,44],[129,42],[129,35],[126,34],[125,38],[122,40],[120,38],[122,37],[119,35],[121,32],[121,30],[119,25],[116,23],[110,21],[109,19],[108,22],[106,21],[109,12],[104,9],[99,16],[102,2],[96,10],[91,22],[83,19],[77,8],[71,21],[59,25],[50,29],[57,21],[45,13],[36,29],[29,37],[35,42],[26,41],[21,38],[13,45],[5,43],[0,38]]);
  land([[-17,16],[-10,29],[8,37],[26,32],[34,31],[43,12],[51,11],[42,-1],[39,-14],[34,-24],[28,-34],[18,-34],[12,-16],[13,-5],[8,4],[0,5],[-8,4]]);
  land([[-167,66],[-144,69],[-120,73],[-83,72],[-94,57],[-80,52],[-70,60],[-54,49],[-66,45],[-75,36],[-82,28],[-90,30],[-96,23],[-85,21],[-79,9],[-86,12],[-111,25],[-125,44],[-134,55],[-153,59],[-165,55]]);
  land([[-80,9],[-69,12],[-50,5],[-43,-1],[-34,-7],[-46,-24],[-56,-35],[-67,-51],[-73,-55],[-72,-31],[-80,-6]]);
  land([[113,-22],[123,-15],[133,-12],[139,-18],[146,-11],[154,-28],[145,-38],[133,-32],[115,-34]]);
  land([[-53,59],[-72,79],[-38,83],[-18,77],[-32,67]],'#d5decc');
  for(let [x,z] of [[135,35],[140,39],[142,43],[46,-19],[113,0],[117,4],[123,13],[100,-1],[105,-6],[126,-6],[144,-5],[172,-42],[-3,54]])land([[x-2,z-3],[x+2,z],[x+1,z+4],[x-3,z+1]]);
  ctx.strokeStyle='#e0f9fe79';ctx.lineWidth=.3;ctx.beginPath();
  for(let j=-180;j<180;j+=15){ctx.moveTo(j,-90);ctx.lineTo(j,90)}
  for(let j=-75;j<=75;j+=15){ctx.moveTo(-180,j);ctx.lineTo(180,j)}ctx.stroke();
  weatherGlobe(ctx)
 });
 const globe=new T.Mesh(new T.SphereGeometry(.83,80,56),new T.MeshStandardMaterial({map:planet,roughness:.74,metalness:.025}));
 globe.position.set(X,1.75,Z);globe.rotation.set(0,-.82,-.39,'YXZ');
 globe.castShadow=globe.receiveShadow=true;scene.add(globe);
 const ring=draw(new T.TorusGeometry(.928,.034,7,55),0xb68e53);
 ring.position.copy(globe.position);ring.quaternion.copy(globe.quaternion);
 const pole=y=>v(0,y,0).applyQuaternion(globe.quaternion).add(globe.position).toArray();
 for(let side of [-1,1])beam(pole(.818*side),pole(.974*side),.054,slate);
 forbidRound(X,Z,.83,2.71);
 for(let z of [18,35,44.2])bench(-9.43,z,east)
}
