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
 // 东立面沿用楼体已登记的立管和箍位，补接口、固定件与背板，保持外沿净距。
 const height=sitePlan.xWing[4]*3.82;
 for(let i=0;i<sitePlan.xWing[4];i++){
  const y=i*3.82;
  for(const h of [y+.88,y+2.69]){
   box(wall+.107,h,pipe,.062,.154,.226,0x65757a,0,false);
   box(wall+.199,h,pipe,.207,.055,.139,0x647478,0,false);
   for(const s of [-1,1])beam([wall+.131,h,pipe+s*.087],[wall+.158,h,pipe+s*.087],.017,0x48595e)
  }
  box(wall+.216,y+.395,pipe,.121,.121,.14,0xb0b7b7,0,false);
  box(wall+.216,y+.353,pipe,.131,.027,.148,0x65757a,0,false)
 }
 box(wall+.214,height+.29,pipe,.113,.64,.136,0xb0b7b7);
 box(wall+.214,height+.612,pipe,.221,.22,.22,0x829597);
 // 深灰排水槽沿校界，石板向斜墙收边。罩面避开楼脚石带与小箅，井盖齐平。
 const drain=z=>line(z)-.395;
 const l=wall+.454;
 xingzhiFinish.quad([l,.061,turn],[drain(turn)-.082,.061,turn],
  [drain(north)-.082,.061,north],[l,.061,north],0xc8bfaa);
 xingzhiFinish.wall(wall+.097,south,wall+.097,north,.079,.774,0xc9ccc5);
 strip(drain(entry),entry,drain(turn),turn,.157,.028,.052,0x65757a,false);
 strip(drain(entry),entry,drain(turn),turn,.083,.015,.061,0x3e4543,false);
 const bays=Math.ceil((turn-entry)/3.23);
 for(let j=0;j<=bays;j++){
  const z=mix(entry,turn,j/bays),x=line(z);
  box(x-.233,1.183,z,.063,1.457,.245,0xeae7dc,0,false);
  box(x-.238,1.844,z,.087,.084,.297,0xacb7a9,0,false);
  box(x-.232,.303,z,.086,.494,.278,0xaca897,0,false);
  const t=z+.42;
  if(j===bays)continue;
  const Z=mix(entry,turn,(j+1)/bays);
  xingzhiFinish.wall(x-.209,z,line(Z)-.209,Z,.461,1.887,j%3===0?0xcdc7b7:0xd6d2c3);
  xingzhiFinish.wall(x-.244,z,line(Z)-.244,Z,.061,.412,0x989a8c);
  const cx=drain(t);
  pad(cx,t,.204,.428,0x48595e,.071);
  for(let k=-3;k<=3;k++)pad(cx,t+k*.053,.192,.022,0x829597,.078);
  if(j>0)pad((l+cx-.091)/2,t,cx-.091-l,.011,0x85877e,.065)
 }
 xingzhiFinish.flush({left:l,near:drain(north)-.082,far:drain(turn)-.082,start:north,end:turn,pipe});
 // 由廊下红砖过渡到棚边浅色铺地，覆盖原先在路口提前露出的沥青段。
 for(const [u,w,c] of [[corner+.056,.112,0xb39e8c],[end-.068,.136,trim]]){
  pad(u,(front+turn)/2,w,front-turn,c,.069);
  for(let i=1;i<9;i++)pad(u,mix(turn,front,i/9),w,.017,stripColor,.074)
 }
}
