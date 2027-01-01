// 基础色板和共享几何体。
const white=0xf9f8f3,plaster=0xebece8,lip=0xfefdf9,slate=0x829697,glass=0x6f898c,
 trim=0xc5ceca,roof=0xd7dcd9,mute=0xa3afab,stone=0xe0e2dc,
 road=0xa4afaf,paper=0xfdfdf9,tile=0x819e9b,grass=0xc1d1bc,ink=0x415958;
const geo={box:new T.BoxGeometry(),cyl:new T.CylinderGeometry(1,1,1,12),round:new T.CylinderGeometry(1,1,1,40),
 rod:new T.CylinderGeometry(1,1,1,6,1,true),twig:new T.CylinderGeometry(.39,1,1,3,1,true),branch:new T.CylinderGeometry(.56,1,1,7),orb:new T.SphereGeometry(1,12,9),rock:new T.DodecahedronGeometry(1,0),
 fir:new T.ConeGeometry(1,1,10),plane:new T.PlaneGeometry(1,1).rotateX(-pi/2)};
// 细梢只在落叶时显示。树心保留少量暗部体积，枝叶轮廓由透明叶丛形成。
for(let k=0;k<4;k++){
 const g=geo['leaf'+k]=new T.IcosahedronGeometry(1,0),pos=g.attributes.position,c=[];
 for(let i=0;i<pos.count;i++){
  const x=pos.getX(i),y=pos.getY(i),z=pos.getZ(i);
  const f=1+.14*Math.sin(x*8.2+k*5+z*4.4)*Math.cos(7*y+z*3+k);
  pos.setXYZ(i,.399*x*f,.405*y*f,.39*z*f);
  const a=.79+.21*y;c.push(a,a+.015,a);
 }
 g.setAttribute('color',new T.Float32BufferAttribute(c,3));g.computeVertexNormals();
}
const matte=new T.MeshLambertMaterial(),leaves=new T.MeshLambertMaterial({vertexColors:true});
const mats=new Map(),batches=new Map(),dummy=new T.Object3D(),tint=new T.Color(),up=v(0,1,0);
const seasons={crown:[],twigs:[]};
