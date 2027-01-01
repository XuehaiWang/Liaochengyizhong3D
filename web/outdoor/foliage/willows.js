// 西岸部分树用垂枝轮廓作示意。所有枝帘共用一个网格和一张细长叶片图。
function willowTexture(){
 const r=motifSeed(6217);
 return graphic(256,512,ctx=>{
  ctx.lineCap='round';
  for(let j=0;j<29;j++){
   const base=29+r()*197,dx=r()*31-15,end=.53+r()*.46,phase=r()*tau;
   const at=t=>base+dx*t+12*Math.sin(t*4+phase)+3*Math.sin(t*13+phase);
   ctx.strokeStyle='#85804c';ctx.lineWidth=1.55;ctx.beginPath();
   for(let t=0;t<end;t+=.025)ctx.lineTo(at(t),t*499);
   ctx.stroke();
   for(let t=0;t<end;t+=.008+.014*r()){
    const f=.69+.47*r(),u=at(t),w=(r()>.5?-1:1)*(4+r()*8),y=499*t;
    const L=10+20*r();
    ctx.fillStyle='rgb('+223*f+','+251*f+','+179*f+')';
    ctx.beginPath();ctx.moveTo(u,y);
    ctx.quadraticCurveTo(u+w*1.6,y+L*.17,u+w,y+L);
    ctx.quadraticCurveTo(u+w*.66,y+L*.48,u,y);ctx.fill()
   }
  }
 })
}
const willowTips=[];
function hangWillows(){
 if(!willowTips.length)return;
 const R=motifSeed(1643),g=new T.PlaneGeometry(1,1,1,4),p=g.attributes.position;
 for(let i=0;i<p.count;i++){
  const t=.5-p.getY(i);
  p.setXYZ(i,p.getX(i)*(.57+.44*Math.sin(t*pi*.76))+.059*t,-t,1-Math.exp(-5*t))
 }
 g.computeVertexNormals();
 const mat=new T.MeshLambertMaterial({map:willowTexture(),alphaTest:.31,side:T.DoubleSide,emissive:0x121c05});
 mat.onBeforeCompile=studyPlant;
 const m=new T.InstancedMesh(g,mat,willowTips.length*4);
 let n=0;
 for(const [x,y,z,a,r,clearance] of willowTips){
  for(let j=0;j<4;j++){
   const b=a+(j-1.5)*.54+.35*(R()-.5),l=r*(.31+.33*R());
   dummy.position.set(x,y,z);dummy.rotation.set(0,pi/2-b,0);
   dummy.scale.set(r*(.36+.32*R()),(y-clearance)*(.65+.34*R()),l);
   dummy.updateMatrix();m.setMatrixAt(n,dummy.matrix);
   m.setColorAt(n++,tint.set([0x819841,0x779438,0x869c54,0x6e933d][Math.floor(4*R())]))
  }
 }
 m.name='canal-willows';m.castShadow=m.receiveShadow=true;
 scene.add(m);seasons.crown.push(m);tintable(m,true)
}
