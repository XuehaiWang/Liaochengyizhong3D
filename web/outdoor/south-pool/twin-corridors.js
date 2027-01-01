// 九龙池六角亭按 modeling/south/spire.py 的六片瓦坡生成简模和限高。
// 各坡只挡瓦面，外圈两端的檐角沿脊线抬高，亭心保留挑高。
function jiulongSpire(x,z){
 const r=t=>2.93-2.873*t;
 const y=(t,u)=>3.445+2.84*(.17*t+.37*t*t+.46*t**4)+.721*u**4*(1-t)**3;
 const rings=[0,.12,.24,.36,.48,.59,.69,.78,.85,.91,.96,1],facesAt=[];
 for(let j=0;j<6;j++){
  const a=(j+.5)*pi/3,c=Math.cos(a),s=Math.sin(a);
  const point=(t,u)=>[x+r(t)*(Math.sqrt(3)*c-u*s)/2,y(t,u),z+r(t)*(Math.sqrt(3)*s+u*c)/2];
  for(let k=1;k<rings.length;k++){
   const t=rings[k-1],T=rings[k],radius=r((t+T)/2),d=radius*Math.sqrt(3)/2;
   const w=(r(t)-r(T))*Math.sqrt(3)/2;
   for(let i=0;i<12;i++){
    const u=i/6-1,v=(i+1)/6-1;
    const A=point(t,u),B=point(T,u),C=point(T,v),D=point(t,v);
    facesAt.push(...A,...B,...C,...A,...C,...D);
    if(i===0||i%3===0)beam(A,B,i===0?.085:.039,0xdf8851);
    if(k===1)beam(A,D,.068,clay)
   }
   // 坡面上段基本没有起翘，每段只需一个窄碰撞体。
   const cuts=t<.24?[-1,-.8,-.56,.56,.8,1]:t<.48?[-1,-.68,.68,1]:[-1,1];
   for(let i=1;i<cuts.length;i++){
    const l=cuts[i-1],h=cuts[i],lo=l*h<=0?0:Math.min(Math.abs(l),Math.abs(h)),hi=Math.max(Math.abs(l),Math.abs(h));
    const u=l*radius/2,v=h*radius/2;
    flatRail(x+d*c-u*s,z+d*s+u*c,x+d*c-v*s,z+d*s+v*c,w,
     Math.max(y(t,hi),y(T,hi))+.093,Math.min(y(t,lo),y(T,lo))-.197)
   }
  }
 }
 faces(facesAt,0xc16b3b);
 cyl(x,6.47,z,.079,.78,timber);ball(x,6.28,z,.19,0xbd7943);
 forbidRound(x,z,.185,6.55,6.09);
 forbidRound(x,z,.08,6.86,6.55)
}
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
  // 瓦坡和脊盖按精模瓦宽延伸到两侧挑檐，挑出的檐枋底低于廊内天花。
  forbid(x,z,.216,28.87,false,4.249,4.04);
  box(x,4.32,z,.19,.15,27.55,timber);
  // 两排柱之间加横梁，保留三处通向池畔的开间。
  row(x,101.27,x,130.14,10,(X,Z)=>{
   box(X,2.992,Z,3.52,.201,.167,timber);
   forbid(X,Z,3.28,.172,false,3.1,2.91);
   for(let s of [-1,1]){
    const from=[X+s*1.46,2.52,Z],to=[X+s*.92,2.99,Z];
    beam(from,to,.072,timber);
    shelterBeamSpace(from,to,.144)
   }
  });
  for(let s of [-1,1]){
   const a=x+1.46*s;
   const step=2.085/10;
   for(let i=0;i<10;i++){
    const roof=3.215+.91*(1-i/10)**1.25+.083;
    forbid(x+s*(i+.5)*step,z,step,28.87,false,roof,i===9?3.047:3.22)
   }
   forbid(x+1.97*s,z,.143,30.08,false,3.229,3.05);
   forbid(x+2.085*s,z,.062,28.87,false,3.279,3.151);
   box(a,3.04,z,.21,.29,30.43,timber);
   forbid(a,z,.197,30.41,false,3.18,2.842);
   box(a,2.869,z,.16,.053,30.04,woodTop);
   box(a+.51*s,3.134,z,.143,.168,30.08,0xb15b35);
   row(a,101.27,a,130.14,10,(X,Z,j)=>{
    woodPost(X,Z,2.91,.136);
    for(let k of [-1,1]){
     const from=[X,2.6,Z],to=[X,2.98,Z+.52*k];
     beam(from,to,.073,timber);
     shelterBeamSpace(from,to,.146)
    }
    if(j<9&&j%3!==1)gardenBench(X,Z,X,Z+bay,-s)
   })
  }
  const end=132.4;
  disc(x,.16,end,2.56,.24,0xe5d5be);
  for(let j=0;j<6;j++){
   const a=j*pi/3;
   const p=t=>[x+Math.cos(t)*1.95,end+Math.sin(t)*1.95];
   woodPost(...p(a),3.25,.14);
   const [u,v]=p(a),[U,V]=p(a+pi/3);
   strip(u,v,U,V,.112,.112,3.012,woodTop);
   strip(u,v,U,V,.32,.32,3.22,timber);
   beam([u,3.17,v],[x,5.3,end],.114,timber);
   flatRail(u,v,U,V,.112,3.068,2.956);
   flatRail(u,v,U,V,.32,3.38,3.06);
   shelterBeamSpace([u,3.17,v],[x,5.3,end],.228);
   // 亭座只占四条斜边，廊心及南北出入口保持畅通。
   if(j%3!==1){
    // 与精模的四面斜座对应，未加载精模时也能看见座板与栏杆。
    strip(u,v,U,V,.32,.103,.663,timber);
    strip(u,v,U,V,.08,.096,1.03,woodTop);
    row(u,v,U,V,9,(xx,zz,k)=>{
     if(k>0&&k<8)cyl(xx,.859,zz,.025,.352,timber)
    });
    flatRail(u,v,U,V,.358,.851);
    flatRail(u,v,U,V,.106,1.083)
   }
  }
  jiulongSpire(x,end)
 }
}
