// 接触遮蔽烘焙。
function bakeContact(){
 // 覆盖整个底座并在四周留白，避免贴图边缘将沿河树影拉到沙盘外。
 const extent=siteBounds.getSize(new T.Vector2());
 const span=Math.max(extent.x,extent.y)+32,n=1536,s=n/span;
 const area=styleUniforms.contactArea.value;
 area.set(siteCenter.x-span/2,siteCenter.y-span/2,span);
 const tex=graphic(n,n,(ctx,W,H)=>{
  ctx.fillStyle='#fff';ctx.fillRect(0,0,W,H);ctx.scale(s,s);ctx.translate(-area.x,-area.y);
  ctx.fillStyle='rgba(42,31,22,.60)';ctx.shadowColor='rgba(28,22,18,.7)';ctx.shadowBlur=3.5*s;
  for(let [x,z,w,d] of footprints)ctx.fillRect(x-w*.5,z-d*.5,w,d);
  ctx.shadowBlur=.9*s;ctx.shadowColor='rgba(38,28,18,.58)';
  for(let [x,z,w,d] of footprints)ctx.fillRect(x-w*.5,z-d*.5,w,d);
  for(let [x,z,r] of trunks){
   let g=ctx.createRadialGradient(x,z,0,x,z,2.88);
   g.addColorStop(0,'#252219b0');g.addColorStop(.36,'#423e3038');g.addColorStop(1,'#423e3000');
   ctx.fillStyle=g;ctx.fillRect(x-3,z-3,6,6)
  }
 });
 tex.colorSpace=T.NoColorSpace;styleUniforms.ambientMap.value=tex
}
