// 追梦楼东侧树池与步道。
// 卫星图与 B 04:15 右缘可见追梦楼东侧有树列，靠路一侧有浅色池边。
// 高枝遮挡了地面，沿用原有株数。树池分段、步道宽度和开口为推定。
const eastLane={
 west:80.8,east:86.6,walkEdge:82.18,treeX:88.48,half:1.18,pathEdge:91.46,
 crossRoad:101,crossWidth:7.6,get turn(){return this.crossRoad-this.crossWidth/2},
 openings:[sitePlan.chase[3]-.26,eastCourt.z],
 treeZ:[58.61,62.97,67.59,73.83,79.02,87.38,90.84],
 get beds(){
  const [a,b]=this.openings;
  return [[57.08,a-1.32],[a+1.32,b-1.44],[b+1.44,95.55]]
 }
};
