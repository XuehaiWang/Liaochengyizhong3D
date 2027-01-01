// 从西门进校右转，沿地理园西沿向南下坡。顶棚位置据航拍估计，坡长、弯度和标高为示意。
const westGarage=(()=>{
 const mouth=4.7,start=11,cover=18,lintel=38,end=43,half=3.34,wall=.32,gardenEdge=-36.18;
 // [向南距离 Z，中心 X，路面标高]。折点同时控制地形开洞、踏面和两侧挡墙。
 const line=[
  [mouth,-40.52,.042],[start,-40.52,.042],[13,-40.52,-.086],
  [cover,-40.52,-.736],[23,-40.64,-1.386],[28,-41.1,-2.036],
  [33,-42.18,-2.686],[36,-43,-3.076],[lintel,-43.56,-3.2],[end,-44.96,-3.2]
 ];
 function sample(z,i){
  for(let j=1;j<line.length;j++){
   const a=line[j-1],b=line[j];
   if(z<=b[0])return a[i]+(b[i]-a[i])*Math.max(0,z-a[0])/(b[0]-a[0])
  }
  return line.at(-1)[i]
 }
 const axis=z=>sample(z,1),level=z=>sample(z,2);
 const contains=(x,z)=>z>=mouth&&z<=end&&Math.abs(x-axis(z))<=half+wall/2;
 function outline(from=mouth,margin=0,extend=0){
  const path=line.filter(([z])=>z>=from);
  const edge=s=>path.map(([z,x])=>[x+s*(half+margin),z===end?z+extend:z]);
  return [...edge(-1),...edge(1).reverse()]
 }
 return {mouth,start,cover,lintel,end,half,wall,gardenEdge,line,axis,level,contains,outline}
})();
