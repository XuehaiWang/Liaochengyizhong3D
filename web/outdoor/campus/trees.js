// 树木布置。
function tree(x,z,h=10,r=3.2,form=0,clearance=0,willow=false){
 let bark=0x999f91,clr=[0xb9cbb7,0xc3d2be,0x97b09d,0xbacbab,0xa7bfae,0xc7d2b6][Math.floor(rnd(0,6))];
 ao(x,z,r*3.05,r*2.96,.085);
 const R=motifSeed(Math.imul(Math.round(x*100),73856093)^Math.imul(Math.round(z*100),19349663));
 const yaw=R()*tau;
 const trunk=h*(form?.88:.65+.058*R()),dia=clamp(h*(.017+.004*R()),.075,.32);
 batch('trunk',x,trunk/2,z,dia,trunk,dia,bark,yaw);
 function stem(y){
  const [,,u,w]=trunkSection(y/trunk);
  return [x+dia*(u*Math.cos(yaw)+w*Math.sin(yaw)),y,z+dia*(w*Math.cos(yaw)-u*Math.sin(yaw))]
 }
 if(h>4)trunks.push([x,z,dia+.21]);
 if(form===1){
  // 常绿树按层向上收尖，枝干有轻微下垂，冬季仍然保留。
  for(let j=0;j<7;j++){
   const u=j/7,L=r*(.92-.81*u),Y=h*(.227+u*.8);
   for(let i=0;i<5;i++){
    const a=i*1.256+j*2.41,f=.58*L;
    batch('leaf'+(j+i)%4,x+f*Math.cos(a),Y,z+f*Math.sin(a),L*.76,h*(.084+.021*u),L*.56,
     [0x456133,0x386143,0x355d3d,0x507942][(j+i)%4],-a)
   }
  }
  return
 }
 const fit=canopyFit(x,z,r);
 const point=p=>fit?v(...p).applyMatrix4(fit).toArray():p;
 let n=h>7?6:4,angle=rnd(0,tau);
 const pruned=h>11.4&&Math.abs(x)<8&&z<54;
 // 保留原有树位和冠幅的随机序列。每株的偏枝、弯折和色差另用独立种子。
 if(willow)clr=0x748e43;
 const spread=.88+.19*R(),tone=new T.Color(colorFor(clr));
 function sprig(a,b,r){
  const q=v(...b).sub(v(...a)),len=q.length(),mid=v(...a).lerp(v(...b),.5);
  mid.addScaledVector(q.normalize(),-.21*r);
  batch('bough',mid.x,mid.y,mid.z,r,len+.42*r,r,bark,0,true,new T.Quaternion().setFromUnitVectors(up,q))
 }
 const leader=point([x,h*.86,z]);
 sprig(stem(trunk),leader,dia*.25);
 for(let j=0;j<n;j++){
  const a=j*2.4+angle+(R()-.5)*.38,f=j===0?.06:rnd(.44,.7);
  const dx=Math.cos(a)*r*f,dz=Math.sin(a)*r*f;
  let top=j===0?h*(.84+.055*R()):h*rnd(.625,.817);
  if(pruned&&j)top=h*(.703+.116*R());
  if(j>0){
   const base=h*rnd(.29,.46),twist=(R()-.5)*.65,side=j%2?1:-1;
   const limb=(reach,turn,y)=>point([x+dx*reach-dz*turn,y,z+dz*reach+dx*turn]);
   const elbow=limb(.38+.21*R(),twist,mix(base,top,.26+.18*R()));
   const fork=limb(.75+.32*R(),twist*.82,mix(base,top,.58+.14*R()));
   const tip=limb(.96,0,top),w=dia*(.53+.21*R());
   if(willow)willowTips.push([...tip,a,r,clearance]);
   sprig(stem(base),elbow,w);
   sprig(elbow,fork,w*.63);
   sprig(fork,tip,w*.38);
   if(h>7){
    const reach=.24+.23*R(),y=mix(elbow[1],top,.57);
    const spur=limb(.78,twist+side*reach,y);
    sprig(elbow,spur,w*.42);
    sprig(spur,limb(1.27,twist+side*reach*1.35,top),w*.23);
    sprig(fork,limb(1.34,-side*reach,top*.995),w*.24)
   }
  }
  const sz=r*(j===0?.82:rnd(.5,.79));
  const shade=tone.clone().multiplyScalar(spread*(.76+.48*R()));
  const cluster=batch('leaf'+(j%4),x+dx,top,z+dz,sz,sz*rnd(.91,1.28)*(pruned?.74:1),sz*(.88+.16*R()),shade.getHex(),a,true,null,'crown');
  if(fit)cluster.premultiply(fit);
  if(clearance)clearCanopy(cluster,j%4,clearance+.16*(1+Math.cos(a)));
  if(j)branchTip(x+dx*.96,top,z+dz*.96,a,r*.74,(h-top)*.84,fit)
 }
}
function avenue(a,b,c,d,n,h=10,r=3.1,jitter=.25,clearance=0){
 row(a,b,c,d,n,(x,z)=>tree(x+rnd(-jitter,jitter),z+rnd(-jitter,jitter),h*rnd(.89,1.16),r*rnd(.84,1.16),0,clearance))
}
