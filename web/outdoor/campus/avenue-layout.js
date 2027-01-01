// 林荫道现存照片可见低路缘、粉花与对面的绿篱。三处园路开口和尺寸按漫游净距推定。
// 每个入口给出中心 z 和浅色面层宽度。深色边条和花池分界共用同一个端点。
const gardenMouths=[[13.42,1.57],[26,1.79],[41,1.79]];
const gardenRim=.105,gardenJoin=7.92,avenueEdge=5.1;
const westGaps=gardenMouths.map(([z,w])=>[z-w/2-gardenRim,z+w/2+gardenRim]);
const avenueBeds=[
 [-1,8.45,westGaps[0][0]],
 [-1,westGaps[0][1],westGaps[1][0]],
 [-1,westGaps[1][1],westGaps[2][0]],
 [-1,westGaps[2][1],52.36],
 [1,8.35,21.16],[1,28.28,40.05],[1,41.73,43.42]
];
const treeLights=[12,33,48,79,99,124,137];
// 东边的路灯原在停车棚横路的车道里，移至路口北面的短树池。
const lightStops=s=>treeLights.map(z=>s>0&&z===48?42.46:z);
for(let s of [-1,1]){
 for(let [a,b] of [[9,39],[44.8,48.1],[86,93],[116,125]]){
  if(s<0&&a===86)continue;
  // 北段花池与路口铺装一起在 planting.js 中生成，东侧末株从车道移到路口树池，保留折廊前的通道。
  if(a>=86)bed(s*6.55,(a+b)*.5,1.77,b-a);
  row(s*6.57,a,s*6.57,b,Math.floor((b-a)/8)+1,(x,z)=>tree(x,s>0&&a===44.8?42.59:z,rnd(11.8,14.35),a<50?rnd(3.78,4.49):rnd(3.12,3.83)))
 }
 for(const z of lightStops(s))avenueLamp(5.52*s,z);
 avenue(-34,6.95*s,-9,6.95*s,4,11,3.55);
 for(let x of [-34,-18,-6])lamp(x,5.42*s,0)
}
// 路牌设在路缘外，双面可读，不占精英大道西口。
for(const [text,x,z,angle] of [['栋梁大道',-6.3,5,pi],['精英大道',13.64,135.58,-pi/2]]){
 forbidRound(x,z,.147,.396);forbidRound(x,z,.068,3.26);
 cyl(x,x<0?1.64:1.55,z,.068,x<0?3.24:3.06,slate);
 cyl(x,.216,z,.147,.36,0xa69f93);
 const post=local(x,z,angle),offset=x<0?0:-.81;
 const b=(u,y,...args)=>post(offset+u,y-(x<0?0:.19),...args);
 b(0,2.979,0,2.34,.61,.14,0x335452);
 for(const side of [-1,1]){
  b(0,2.979,side*.074,2.294,.566,.015,0xdbd6bb);
  b(0,2.979,side*.086,2.255,.526,.014,0x265557);
  const [a,c]=at(x,z,angle,offset,side*.103);
  plaque(text,a,x<0?2.987:2.797,c,1.92,.414,angle+(side<0?pi:0),'#fbf4df')
 }
}
