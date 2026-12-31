// 校外仅搭一层朦胧远景，不作为实地信息，回到总图时隐藏。
const horizon=new T.Group();
scene.add(horizon);
function scenery(){
 const R=motifSeed(3224);
 const n=137,g=new T.BoxGeometry(1,1,1),skyline=new T.InstancedMesh(g,new T.MeshLambertMaterial(),n);
 for(let j=0;j<n;j++){
  const a=j*tau/n+(R()-.5)*.021,r=siteRadius+111+R()*72;
  const x=siteCenter.x+Math.cos(a)*r,z=siteCenter.y+Math.sin(a)*r,h=10+13*R()+(j%8<3?21*R():0);
  dummy.position.set(x,h*.5-6,z);dummy.scale.set(14+R()*32,h,16+R()*18);dummy.rotation.set(0,0,0);
  dummy.updateMatrix();skyline.setMatrixAt(j,dummy.matrix);skyline.setColorAt(j,tint.set([0x9ca9aa,0xb2b6bb,0xb1b9bc,0xb0aaa5][j%4]))
 }
 horizon.add(skyline);
 const grassland=new T.Mesh(new T.PlaneGeometry(1900,1900).rotateX(-pi/2),new T.MeshLambertMaterial({color:0x6d825a}));
 dressMaterial(grassland.material,finish.lawn);
 grassland.position.y=-5.84;horizon.add(grassland);
 // 只在底座外做背景。用同一组树干、树心和两簇交错的枝叶，低空绕行时也能侧看。
 const count=428,ground=grassland.position.y;
 const trunks=new T.InstancedMesh(new T.CylinderGeometry(.65,1,1,5,1,true),new T.MeshLambertMaterial({color:0x766b58}),count);
 const hearts=new T.InstancedMesh(new T.IcosahedronGeometry(1,0),new T.MeshLambertMaterial({color:0xe6ecdb,emissive:0x12190c}),count);
 const fringe=new T.InstancedMesh(sprays[1].geo,sprays[1].mat,count*2);
 const shade=new T.InstancedMesh(geo.plane,shadowMat,count);
 const palettes=[0x6e885e,0x657f5d,0x708357,0x869461,0x5f7757];
 function put(mesh,i,x,y,z,w,h,d,yaw=0){
  dummy.position.set(x,y,z);dummy.rotation.set(0,yaw,0);dummy.scale.set(w,h,d);
  dummy.updateMatrix();mesh.setMatrixAt(i,dummy.matrix)
 }
 for(let j=0;j<count;j++){
  const a=j*tau/count+(R()-.5)*.015,r=siteRadius+32+12*Math.cos(7*a)+R()*52;
  const x=siteCenter.x+Math.cos(a)*r,z=siteCenter.y+Math.sin(a)*r;
  const h=9+R()*12,w=h*(.265+R()*.126),y=ground+h*.61,yaw=R()*tau;
  const color=tint.set(palettes[j%palettes.length]);
  put(trunks,j,x,ground+h*.295,z,.021*h,.59*h,.021*h);
  put(hearts,j,x,y,z,w*.564,h*.232,w*.56,yaw);
  hearts.setColorAt(j,color);
  for(let k=0;k<2;k++){
   const t=k?1:-1;
   put(fringe,2*j+k,x+t*w*.23,y+t*h*.065,z+t*w*.14,w*.78,h*.295,w*.76,yaw+k*1.7);
   fringe.setColorAt(2*j+k,color)
  }
  put(shade,j,x,ground+.04,z,w*3.23,1,w*2.76,yaw)
 }
 horizon.add(trunks,hearts,fringe,shade)
}
