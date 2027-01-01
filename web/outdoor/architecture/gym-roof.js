// 东翼场馆的连续包檐、女儿墙与四坡屋面。
function gymRoof(x,z,w,d){
 // 青色包檐按四面连续的弧形断面收口，角部保留折线。坡面边缘埋入压顶下方。
 box(x,20.56,z,w+.72,.24,d+.72,0x36726f);
 forbid(x,z,w+.72,d+.72,false,20.68,20.44);
 const eave=new T.BufferGeometry(),vertices=[],indices=[];
 for(let k=0;k<4;k++){
  const side=k%2?d:w,depth=k%2?w:d;
  for(let j=0;j<=12;j++){
   const a=j*pi/24,offset=2.22*Math.cos(a)-1.88;
   if(!k&&j){
    const extent=2*(2.22*Math.cos((j-1)*pi/24)-1.88);
    forbid(x,z,w+extent,d+extent,false,20.65+2.62*Math.sin(a),20.65)
   }
   const index=vertices.length/3;
   for(const s of [-1,1]){
    const [X,Z]=at(x,z,k*east,s*(side/2+offset),depth/2+offset);
    vertices.push(X,20.65+2.62*Math.sin(a),Z)
   }
   if(j)indices.push(index-2,index-1,index,index,index-1,index+1)
  }
 }
 eave.setAttribute('position',new T.Float32BufferAttribute(vertices,3));
 eave.setIndex(indices);eave.computeVertexNormals();draw(eave,0x329e99);
 box(x,23.18,z,w-3.74,.18,d-3.74,0x477876);
 for(const s of [-1,1]){
  box(x+s*(w/2-2.13),23.65,z,.49,.91,d-4.72,white);
  box(x,23.65,z+s*(d/2-2.13),w-3.77,.91,.49,white);
  box(x+s*(w/2-2.13),24.14,z,.57,.09,d-4.78,lip);
  box(x,24.14,z+s*(d/2-2.13),w-3.67,.09,.57,lip);
  forbid(x+s*(w/2-2.13),z,.57,d-4.72,false,24.185,23.195);
  forbid(x,z+s*(d/2-2.13),w-3.67,.57,false,24.185,23.195)
 }
 for(let i=0;i<4;i++){
  const a=i*east,W=(i%2?d:w)-4.6,D=(i%2?w:d)-4.6,U=i%2?3.1:6.3,V=i%2?6.3:3.1;
  function corner(u,t){
   let [X,Z]=at(x,z,a,u*mix(W,U,t),mix(D,V,t)*.5);
   return [X,23.37+1.91*t,Z]
  }
  let p=corner(-.5,0),q=corner(.5,0),r=corner(.5,1),t=corner(-.5,1);
  faces([...p,...q,...r,...p,...r,...t],0x508db3);
  beam(p,t,.115,0xafd2db);
  const n=Math.ceil(W/.47);
  for(let j=1;j<n;j++){
   let u=j/n-.5,h=Math.min(1,W*(1-2*Math.abs(u))/(W-U));
   if(j%2===0)beam(corner(u,0),corner(u*W/mix(W,U,h),h),j%12?.031:.089,j%12?0x71a6c4:0xbad4dc)
  }
 }
 for(let j=0;j<12;j++)forbid(x,z,mix(w-4.6,6.3,j/12),mix(d-4.6,3.1,j/12),false,23.37+1.91*(j+1)/12,23.27);
 forbid(x,z,6.53,3.43,false,26.4,25.02);
 forbid(x,z,6.96,3.82,false,26.62,26.36);
 box(x,25.71,z,6.53,1.38,3.43,white);
 box(x,26.18,z,6.59,.18,3.49,0x618592);
 box(x,26.49,z,6.96,.26,3.82,0xb7cdd9);
}
