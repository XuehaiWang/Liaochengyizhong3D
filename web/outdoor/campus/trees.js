// 树木布置。
function tree(x,z,h=10,r=3.2,form=0,clearance=0){
 let bark=0x999f91,clr=[0xb9cbb7,0xc3d2be,0x97b09d,0xbacbab,0xa7bfae,0xc7d2b6][Math.floor(rnd(0,6))];
 ao(x,z,r*3.05,r*2.96,.085);
 let trunk=h*(form?.71:.61),dia=clamp(h*.019,.075,.32);
 batch('branch',x,trunk/2,z,dia,trunk,dia,bark);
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
 if(h>7){
  const R=motifSeed((x*457+z*579)|0);
  for(let j=0;j<4;j++){
   const q=angle+1.53*j,toward=(u,t)=>[x+Math.cos(q)*u,h*t,z+Math.sin(q)*u];
   const elbow=point(toward(r*.42,.48+.09*R()));
   if(pruned)continue;
   beam(toward(0,.34),elbow,dia*.54,bark,true);
   beam(elbow,point(toward(r*(.56+.11*R()),.748)),dia*.36,bark,true);
   beam(toward(dia*.96,.008),toward(0,.123),dia*.51,bark,true)
  }
 }
 for(let j=0;j<n;j++){
  const a=j*2.4+angle,f=j===0?.06:rnd(.44,.7),dx=Math.cos(a)*r*f,dz=Math.sin(a)*r*f;
  let top=j===0?h*.845:h*rnd(.625,.817);
  if(pruned)top=Math.max(top,.804*h);
  if(j>0){
   const base=h*rnd(.29,.46),tip=point([x+dx*.96,top,z+dz*.96]);
   if(pruned){
    const elbow=point([x+dx*.63-dz*.21,mix(base,top,.45),z+dz*.63+dx*.21]);
    beam([x,base,z],elbow,dia*.65,bark,true);
    beam(elbow,tip,dia*.49,bark,true)
   }else beam([x,base,z],tip,dia*.49,bark,true)
  }
  const sz=r*(j===0?.82:rnd(.5,.79));
  const cluster=batch('leaf'+(j%4),x+dx,top,z+dz,sz,sz*rnd(.91,1.28)*(pruned?.674:1),sz*.98,clr,a,true,null,'crown');
  if(fit)cluster.premultiply(fit);
  if(clearance)clearCanopy(cluster,j%4,clearance+.16*(1+Math.cos(a)));
  if(j)branchTip(x+dx*.96,top,z+dz*.96,a,r*.74,(h-top)*.84,fit)
 }
}
function avenue(a,b,c,d,n,h=10,r=3.1,jitter=.25,clearance=0){
 row(a,b,c,d,n,(x,z)=>tree(x+rnd(-jitter,jitter),z+rnd(-jitter,jitter),h*rnd(.89,1.16),r*rnd(.84,1.16),0,clearance))
}
