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
