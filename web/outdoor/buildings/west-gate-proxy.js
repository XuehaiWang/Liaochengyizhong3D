// 西门精模和后备简模共用同一处路口。碰撞在页面初始化时就生效，换模不改变脚下位置。
{
 const {booth,wall,returns}=westGatePlan;
 const first=scene.children.length;
 showProxy='westgate';
 for(const footprint of [booth,wall]){
  const [a,b,c,d]=footprint;
  const x=(a+b)/2,z=(c+d)/2;
  box(x,1.36,z,b-a,2.75,d-c,footprint===wall?0x778ba3:0x8996a1);
  forbid(x,z,b-a,d-c,true,2.75)
 }
 // 两侧外墙接原校界。南段有一小段折返，北段埋入值班室背墙。
 for(const [x,lo,hi] of returns){
  box(x,.99,(lo+hi)/2,.39,2,hi-lo,plaster);
  box(x,2,(lo+hi)/2,.49,.11,hi-lo,stone);
  addBarrier(x,lo,x,hi,.61,2.055)
 }
 box(-45.45,.98,wall[3],1.08,2.04,.38,plaster);
 addBarrier(wall[1],wall[3],returns[1][0],wall[3],.55,2.04);
 westGateRoofs();
 for(const z of [-6.38,-8.07,-11.03])box(-47.19,1.69,z,.08,1.53,1.02,0x425859);
 // 西墙题字与精模取自同一组手描轮廓，加载期间与远景只绘制字面。
 const positions=[],indices=[];
 for(const [yz,triangles] of westGateLetters){
  const offset=positions.length/3;
  for(let i=0;i<yz.length;i+=2)positions.push(wall[0]-.040,yz[i]/1000,yz[i+1]/1000);
  for(const i of triangles)indices.push(offset+i)
 }
 const letters=new T.BufferGeometry();
 letters.setAttribute('position',new T.Float32BufferAttribute(positions,3));
 letters.setIndex(indices);
 const name=new T.Mesh(letters,new T.MeshBasicMaterial({color:0xffbe48}));
 name.name='westgate.letters';
 scene.add(name);
 const badgePositions=[],badgeColors=[],badgeIndices=[];
 for(const [color,xyz,triangles] of westGateBadge){
  const offset=badgePositions.length/3;
  for(let i=0;i<xyz.length;i+=3){
   badgePositions.push(wall[0]-xyz[i]/1000,xyz[i+1]/1000,xyz[i+2]/1000);
   badgeColors.push(...color)
  }
  for(const i of triangles)badgeIndices.push(offset+i)
 }
 const crest=new T.BufferGeometry();
 crest.setAttribute('position',new T.Float32BufferAttribute(badgePositions,3));
 crest.setAttribute('color',new T.Float32BufferAttribute(badgeColors,3));
 crest.setIndex(badgeIndices);
 const badge=new T.Mesh(crest,new T.MeshBasicMaterial({vertexColors:true}));
 badge.name='westgate.badge';
 scene.add(badge);
 for(const x of booth.slice(0,2)){
  cyl(x,1.38,-4.364,.148,2.73,0xa2332f);
  forbidRound(x,-4.364,.148,2.745)
 }
 for(const [lo,hi] of [[-5.81,-3.005],[3.02,4.46]]){
  const n=Math.ceil((hi-lo)/.16);
  for(let i=0;i<=n;i++)box(-46.8,.69,lo+i*(hi-lo)/n,.29,1.27,.049,slate);
  forbid(-46.8,(lo+hi)/2,.412,hi-lo,false,1.325)
 }
 // hip、pavilion 和牌面有独立网格，其余实例由 finishGeometry 登记。
 proxyMeshes.westgate.push(...scene.children.slice(first));
 showProxy=false;

 // 校门台地与横向车道齐平。植床避开门柱，牌墙前留下近看的空间。
 pad(-50.17,-9.71,6.26,10.03,stone,.039);
 pad(-50.02,10.28,6.22,11.13,stone,.039);
 for(let s of [-1,1]){
  for(let i=0;i<4;i++){
   // 南侧四根沿坡口两边后退，给从中心路右转的车道让开。
   const X=s<0?-41.15+.62*i:westGarage.axis(westGarage.mouth)+(i<2?-1:1)*(westGarage.half+.19);
   const z=s<0?-4.24:westGarage.mouth+1.02+i%2*1.62;
   cyl(X,.48,z,.099,.882,slate);
   cyl(X,.78,z,.101,.055,trim);
   forbidRound(X,z,.101,.921)
  }
 }
 // 低花台的深浅两行红叶、黄杨。圆剪灌木尽量不遮字。
 box(-48.27,.08,9.95,2.32,.226,8.68,0x878784);
 forbid(-48.27,9.95,2.32,8.68,false,.232);
 box(-48.27,.202,9.95,2.1,.059,8.46,0x615743);
 for(let j=0;j<15;j++){
  const z=6.02+j*.56;
  batch('leaf1',-47.65,.57,z,.48,.343,.53,0x6b4633,j);
  batch('leaf2',-48.67,.47,z,.445,.299,.52,0x6e8433,j)
 }
 for(const z of [6.21,10.05,13.71]){
  batch('leaf3',-48.37,.53,z,.707,.36,.72,0x514a2a);
  batch('leaf0',-48.47,.531,z,.561,.305,.557,0x626036,1.24)
 }
 // 西窗前留空，绣球压低到最下一行牌匾以下，不让树冠成为实体绿色方块。
 const bedX=-48.18;
 pad(bedX,-11.23,1.685,4.46,stone,.139);
 pad(bedX,-11.23,1.49,4.28,0x655b47,.163);
 forbid(bedX,-11.23,1.6,4.4,false,.163);
 row(bedX,-13.03,bedX,-9.43,7,(x,z,i)=>{
  const h=rnd(.196,.268),a=rnd(0,pi);
  batch('leaf'+i%4,x+.275,.377,z,.43,h,.411,0x54743d,a);
  batch('leaf'+(i+2)%4,x-.286,.34,z,.414,h*.86,.398,0x869b46,a+1.6)
 });
 for(const x of booth.slice(0,2))ao(x,-4.364,.95,.94,.049);
 for(const [x,z,w,d] of [[-46.8,-4.36,.96,5.1],[-46.8,3.74,1.02,2.65],
   [-44.67,-5.88,7.24,1.66],[-47.13,-9.65,1.64,9.73],[-47,9.48,1.58,13.18]]){
  ao(x,z,w,d,.049)
 }
 tree(-47,22,9.5,3.6);tree(-42,-19,8,3.44)
}
