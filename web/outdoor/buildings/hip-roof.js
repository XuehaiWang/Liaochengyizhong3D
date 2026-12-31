// 四坡屋顶。
function hip(x,z,y,w,d,h,topW,topD,c=tile,flare=.34){
 // 四角起翘，檐口到屋脊分段起坡，瓦垄沿坡向排列
 let vs=[];
 for(let side=0;side<4;side++){
  const a=side*east,len=side%2?d:w,depth=side%2?w:d,L=side%2?topD:topW,D=side%2?topW:topD;
  const pt=(u,t)=>{
   let [px,pz]=at(x,z,a,u*mix(len,L,t)/2,mix(depth,D,t)/2);
   return [px,y+h*(.38*t+.62*t*t)+flare*Math.pow(Math.abs(u),5)*(1-t)**2,pz]
  };
  let nn=Math.max(5,Math.round(len/(len>35?.6:.224)));
  for(let i=0;i<nn;i++){
   let u=i/nn*2-1,U=(i+1)/nn*2-1;
   for(let j=0;j<4;j++){
    let t=j/4,T=(j+1)/4,p=pt(u,t),q=pt(U,t),r=pt(U,T),s=pt(u,T);
    vs.push(...p,...q,...r,...p,...r,...s);
    const rib=c===clay||c===0xc16b3b||c===0xce7862?0xe09c69:c===tile?0x559689:0x506065;
    beam(p,s,i===0?.091:.037,i===0?c:rib)
   }
   beam(pt(u,0),pt(U,0),.069,c)
  }
 }
 faces(vs,c);box(x,y+h,z,Math.max(topW+.14,.22),.17,Math.max(topD+.14,.26),c)
}
