// 筑梦楼东端林荫路。
// 筑梦楼东端。卫星图的树冠沿球场西沿延伸到精英大道。04:15 和 05:09
// 能核对路口和球场朝向，树数、树池分段、铺面与路缘仍按模型净距推定。
const buildLane={
 east:89,treeX:92.68,half:1.28,pathEdge:96.26,
 treeZ:[111.85,116.32,122.06,126.68,133.28],
 beds:[[110.24,117.88],[120.55,128.17],[131.47,135.16]],
 get north(){return eastLane.crossRoad+eastLane.crossWidth/2},
 get doorZ(){return (sitePlan.build[2]+sitePlan.build[3])/2},
 apron:84.04,halfDepth:3.99,bend:126.8
};
