// 追梦楼南廊与筑梦楼北墙之间的两片草地。B 04:15 提供路径和横廊轮廓，
// 保留原模型的三级踏步与南棚。柱网、表面做法和高程仍为示意。
function eastCourtyard(){
 const {left,right,z,paths,stage,posts}=eastCourt,mid=(left+right)/2,width=right-left;
 const north=sitePlan.chase[3],south=sitePlan.build[2];
 tilePlaza(mid,z,width,south-north,2.68);
 pad(46.45,77.56,44.67,8.74,0x9fb095,.093);
 pad(46.45,91.03,44.67,8.68,0x9fb095,.093);
 for(const x of [27,37,53.14,64]){
  forbid(x,74.84,.94,.81,false,.12);
  batch('leaf1',x,.56,74.84,.96,.61,.8,0x708d68,x);
 }
 for(const x of [27,37,56,64]){
  forbid(x,88.56,1.35,1.16,false,.12);
  batch('leaf1',x,.64,88.56,1.28,.81,1.13,0x708d68,x);
  tree(x,92.2,4.6,1.44)
 }
 for(const [i,[span,line]] of paths.entries()){
  pathRibbon(line,span+.17,.104,0x8f9990);
  pathRibbon(line,span,.118+i*.004,0xe3ddce)
 }
 // 低台与最上一级齐平。西、东及背面在石材立面前止步，正面留出完整的踏步。
 const {x,back,foot,tread,count,rise,half,runHalf}=stage;
 const front=foot-count*tread,top=.103+count*rise;
 box(x,(top-.02)/2,(front+back)/2,half*2,top-.06,front-back,0xbeb7a9);
 pad(x,(front+back)/2,half*2+.036,front-back+.024,stone,top);
 addBarrier(x-half,back,x+half,back,.29,top);
 for(const s of [-1,1]){
  const edge=x+s*half,side=x+s*runHalf;
  addBarrier(edge,back,edge,front,.29,top);
  addBarrier(edge,front,side,front,.29,top);
  for(let j=0;j<count;j++)addBarrier(side,foot-j*tread,side,foot-(j+1)*tread,.27,.103+(j+1)*rise);
  box((edge+side)/2,top-.1,front,(half-runHalf),.086,.041,trim)
 }
 for(let i=0;i<count;i++){
  const depth=foot-i*tread,y=.103+(i+1)*rise;
  box(x,(y-.003)/2,depth-tread/2,runHalf*2,y-.045,tread,0xd7cdbb);
  box(x,y-.018,depth-tread/2,runHalf*2+.022,.036,tread+.008,plaster);
  box(x,y+.002,depth-.052,runHalf*2-.02,.007,.027,trim,0,false)
 }
 // 横廊中心与西翼穿堂中心对齐，柱脚避开三处转入口。
 pad(mid,z,width,4.74,0xbabab0,.103);
 box(mid,4.32,z,width,.32,4.12,0xd6d6cd);
 forbid(mid,z,width,4.12,false,4.506,4.16);
 box(mid,4.491,z,width,.03,3.99,0xd7dcd9);
 for(const s of [-1,1]){
  const line=z+s*1.88;
  box(mid,4.39,z+s*2.08,width,.51,.18,0xd8d6c9);
  box(mid,4.634,z+s*2.08,width,.052,.25,lip);
  box(mid,4.152,z+s*2.177,width,.057,.044,trim,0,false);
  forbid(mid,z+s*2.08,width,.18,false,4.645,4.135);
  forbid(mid,z+s*2.08,width,.25,false,4.66,4.608);
  forbid(mid,z+s*2.177,width,.044,false,4.1805,4.1235);
  box(mid,4.048,line,width,.233,.395,plaster);
  forbid(mid,line,width,.395,false,4.16,3.931);
  for(const a of posts){
   box(a,2.02,line,.34,3.84,.34,0xd8d6c9);
   box(a,.304,line,.432,.414,.432,0xaca897);
   box(a,.537,line,.468,.064,.468,lip);
   box(a,3.872,line,.505,.13,.448,plaster);
   forbid(a,line,.34,.34,false,3.806);
   forbid(a,line,.468,.468,false,.569);
   forbid(a,line,.505,.448,false,3.937,3.807)
  }
 }
 // 西侧过梁收在门洞顶面。东端在原有墙面前接住檐口。
 box(left+.121,3.997,z,.275,.386,4.37,plaster);
 box(right-.232,4.027,z,.49,.304,4.37,plaster);
 forbid(left+.121,z,.275,4.37,false,4.19,3.804);
 forbid(right-.232,z,.49,4.37,false,4.179,3.875);
 for(const a of posts){
  box(a,4.076,z,.242,.182,3.76,plaster);
  forbid(a,z,.242,3.76,false,4.167,3.985)
 }
 const p=eastCourt.shelter;
 pad(p.x,91.63,p.paving,11.65,0xbabab0,.138);
 courtPaving(eastCourt);
 courtShelter(p)
}
