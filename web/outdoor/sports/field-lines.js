// 运动场地标线。
function sportsMarkings(){
 // 场线合在一个网格中。内外缘共用采样角，让直道、弯道和圆弧首尾相接。
 const line=0xf6f8f5,paint=[];
 function quad(a,b,c,d){paint.push(...a,...b,...c,...a,...c,...d)}
 function pitch(x,z,w,d,y=.117){
  quad([x-w/2,y,z-d/2],[x-w/2,y,z+d/2],[x+w/2,y,z+d/2],[x+w/2,y,z-d/2])
 }
 function outline(x,z,w,d,y=.117,t=.11){
  for(const s of [-1,1]){
   pitch(x+w*.5*s,z,t,d-t,y);
   pitch(x,z+d*.5*s,w+t,t,y)
  }
 }
 function band(inside,outside,y,closed=false){
  const n=inside.length,point=([x,z])=>[x,y,z];
  for(let i=0;i<(closed?n:n-1);i++){
   const j=(i+1)%n;
   quad(point(inside[i]),point(inside[j]),point(outside[j]),point(outside[i]))
  }
 }
 function circle(x,z,r,h=.117,a=0,dt=tau,w=.11){
  const count=Math.ceil(dt*Math.sqrt(r)*7);
  const arc=radius=>Array.from({length:count+1},(_,i)=>{
   const q=a+dt*i/count;
   return [x+radius*Math.cos(q),z+radius*Math.sin(q)]
  });
  band(arc(r-w/2),arc(r+w/2),h)
 }
 return {line,paint,quad,pitch,outline,band,circle}
}
