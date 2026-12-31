// 圆梦楼西侧长棚与木架。
// B 04:15，圆梦楼西侧浅色长棚的北端沿西北角斜切。与南庭木架分开建模。
// 北界依照现有校墙退让，保留原来的两排十根柱。高度、柱位和绿化均为推定。
const westShelter={
 x:-72.68,half:3.58,north:60.18,south:94.03,ridge:3.71,drop:.47,
 inset:3.04,frames:10,hedgeX:-67.65,
 get crossings(){
  return [2,4].map(i=>(this.post(this.inset,i)+this.post(this.inset,i+1))/2)
 },
 get planters(){
  const [a,b]=this.crossings;
  return [[61.16,a-1.19],[a+1.19,b-1.19],[b+1.19,91.68]]
 },
 head(u){return this.north+Math.max(0,-u)*.5},
 post(u,i){
  const first=this.head(u)+.73;
  return i===0?first:this.north+1.49+(this.south-.75-this.north-1.49)*i/(this.frames-1)
 }
};
function westOutline(margin=0){
 const {x,half,south}=westShelter,b=half-margin,n=westShelter.north+margin;
 return [[x,n],[x+b,n],[x+b,south-margin],[x-b,south-margin],[x-b,n+b*.5]]
}
const westArbor={x:-66,z:116,half:2.155,run:13.7,treeX:-69.83,crossings:[106.9,116.9,126.9]};
const westBounds=[
 [westShelter.x-westShelter.half,westShelter.x+westShelter.half,westShelter.north,westShelter.south],
 [westArbor.x-westArbor.half,westArbor.x+westArbor.half,westArbor.z-westArbor.run,westArbor.z+westArbor.run]
];
