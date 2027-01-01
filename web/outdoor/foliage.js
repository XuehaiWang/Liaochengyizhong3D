/* 分叉和叶片只在初始化时绘制一次。树、灌木和远景共用四套轮廓。
   每片叶沿小枝生长，枝梢间保留天光，控制缩小后透明度测试造成的空洞。 */
function foliageTexture(k){
 const r=motifSeed(424+k);
 const tex=graphic(512,512,ctx=>{
  ctx.lineCap='round';
  function tuft(x,y,a){
   const tone=.76+.46*r()-.17*(y/512),size=.8+.34*r();
   for(let i=0;i<11;i++){
    const dir=a+(r()-.5)*5.8,t=dir+.86*(r()-.5),d=30*Math.sqrt(r());
    const u=x+Math.sin(dir)*d,v=y-Math.cos(dir)*d;
    const L=(6+r()*6)*size,W=L*(.39+.20*r()+.03*k);
    const f=tone*(.74+.73*r()-.006*d);
    ctx.fillStyle='rgb('+f*231+','+f*247+','+f*208+')';
    const dx=Math.sin(t)*L,dy=-Math.cos(t)*L,bx=Math.cos(t)*W,by=Math.sin(t)*W;
    ctx.beginPath();ctx.moveTo(u-dx,v-dy);
    ctx.bezierCurveTo(u-dx+bx,v-dy+by,u+1.6*bx,v+1.6*by,u+dx,v+dy);
    ctx.quadraticCurveTo(u-1.85*bx,v-1.85*by,u-dx,v-dy);ctx.fill()
   }
  }
  function spray(px,py,a,len,level){
   const dx=Math.sin(a)*len,dy=-Math.cos(a)*len,x=px+dx,y=py+dy;
   ctx.beginPath();ctx.moveTo(px,py);ctx.quadraticCurveTo(px+dx*.54+dy*.09,py+dy*.54-dx*.09,x,y);
   ctx.strokeStyle=level>1?'#999568':'#a8b16b';ctx.lineWidth=.91+level*.33;ctx.stroke();
   if(level===0){tuft(x,y,a);return}
   for(let i=-1;i<=1;i++){
    const offset=i?.24+.23*r():0;
    spray(x-dx*offset,y-dy*offset,a+i*(.51+.68*r())+(r()-.5)*.46,len*(.59+.175*r()),level-1)
   }
  }
  for(let i=0;i<7;i++){
   const a=(i+.45*r())*tau/7;
   spray(227+r()*58,226+r()*60,a,48+r()*33,3)
  }
 });
 tex.anisotropy=2;
 return tex
}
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
// 叶心、透明枝叶、地被和花瓣在白模下使用同一种浅灰绿。保留原有纹理的透明度。
function studyPlant(s){
 s.uniforms.modelStudy=styleUniforms.modelStudy;
 s.fragmentShader='uniform float modelStudy;\n'+s.fragmentShader.replace('#include <color_fragment>',
  '#include <color_fragment>\n diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.47,.55,.46),modelStudy);')
}
leaves.onBeforeCompile=studyPlant;
const sprays=[0,1,2,3].map(k=>{
 const mat=new T.MeshLambertMaterial({map:foliageTexture(k),alphaTest:.355,side:T.DoubleSide,vertexColors:true,emissive:0x0d1508});
 mat.onBeforeCompile=s=>{
  studyPlant(s);
  // 只让与视线几乎平行的叶簇逐渐淡出，消除仰看时的尖锐绿色切线。
  s.fragmentShader=s.fragmentShader
   .replace('#include <alphatest_fragment>',`
    vec3 face=cross(dFdx(vViewPosition),dFdy(vViewPosition));
    float facing=abs(dot(normalize(face),normalize(vViewPosition)));
    diffuseColor.a*=smoothstep(.035,.385,facing);
    #include <alphatest_fragment>`)
   .replace('#include <normal_fragment_begin>','#include <normal_fragment_begin>\n normal *= faceDirection;')
   .replace('#include <color_fragment>','#include <color_fragment>\n diffuseColor.rgb*=1.35;')
 };
 const geo=branchFan(k);
 geo.computeBoundingBox();
 return {mat,geo}
});
// 枝叶只绕竖轴旋转。按扇面最低点向上收短叶丛，最高点、平面范围和冬季枝条不变。
function clearCanopy(matrix,k,limit){
 const {min,max}=sprays[k].geo.boundingBox;
 const e=matrix.elements;
 if(e[13]+min.y*e[5]>=limit)return;
 const top=e[13]+max.y*e[5];
 e[5]=(top-limit)/(max.y-min.y);
 e[13]=top-max.y*e[5]
}
function enrichCanopy(mesh,type,kind,approx){
 const k=+type.slice(-1),s=sprays[k];
 const fan=new T.InstancedMesh(s.geo,s.mat,mesh.count);
 fan.instanceColor=mesh.instanceColor;fan.instanceMatrix=mesh.instanceMatrix;fan.frustumCulled=true;
 fan.receiveShadow=true;fan.castShadow=true;
 scene.add(fan);
 if(kind==='crown')seasons.crown.push(fan);
 tintable(fan,approx)
}

// 同一条弯曲中轴用于树干截面和主枝起点。根颈外扩，上部在分叉间逐渐收细。
const trunkProfile=[
 // 高度、半径、侧移、前移（后三项以胸径的一半为单位）
 [0,1.51,0,0],[.035,1.14,-.04,.01],[.15,.995,.025,.073],
 [.32,.90,.24,-.12],[.51,.84,.03,-.21],[.69,.64,-.28,.14],[.84,.43,.08,.31],[1,.23,.45,.12]
];
function trunkSection(t){
 for(let i=1;i<trunkProfile.length;i++){
  const a=trunkProfile[i-1],b=trunkProfile[i];
  if(t<=b[0])return b.map((v,j)=>mix(a[j],v,(t-a[0])/(b[0]-a[0])))
 }
 return trunkProfile.at(-1)
}
function makeTrunk(){
 const sides=11,g=new T.CylinderGeometry(.56,1,1,sides,trunkProfile.length-1,true);
 const p=g.attributes.position;
 for(let i=0;i<p.count;i++){
  const [t,w,x,z]=trunkProfile[trunkProfile.length-1-Math.floor(i/(sides+1))];
  const a=(i%(sides+1))*tau/sides+.34*t;
  const r=w*(1+(.062+.22*Math.exp(-24*t))*Math.sin(5*a+.47)+.038*Math.cos(3*a));
  p.setXYZ(i,x+r*Math.sin(a),t-.5,z+r*Math.cos(a))
 }
 g.computeVertexNormals();
 // 圆柱首尾顶点坐标相同，沿 UV 接缝也用同一法线。
 const normal=g.attributes.normal;
 for(let i=0;i<p.count;i+=sides+1){
  const n=v().fromBufferAttribute(normal,i).add(v().fromBufferAttribute(normal,i+sides)).normalize();
  for(const j of [i,i+sides])normal.setXYZ(j,n.x,n.y,n.z)
 }
 return g
}
geo.trunk=makeTrunk();
// 主枝与小杈共用一个实例批次。枝根始终插进母枝，只封住向外的六边形端面。
function makeBough(){
 const g=new T.CylinderGeometry(.56,1,1,6,1,true);
 const indices=Array.from(g.index.array);
 for(let i=1;i<5;i++)indices.push(0,i,i+1);
 g.setIndex(indices);
 return g
}
geo.bough=makeBough();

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
