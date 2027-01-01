// 九龙池双廊简模与通行边界。
function buildJiulongCorridors(mid,laneOffset){
 // 航拍中两廊顶端各有攒尖顶，廊间池边留有步道。
 pad(mid,117.25,18.8,40.42,0xd2cec3,.07);
 for(const x of [mid-laneOffset,mid+laneOffset]){
  const z=115.7,bay=(130.14-101.27)/9;
  box(x,.16,z,3.8,.24,30.1,0xe9dfce);box(x,3.17,z,3.79,.16,30.1,0x784632);
  hip(x,z,3.25,4.06,30.7,1.02,.11,27.3,clay,.14);
  // 分开校验廊顶、过梁和立柱的净高，横穿无座开间时仍可起跳。
  forbid(x,z,3.79,30.1,false,3.25,3.09);
  box(x,4.32,z,.19,.15,27.55,timber);
  // 两排柱之间加横梁，保留三处通向池畔的开间。
  row(x,101.27,x,130.14,10,(X,Z)=>{
   box(X,2.992,Z,3.52,.201,.167,timber);
   forbid(X,Z,3.28,.172,false,3.1,2.91);
   for(let s of [-1,1])beam([X+s*1.46,2.39,Z],[X+s*.86,2.966,Z],.076,timber)
  });
  for(let s of [-1,1]){
   const a=x+1.46*s;
   box(a,3.04,z,.21,.29,30.43,timber);
   forbid(a,z,.197,30.41,false,3.18,2.842);
   box(a,2.72,z,.15,.07,29.96,woodTop);
   box(a+.5*s,3.26,z,.13,.13,30.61,0xb15b35);
   row(a,101.27,a,130.14,10,(X,Z,j)=>{
    woodPost(X,Z,2.91,.136);
    for(let k of [-1,1])beam([X,2.39,Z],[X,3.04,Z+.68*k],.081,timber);
    if(j<9&&j%3!==1)gardenBench(X,Z,X,Z+bay,-s)
   })
  }
  const end=132.4;
  disc(x,.16,end,2.56,.24,0xe5d5be);
  for(let j=0;j<6;j++){
   const a=j*pi/3;
   const p=t=>[x+Math.cos(t)*1.95,end+Math.sin(t)*1.95];
   woodPost(...p(a),3.25,.14);
   // 亭座只占四条斜边，廊心及南北出入口保持畅通。
   if(j%3!==1){
    const [u,v]=p(a),[U,V]=p(a+pi/3);
    // 与精模的四面斜座对应，未加载精模时也能看见座板与栏杆。
    strip(u,v,U,V,.32,.103,.663,timber);
    strip(u,v,U,V,.08,.096,1.03,woodTop);
    row(u,v,U,V,9,(xx,zz,k)=>{
     if(k>0&&k<8)cyl(xx,.859,zz,.025,.352,timber)
    });
    addBarrier(u,v,U,V,.529,.851);
    addBarrier(u,v,U,V,.403,1.083)
   }
  }
  box(x,3.41,end,4.41,.25,4.41,timber);
  forbid(x,end,4.41,4.41,false,3.535,3.285);
  hip(x,end,3.46,5.57,5.57,2.6,.17,.17,0xc16b3b,.96);
  cyl(x,6.15,end,.095,.6,timber);ball(x,6.36,end,.159,0xbd7943)
 }
}
