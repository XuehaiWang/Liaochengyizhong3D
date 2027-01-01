// 东庭南棚。保留航拍范围和四个原柱位，钢构节点按室外轻型雨棚推定。
function courtShelter({x,z,w,d,columns,rows}){
 const top=3.46,front=z-d/2,back=z+d/2,steel=0x48595e,rail=0x65757a,zinc=0xb0b7b7;
 const halves=[-1,1];
 forbid(x,z,w,d,false,top+.043,top-.023);
 for(const a of columns)forbid(a,z,.208,d,false,top,3.115);
 for(const b of rows)forbid(x,b,w,.162,false,top,3.116);
 const post=(a,b,s,t)=>{
  const at=(h,r,l,c)=>cyl(a,h,b,r,l,c);
  at(1.82,.099,2.91,0xd8d6c9);
  at(.256,.192,.233,0xaca897);at(.376,.198,.028,0x918980);
  box(a,.405,b,.318,.035,.318,steel);at(.46,.126,.094,rail);
  at(.514,.114,.018,0x8f7460);
  for(const i of halves)for(const j of halves)cyl(a+i*.124,.437,b+j*.124,.015,.039,zinc);
  at(3.038,.118,.078,rail);box(a,3.095,b,.37,.044,.31,steel);
  for(const [from,to,r] of [[[a,2.51,b],[a+s*.793,3.18,b],.043],[[a,2.63,b],[a,3.166,b+t*.66],.032]]){
   beam(from,to,r,rail);shelterBeamSpace(from,to,2*r)
  }
  for(const i of halves){
   box(a+s*.06,2.55,b+i*.072,.173,.143,.017,steel);
   beam([a+s*.094,2.55,b+i*.078],[a+s*.094,2.55,b+i*.097],.017,zinc)
  }
  forbidRound(a,b,.198,.456);
  forbidRound(a,b,.114,.523);
  forbidRound(a,b,.099,3.28);
  forbid(a,b,.37,.31,false,3.117,3.073)
 };
 for(const [i,a] of columns.entries()){
  for(const [j,b] of rows.entries())post(a,b,1-2*i,1-2*j);
  box(a,3.22,z,.154,.177,d,steel);
  for(const h of [3.127,3.317])box(a,h,z,.208,.024,d,zinc);
  // 集水沟经偏心弯头接到柱外，管口收在格栅正上方。
  const b=rows[0],q=a+(i?1:-1)*.168;
  beam([q,3.302,front],[q,3.046,b],.042,steel);
  shelterBeamSpace([q,3.302,front],[q,3.046,b],.084);
  cyl(q,1.616,b,.041,2.89,zinc);
  forbidRound(q,b,.041,3.061,.171);
  for(const h of [.253,.71,2.19,2.94]){
   cyl(q,h,b,.048,.042,steel);box((q+a)/2,h,b,.164,.023,.032,steel)
  }
 }
 for(const b of rows){
  box(x,3.215,b,w,.185,.084,steel);
  for(const h of [3.127,3.302])box(x,h,b,w,.022,.162,rail)
 }
 // 纵檩和横档在板下投影。压条与板缝共用同一分格。
 const step=w/8;
 for(let j=0;j<=8;j++){
  const a=x-w/2+j*step;
  if(j<8)box(a+step/2,top,z,step-.02,.046,d,[0x8db7b7,0x93bfc1,0x87b5b8][j%3],0,false);
  box(a,3.389,z,.074,.103,d,rail);
  box(a,top+.03,z,.067,.026,d+.036,zinc);
  box(a,3.333,z,.098,.018,d,0x9ba9a6,0,false);
  forbid(a,z,.098,d,false,top+.043,3.324);
  for(const b of [front+.12,...rows,back-.165])cyl(a,top+.05,b,.018,.015,steel)
 }
 for(let j=1;j<=5;j++){
  const b=front+d*j/6;
  box(x,3.404,b,w,.064,.048,0x829597);
  forbid(x,b,w,.048,false,3.436,3.372)
 }
 for(const b of [front,back]){
  box(x,3.396,b,w+.096,.212,.087,0xd8d6c9);
  box(x,3.292,b,w+.108,.029,.113,rail);
  box(x,3.499,b,w+.119,.034,.118,zinc);
  forbid(x,b,w+.119,.118,false,3.516,3.2775)
 }
 box(x,3.307,front-.066,w+.08,.105,.124,steel);
 forbid(x,front-.066,w+.08,.124,false,3.3595,3.2545);
 box(x,3.367,front-.127,w+.09,.025,.038,zinc);
 for(let j=-4;j<=4;j++)box(x+j*.99,3.313,front-.098,.043,.137,.09,0x829597)
}
