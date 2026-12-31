/* 《回忆聊城一中》02:02。镜头左侧是红墙和绿带，右侧是沿街停车棚。
   按同学提供的方位，把连廊当作西侧远景。尺寸、后沿和照片外的面为推定。 */
// 行知楼东墙与停车棚西口。按现有斜墙留出窗前小路，保留东侧校界。
// 02:02 可见路面和高枝，拐角铺法、排水沟与树池为推定。
function eastWalk(){
 const [corner,turn]=eastFenceCorner,[tip,top]=eastFenceNorth;
 const [,wall,north,south]=sitePlan.xWing;
 const left=sitePlan.yifu[0],entry=sitePlan.yifu[3]+1.06;
 const line=t=>corner+(tip-corner)*(turn-t)/(turn-top);
 const end=eastBay.x-eastBay.len/2-.8,front=eastBay.roadZ-eastBay.roadWidth/2;
 const stripColor=0x8b9189;
 // 从楼南侧绕到北院。窗台外挑 0.278 米，东南落水管的卡箍更宽。
 forbid(wall+.14,(north+south)/2,.28,south-north);
 const pipe=south-.38;
 forbid(wall+.18,pipe,.36,.124);
 slab([[left,entry],[line(entry),entry],[corner,turn],[wall,turn],[wall,north],[left,north]],.058,.064,0xe3ddce).name='xingzhi-east-path';
 pad((corner+end)/2,(front+turn)/2,end-corner,front-turn,0xe3ddce,.062);
 const behind=eastBay.z-eastBay.span/2-.04;
 pad(end+.46,(turn+behind)/2,.92,behind-turn,0xe3ddce,.062);
 pad((wall+corner)/2,(behind+turn)/2,corner-wall,behind-turn,0xe3ddce,.057);
 for(const [l,r,a,b] of [[left,line(entry),entry,north],[wall,line(north),north,turn],[wall,end,turn,front]])
  mapRoads.push([(l+r)/2,(a+b)/2,r-l,b-a]);
 // 校墙基脚随北侧斜线转向棚后，窗台下另铺一圈窄石带。
 for(const [d,w,h,y,c] of [[.204,.069,.416,.237,stripColor],[.24,.051,.056,.44,trim]]){
  strip(line(entry)-d,entry,corner-d,turn+d,w,h,y,c);
  strip(corner-d,turn+d,end+.92,turn+d,w,h,y,c)
 }
 pad(wall+.189,(north+south)/2,.378,south-north,0xb9ada0,.077);
 pad(wall+.413,(north+south)/2,.07,south-north,stripColor,.066);
 eastOutlet(wall,pipe,.086);
 // 由廊下红砖过渡到棚边浅色铺地，覆盖原先在路口提前露出的沥青段。
 for(const [u,w,c] of [[corner+.056,.112,0xb39e8c],[end-.068,.136,trim]]){
  pad(u,(front+turn)/2,w,front-turn,c,.069);
  for(let i=1;i<9;i++)pad(u,mix(turn,front,i/9),w,.017,stripColor,.074)
 }
}
