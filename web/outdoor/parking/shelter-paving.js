// 停车棚内部铺地。
function paveEastShelter({x,z,len,span,roadZ,roadWidth,front}){
 // 路面在棚檐外连续铺到楼间。细缝画在地面材质上，避免远处密集线条闪动。
 const paving=graphic(1024,1024,(ctx,W,H)=>{
  const w=W/8,h=H/12;
  ctx.fillStyle='#bfc2be';ctx.fillRect(0,0,W,H);
  for(let i=0;i<8;i++)for(let j=0;j<12;j++){
   const n=Math.floor(rnd(0,6));
   ctx.fillStyle='rgb('+(219+n)+','+(217+n)+','+(210+n)+')';
   ctx.fillRect(i*w+.7,j*h+.7,w-1.4,h-1.4);
  }
  for(let k=0;k<19000;k++){
   ctx.fillStyle=k%2?'#77756819':'#fff9eb22';
   ctx.fillRect(rnd(0,W),rnd(0,H),rnd(.4,2.5),rnd(.4,2.5))
  }
  // 02:02 路中比两侧干净。磨痕只画进已有纹理，避免碎几何闪烁。
  const patina=ctx.createLinearGradient(0,0,0,H);
  patina.addColorStop(0,'#68513166');patina.addColorStop(.062,'#88705019');
  patina.addColorStop(.42,'#a8957910');patina.addColorStop(.93,'#80664a20');
  patina.addColorStop(1,'#59463155');ctx.fillStyle=patina;ctx.fillRect(0,0,W,H);
  const wear=motifSeed(20200202);
  for(let i=0;i<860;i++){
   const edge=wear()**4*H/2;
   ctx.fillStyle=i%3?'#76604b3a':'#69482f70';
   ctx.fillRect(wear()*W,i%2?edge:H-edge,1+wear()*6,1+wear()*3)
  }
 });
 paving.wrapS=paving.wrapT=T.RepeatWrapping;
 paving.repeat.set(139/7.2,1);
 const lane=new T.Mesh(new T.PlaneGeometry(139,roadWidth),new T.MeshLambertMaterial({map:paving}));
 lane.rotation.x=-pi/2;lane.position.set(75,.062,roadZ);lane.receiveShadow=true;scene.add(lane);
 for(let xx of [47,78,105,126]){
  pad(xx,front+1.3,.43,.8,mute,.067);
  for(let k=-3;k<=3;k++)pad(xx+.045*k,front+1.3,.021,.7,slate,.071)
 }
 pad(x,z,len+1.6,span+.08,0xb0b6b3,.084);
 box(x,.065,front,len+1.62,.046,.079,trim);
 footprints.push([x,z,len,span,true]);
}
