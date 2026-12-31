// 圆梦楼天井。保留原来的五级弧形台阶，端头按西侧通道与南北两翼的边界收口。
// 铺地、绿化和踏步按原示意修正，西侧通道与天井之间仍保留室内模型的边界。
const yuanSteps={x:sitePlan.yuanW[1],z:(sitePlan.yuanN[3]+sitePlan.yuanS[2])/2,
 radius:3.04,aspect:1.07,tread:.48,rise:.106,count:5};
const yuanPath=[[-46.31,74.85],[-43,75.74],[-38,73.69],[-34,73.68],[-29,75.68],[-25,74.78],[-18.62,74.7]];
function yuanCourtyard(){
 const t=yuanSteps,east=sitePlan.yuanE[0],north=sitePlan.yuanN[3],south=sitePlan.yuanS[2];
 pad((t.x+east)/2,t.z,east-t.x,south-north,0x9eb397,.101);
 pathRibbon(yuanPath,1.22,.117,0x919b93);
 pathRibbon(yuanPath,1.02,.129,0xe3ddce);
 for(let j=0;j<t.count;j++){
  const arc=[],r=t.radius-t.tread*j;
  for(let k=0;k<=32;k++){
   const a=(k/32-.5)*pi;
   arc.push([t.x+r*Math.cos(a),t.z+t.aspect*r*Math.sin(a)])
  }
  const y=.109+(j+1)*t.rise;
  slab(arc,y,t.rise+.024,j%2?0xd8d2c7:stone,.008);
  // 按每级的弧长分缝，内圈收口留出一整块平台。
  const count=Math.ceil(pi*(r-t.tread*.5)/.67);
  for(let k=1;k<count;k++){
   const a=(k/count-.5)*pi,at=R=>[t.x+R*Math.cos(a),t.z+t.aspect*R*Math.sin(a)];
   strip(...at(r-t.tread+.025),...at(r-.032),.013,.006,y+.001,0x938e84,false)
  }
 }
 // 曲径转弯时，靠近铺地的一侧用较小的成丛灌木。
 const samples=new T.CatmullRomCurve3(yuanPath.map(([x,z])=>v(x,0,z))).getPoints(120);
 const random=motifSeed(774);
 for(let j=0;j<16;j++){
  const x=-45.44+j*1.59,z=j%2?south-1.28:north+1.28;
  const gap=Math.min(...samples.map(p=>Math.hypot(x-p.x,z-p.z)));
  const r=Math.min(.69,(gap-.69)/1.74);
  if(r<.22)continue;
  ao(x,z,3.1*r,2.25*r,.107);
  batch('leaf2',x,.23+r*.36,z,r,.29+r*.28,r*.89,0x82a082,j);
  for(const s of [-1,1]){
   const b=r*(.48+.16*random());
   batch('leaf1',x+s*r*.66,.22+b*.35,z+.14*s*r,b,.18+.35*b,b*.83,s<0?0x79a06a:0x728d68,random()*pi)
  }
 }
}
