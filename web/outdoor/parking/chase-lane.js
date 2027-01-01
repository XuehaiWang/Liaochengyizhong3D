// 北端接车棚西口，南端到东翼路口。横向铺面与树池开口共用边界。
function chaseLane(){
 const {east,walkEdge,treeX,half,pathEdge,beds,turn:end}=eastLane;
 const [,wall,north]=sitePlan.chase,south=sitePlan.courtE[3];
 const start=eastBay.roadZ+eastBay.roadWidth/2;
 const west=treeX-half,right=treeX+half,flag=0xe3ddce,edge=0xc9c5b8;
 // 教学楼墙脚退让窗台与管箍。避开筑梦楼东门台阶，保留原有室内通行。
 paving(wall,walkEdge,start,south,0xe9dfce);
 pad(wall+.184,(north+south)/2,.368,south-north,0xb7ada1,.092);
 // 路缘只高 9.2 厘米。绕楼时按各个窗台和管脚计算，不将铺砖算作墙体。
 forbid(wall+.184,(north+south)/2,.368,south-north,false,.092);
 const base=walkEdge-.083;
 pad(base,(start+south)/2,.166,south-start,edge,.097);
 for(let z=start+1.2;z<south-.02;z+=1.2)pad(base,z,.166,.022,0x888c86,.101);
 // 路缘与走道。北端与矮墙错开，南端收在通向场馆的横路之前。
 paving(east,west,start,end,0xb7ada1,.069);
 paving(right,pathEdge,56.05,end,0xe0c4a6);
 paving(right,91.05,55.25,56.05,0xe0c4a6);
 paving(west,pathEdge,start,53.60,flag,.064);
 let a=55.25;
 const R=motifSeed(13987);
 for(const [l,r] of beds){
  if(l>a)paving(west,right,a,l);
  a=r
 }
 paving(west,right,a,end);
 roadsideBeds(eastLane,R);
 // 横路上原有树列的第一棵落在南端树池，第二棵在拐弯后的铺面内。
 paving(pathEdge,97.29,92.71,end);
 const next=trunks.find(([x,z])=>x>pathEdge&&x<97.29&&z>92.71&&z<end);
 if(next)treeGrate(next[0],next[1],.79)
}
