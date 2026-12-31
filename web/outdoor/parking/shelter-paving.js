// 停车棚内部铺地。
function paveEastShelter({x,z,len,span,roadZ,roadWidth,front}){
 // 路面在棚檐外连续铺到楼间。细缝画在地面材质上，避免远处密集线条闪动。
 const paving=graphic(1024,1024,(ctx,W,H)=>{
  const w=W/8,h=H/12;
  ctx.fillStyle='#8c8a83';ctx.fillRect(0,0,W,H);
  for(let i=0;i<8;i++)for(let j=0;j<12;j++){
   const n=Math.floor(rnd(0,6));
   ctx.fillStyle='rgb('+(198+n*3)+','+(193+n*3)+','+(182+n*3)+')';
   ctx.fillRect(i*w+1.12,j*h+1.12,w-2.24,h-2.24);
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
  // 缝边积泥、磨光的行车带和散落叶屑。各自使用局部种子，不扰动路边绿化。
  for(let i=0;i<245;i++){
   const x=wear()*W,y=wear()*H,r=12+wear()*79;
   const stain=ctx.createRadialGradient(x,y,1,x,y,r);
   stain.addColorStop(0,i%3?'#49362620':'#fffad520');
   stain.addColorStop(1,'#7c5f3400');
   ctx.fillStyle=stain;ctx.fillRect(x-r,y-r,r*2,r*2)
  }
  for(let j=0;j<2;j++){
   const y=H*(.347+j*.31);
   const rut=ctx.createLinearGradient(0,y-63,0,y+63);
   for(const [t,c] of [[0,'#554e3f00'],[.43,'#564b3928'],[.74,'#483b2d15'],[1,'#554e3f00']])rut.addColorStop(t,c);
   ctx.fillStyle=rut;ctx.fillRect(0,y-63,W,126)
  }
  for(let i=0;i<18;i++){
   let x=(1+Math.floor(wear()*6))*w,y=wear()>.5?0:H,dir=y?-1:1;
   ctx.strokeStyle='#594b3b69';ctx.lineWidth=.77;ctx.beginPath();ctx.moveTo(x,y);
   for(let k=0;k<12;k++){x+=wear()*14-7;y+=dir*(2+wear()*6);ctx.lineTo(x,y)}
   ctx.stroke()
  }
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
 pad(x,z,len+1.6,span+.08,0x918980,.084);
 box(x,.065,front,len+1.62,.046,.079,trim);
 footprints.push([x,z,len,span,true]);
}
