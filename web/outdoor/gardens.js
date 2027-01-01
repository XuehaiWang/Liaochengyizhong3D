// 园路和景观装配。
function southGarden(){
 JiulongPool.build();
 // 旧版池区在此消耗了 677 次随机数。保留后续园路与全校绿化的位置。
 for(let i=0;i<677;i++)rnd();
 for(let [x,z,w] of [[-58,116.9,14.6],[-20.75,117.62,19.2]]){
  bed(x,z,w,33.3);
  pathRibbon([[x-1,z-17.1],[x-3,z-11],[x+.66,z-4],[x+2,z+4],[x-1.26,z+10],[x+.4,z+17.2]],1.65,.187,plaster);
  for(let t of [-10,0,10])pad(x,z+t,w,1.41,plaster,.194);
  for(let j=0;j<50;j++){
   const u=x+rnd(-.43,.43)*w,v=z+rnd(-15.82,15.82);
   if(Math.abs(v-z-Math.round((v-z)/10)*10)<1.61||Math.abs(x-u)<3.3)continue;
   // 西侧矮灌木沿草地收回，不能伸入木架下通道。
   batch('leaf'+j%4,x===-58?Math.max(u,-61.98):u,.66,v,1.15,rnd(.62,1.16),1.1,j%2?0x91a584:0x779275,rnd(0,tau))
  }
 }
 for(let [x,t] of [[-54,104],[-59,111],[-54,121],[-61,129],[-25.5,104],[-22,110],[-15,106],[-14,129],[-25,123],[-23,131]])tree(x,t,rnd(5,9.5),rnd(1.7,3));
 // B 03:58 的西侧木架与 04:15 的横向园路。柱位给三条支路留出空隙。
 const {x:axis,z:center,half,run,treeX,crossings}=westArbor;
 const walk=westShelter.x;
 pad(walk,113.91,3.79,40.24,stone,.063);
 pad((walk+axis)/2,100,axis-walk+.32,4.2,stone,.075);
 for(const crossing of crossings)box((walk+axis)/2,.076,crossing,axis-walk+.11,.138,1.41,plaster,0,false);
 for(const [a,b] of [[102.03,105.72],[108.08,115.72],[118.08,125.72],[128.08,133.12]]){
  const z=(a+b)/2;
  box(treeX,.087,z,1.21,.169,b-a,plaster);
  pad(treeX,z,.995,b-a-.214,grass,.181);
  forbid(treeX,z,1.21,b-a,false,.181)
 }
 box(axis,.095,center,3.96,.19,27.98,0xb2a389);
 pad(axis,center,4,28,0xd2cec3,.21);
 for(const side of [-1,1]){
  const x=axis+side*1.35;
  row(x,102.45,x,128.95,9,(X,Z)=>{
   woodPost(X,Z,3.12);
   const from=[X,2.61,Z],to=[X-side*.57,3.197,Z];
   beam(from,to,.059,timber);
   shelterBeamSpace(from,to,.118);
   if(side===1){
    box(axis,3.136,Z,2.71,.145,.17,timber);
    forbid(axis,Z,2.71,.17,false,3.209,3.063)
   }
  });
  box(x,3.24,center,.21,.31,27.64,timber);
  forbid(x,center,.21,27.64,false,3.395,3.085)
 }
 // 檩条间距小于头宽，跳起时按下缘连续限高。
 forbid(axis,center,half*2,run*2,false,3.59,3.39);
 row(axis,center-run+.06,axis,center+run-.06,57,(x,z)=>box(x,3.49,z,half*2,.2,.117,woodTop));

 pad(-13,116.6,16.6,4.69,stone,.205);
 for(let s of [-1,1]){
  let z=116.6+s*5.85;
  for(let k of [-1,1]){
   const t=z+2.9*k;
   box(-14,1.47,t,.49,2.85,.68,white);
   forbid(-14,t,.49,.68,false,2.895);
   forbid(-14,t,.56,.734,false,.444,.0755);
   box(-14,.244,t,.54,.337,.717,0x9e9d91);
   box(-14,.418,t,.56,.052,.734,0xb5b1a3)
  }
  box(-14,2.53,z,.48,.77,5.88,white);box(-14,.52,z,.48,.85,5.88,white);
  box(-14,2.99,z,.64,.15,6.39,trim);
  forbid(-14,z,.48,5.88,false,.945);
  forbid(-14,z,.48,5.88,false,2.915,2.145);
  forbid(-14,z,.64,6.39,false,3.065,2.915);
  for(const side of [-1,1]){
   box(-14+side*.241,.221,z,.015,.162,5.2,0xb7b6a7,0,false);
   box(-14+side*.248,.931,z,.064,.037,5.17,0xb2afa2,0,false)
  }
 }
 for(let x of [-14.76,-13.24]){
  box(x,2.99,116.6,.2,.21,6.97,timber);
  forbid(x,116.6,.2,6.97,false,3.095,2.885)
 }
 forbid(-14,116.6,2.58,6.13,false,3.24,3.10);
 row(-14,113.6,-14,119.6,16,(x,z)=>box(x,3.17,z,2.58,.14,.13,woodTop))
}
