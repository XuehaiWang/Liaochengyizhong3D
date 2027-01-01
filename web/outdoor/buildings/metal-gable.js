// 北院与东翼配楼同为蓝色长屋面。两坡、封檐板和山墙由同一条屋脊推算。
// 东翼低屋面依据本地卫星图和 B 05:09。坡向、脊高与檐口做法为推定。
function metalGable(id,rise,color,overhang=-.025){
 const [x,z,w,d]=dimension(id),wall=sitePlan[id][4]*3.82;
 const half=d*.5+overhang,eave=wall+.79,ridge=eave+rise;
 const slope=Math.atan2(rise,half),run=Math.hypot(half,rise);
 const ends=[];
 for(const s of [-1,1]){
  const tilt=new T.Quaternion().setFromAxisAngle(v(1,0,0),s*slope);
  const y=(eave+ridge)/2,Z=z+s*half/2;
  batch('box',x,y,Z,w+.38,.174,run,color,0,true,tilt);
  // 两侧分别沿坡面分段，保留天沟下方的路面。脊瓦、卷边独立收口。
  const segments=Math.ceil(rise/.10),thick=.102/Math.cos(slope);
  for(let i=0;i<segments;i++){
   const a=i/segments,b=(i+1)/segments;
   forbid(x,z+s*half*(1-(a+b)/2),w+.429,half/segments,false,
    eave+rise*b+thick,eave+rise*a-thick)
  }
  for(const side of [-1,1])
   batch('box',x+side*(w*.5+.173),y,Z,.083,.204,run,0xb4cedb,0,true,tilt);
  const X=x+s*w/2,peak=[X,ridge,z],span=Math.min(d*.5,half),a=z-s*span,b=z+s*span;
  const A=[X,eave-.19,a],B=[X,eave-.19,b];
  ends.push(...A,X,eave,a,...peak, ...A,...peak,...B, ...B,...peak,X,eave,b);
  if(overhang>0){
   // 低屋面向外挑出，卷边落在天沟上。凸起接缝与金属面板的横向间隔对齐。
   const edge=z+s*half;
   forbid(x,edge,w+.433,.166,false,eave+.003,eave-.195);
   forbid(x,edge+s*.076,w+.447,.052,false,eave+.0095,eave-.0415);
   box(x,eave-.096,edge,w+.433,.198,.166,0x45666f);
   box(x,eave-.016,edge+s*.076,w+.447,.051,.052,0xb4cedb);
   for(let n=Math.ceil((x-w/2+.18)/2.16);n*2.16<x+w/2-.18;n++){
    batch('box',n*2.16,y+.093,Z,.034,.034,run-.056,0x5a88aa,0,false,tilt)
   }
  }
 }
 faces(ends,white).name='gable-'+id;
 forbid(x,z,w+.46,.275,false,ridge+.162,ridge-.002);
 box(x,ridge+.08,z,w+.46,.164,.275,0xb4cedb)
}
