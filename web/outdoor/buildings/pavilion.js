// 园景亭。
function pavilion(x,z,y,r,cols=8){
 disc(x,y+.13,z,r*.82,.26,plaster);disc(x,y+.34,z,r*.75,.18,white);
 const angular=tau/cols;
 let verts=[];
 for(let k=0;k<cols;k++){
  const a=k*angular+pi/cols,b=a+angular,ax=x+Math.sin(a)*r*.67,az=z+Math.cos(a)*r*.67;
  cyl(ax,y+1.85,az,.123,3.18,0xa2332f);cyl(ax,y+.59,az,.205,.35,plaster);
  cyl(ax,y+3.25,az,.23,.23,white);
  for(let h of [3.04,3.4])beam([ax,y+h,az],[x+Math.sin(b)*r*.67,y+h,z+Math.cos(b)*r*.67],.13,slate);
  const pt=(u,t)=>{
   let rr=r*(1-t);
   return [x+mix(Math.sin(a),Math.sin(b),u)*rr,y+3.43+r*(.2*t+.427*t**3)+.52*(1-t)**2*(2*u-1)**4,z+mix(Math.cos(a),Math.cos(b),u)*rr]
  };
  for(let m=0;m<9;m++){
   for(let i=0;i<6;i++){
    let u=m/9,U=(m+1)/9,t=i/6,T=(i+1)/6,p=pt(u,t),q=pt(U,t),s=pt(u,T),d=pt(U,T);
    verts.push(...p,...q,...s,...q,...s,...d);
    if(m%3===0)beam(p,s,m?.038:.095,0x567671);
    if(!i)beam(p,q,.086,slate)
   }
  }
 }
 faces(verts,0x3c605b);let h=y+3.46+r*.627;cyl(x,h+.28,z,.092,.7,slate);ball(x,h+.46,z,.184,slate)
}
