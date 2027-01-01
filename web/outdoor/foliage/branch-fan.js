// 叶丛分别伸向冠层内外，各自偏斜。用位置估算整体法线，避免背面出现黑色切片。
function branchFan(k){
 const r=motifSeed(123+k),P=[],UV=[],C=[],N=[],indices=[];
 const count=13;
 for(let j=0;j<count;j++){
  const a=2.39996*j+k*.74+.32*r(),y=(j+.58)*2/count-1,d=Math.sqrt(1-y*y);
  const s=Math.sin(a),c=Math.cos(a),size=.68+.268*r();
  const n=P.length/3,tone=.87+.57*r(),reach=.49+.20*r();
  const b=Math.asin(y)+(j%2?1:-1)*(.54+.72*r());
  for(const [i,t] of [[-1,-1],[1,-1],[1,1],[-1,1]]){
   const side=i*size*(.92+.15*r()),high=t*size*(.9+.13*r());
   const u=d*reach-Math.sin(b)*high,h=y*reach+Math.cos(b)*high;
   const x=s*u+c*side,z=c*u-s*side;
   const scale=Math.min(1,1.48/Math.hypot(x,z));
   P.push(x*scale,clamp(h,-1.27,1.36),z*scale);UV.push(.5+.5*i,.5+.5*t);
   const normal=v(x,.51+.97*h,z).normalize();N.push(normal.x,normal.y,normal.z);
   const f=(tone+.39*h)*(.81+.38*r());C.push(f*(1.07+.16*h),f,f*.94)
  }
  indices.push(n,n+1,n+2,n+2,n+3,n)
 }
 const g=new T.BufferGeometry();
 for(const [name,data,d] of [['position',P,3],['color',C,3],['normal',N,3],['uv',UV,2]])g.setAttribute(name,new T.Float32BufferAttribute(data,d));
 g.setIndex(indices);return g
}
