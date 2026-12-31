/* 用导出的墙、栏板、立柱碰撞范围计算廊下的接触阴影。每栋只生成首层与标准层
   两张单通道图。网格有真实开口，门槛处按距离自然变淡。桌椅另有可关闭的软影。 */
function hallContact(size,blocks){
 const [w,d]=size,cols=Math.ceil(w*12),rows=Math.ceil(d*12);
 const sx=cols/w,sz=rows/d,pixels=new Uint8Array(cols*rows);
 const radius=.91;
 for(const [a,b,c,e,furniture] of blocks){
  if(furniture)continue;
  const minU=Math.max(0,Math.floor((a-radius)*sx)),maxU=Math.min(cols,Math.ceil((c+radius)*sx));
  const minV=Math.max(0,Math.floor((b-radius)*sz)),maxV=Math.min(rows,Math.ceil((e+radius)*sz));
  for(let v=minV;v<maxV;v++){
   const z=(v+.5)/sz,dz=Math.max(0,b-z,z-e);
   for(let u=minU;u<maxU;u++){
    const x=(u+.5)/sx,dx=Math.max(0,a-x,x-c);
    const t=Math.max(0,1-Math.sqrt(dx*dx+dz*dz)/radius);
    const k=v*cols+u;
    pixels[k]=Math.max(pixels[k],Math.round(255*t*t*(.47+.53*t*t*t)))
   }
  }
 }
 const map=new T.DataTexture(pixels,cols,rows,T.RedFormat,T.UnsignedByteType);
 map.magFilter=T.LinearFilter;map.minFilter=T.LinearMipmapLinearFilter;
 map.generateMipmaps=true;map.needsUpdate=true;
 return map
}
