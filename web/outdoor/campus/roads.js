// 校内道路。
pad(-78,0,33,10,stone,-.008);pad(-53,0,15,21,stone,-.022);
areaRoad(-26,0,78,9.4);
areaRoad(0,72,10.2,153.4);
areaRoad(buildLane.east/2,131,buildLane.east,8.4);
areaRoad(74.25,eastBay.roadZ,140.5,eastBay.roadWidth);
{
 const {west,east,crossRoad,crossWidth}=eastLane,north=eastBay.roadZ+eastBay.roadWidth/2;
 const bend=buildLane.bend;
 areaRoad((west+east)/2,(north+bend)/2,east-west,bend-north);
 // 东门前的车道向球场一侧加宽，与精英大道东端取齐。
 areaRoad((east+buildLane.east)/2,(buildLane.north+bend)/2,buildLane.east-east,bend-buildLane.north);
 areaRoad((east+235.5)/2,crossRoad,235.5-east,crossWidth)
}
areaRoad(192,144,5.5,80);
areaRoad(120,146.65,6,83.7);
areaRoad(35.05,-.08,44.1,8.8);
areaRoad(41,-14,7,26);
areaRoad(-36,100,65,4.2);
areaRoad(-9,118,4.2,35);
const laneWhite=0xece6d7,laneYellow=0xe6b448;
for(const j of [-1,1]){
 pad(.19*j,66.98,.145,119.16,laneYellow,.056);
 pad(-23,.18*j,36,.13,laneYellow,.056);
 for(const [start,end] of (j<0?[[7.5,97.7],[102.3,135.85]]:[[7.5,45.14],[53.02,126.58]])){
  pad(4.657*j,(start+end)/2,.107,end-start,laneWhite,.058)
 }
}
for(let i=-4;i<=4;i++){
 pad(i*.89,6,.49,2.45,laneWhite,.063);
 pad(i*.89,138,.49,2.45,laneWhite,.063);
 pad(-39,i*.88,2.65,.46,laneWhite,.063)
}
