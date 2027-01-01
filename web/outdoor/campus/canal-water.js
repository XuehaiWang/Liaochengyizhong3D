// 两岸对应的顶点成对连接，水边距离随岸线弯折，不以包围盒代替河面。
function canalWater(){
 const {water}=canalBridge,vertices=[],distance=[],indices=[];
 styleUniforms.canalLevel={value:water};
 for(let i=0;i<shore.length;i++){
  for(const line of [shore,west])vertices.push(line[i][0],water,line[i][1]);
  distance.push(0,1);
  const j=i*2;
  if(i)indices.push(j-2,j-1,j,j,j-1,j+1)
 }
 const g=new T.BufferGeometry();
 g.setAttribute('position',new T.Float32BufferAttribute(vertices,3));
 g.setAttribute('bank',new T.Float32BufferAttribute(distance,1));
 g.setIndex(indices);
 addWater(g,water,{bridge:canalBridge})
}
