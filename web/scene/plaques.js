// 画布纹理与标牌。
function graphic(w,h,paint){
 let cv=document.createElement('canvas');cv.width=w;cv.height=h;paint(cv.getContext('2d'),w,h);
 let m=new T.CanvasTexture(cv);m.colorSpace=T.SRGBColorSpace;m.anisotropy=Math.min(8,renderer.capabilities.getMaxAnisotropy());return m
}
function plaque(text,x,y,z,w,h,dir=0,color='#445958',bg='',font='"Songti SC", "STSong", "SimSun", serif',gilt=false){
 const fs=110,tex=graphic(Math.max(256,Math.round(w/h*140)),140,(ctx,W,H)=>{
  if(bg){ctx.fillStyle=bg;ctx.fillRect(0,0,W,H)}
  ctx.fillStyle=color;ctx.font='bold '+fs+'px '+font;ctx.textBaseline='middle';ctx.textAlign='center';
  const glyphs=[...text],step=W/glyphs.length;
  if(gilt){
   // 在原字形内表现题字上沿反光及下沿较暗的金属收口。
   const light=ctx.createLinearGradient(0,H*.12,0,H*.86);
   for(const [t,c] of [[0,'#fff6ad'],[.27,'#ffd55b'],[.46,'#e9a629'],[.51,'#ffdf72'],[.8,color],[1,'#ae6617']])
    light.addColorStop(t,c);
   ctx.fillStyle=light;ctx.strokeStyle='#88531a';ctx.lineWidth=2.6;ctx.lineJoin='round'
  }
  glyphs.forEach((s,i)=>{
   const x=(i+.5)*step;
   if(gilt)ctx.strokeText(s,x+.91,H*.525+1.46,step*.92);
   ctx.fillText(s,x,H*.525,step*.92)
  });
 });
 let obj=new T.Mesh(new T.PlaneGeometry(w,h),new T.MeshBasicMaterial({map:tex,transparent:!bg,depthWrite:!!bg,polygonOffset:true,polygonOffsetFactor:-1}));
 obj.rotation.y=dir;obj.position.set(x,y,z);scene.add(obj)
}
