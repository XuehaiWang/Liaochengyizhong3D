// 照片 19 的单黄线、白边和路缘。给教学楼南门、树阵与球场留平接开口。
(function eliteStreet(){
 const R=motifSeed(1923);
 const turnX=buildLane.east-4.1,r=4.1,tangent=turnX-r;
 pad((5.18+tangent)/2,131,tangent-5.18,.124,laneYellow,.055);
 const bend=[];
 for(let j=0;j<=14;j++){
  const a=j*pi/28;
  bend.push([tangent+r*Math.sin(a),131-r+r*Math.cos(a)])
 }
 chain(bend,.124,.01,.05,laneYellow,false,false);
 pad(turnX,(buildLane.north+131-r)/2,.124,131-r-buildLane.north,laneYellow,.055);
 // 外侧白线沿同一个弯心收口，开口避开东门踏步。
 pad((5.52+tangent)/2,134.32,tangent-5.52,.109,laneWhite,.057);
 const outer=bend.map(([u,v])=>[tangent+(u-tangent)*(r+3.32)/r,131-r+(v-131+r)*(r+3.32)/r]);
 chain(outer,.109,.01,.052,laneWhite,false,false);
 for(const [lo,hi] of [[111.78,117.44],[120.78,126.9]]){
  pad(turnX+3.32,(lo+hi)/2,.11,hi-lo,laneWhite,.057)
 }
 for(const [l,h] of [[5.52,20.2],[24.83,39.88],[50.34,64.78],[69.74,80.31]]){
  pad((l+h)/2,127.44,h-l,.109,laneWhite,.057)
 }
 for(const [l,h] of [[20.2,24.83],[39.88,50.34],[64.78,69.74]]){
  const n=Math.round((h-l)/2.34);
  for(let j=0;j<n;j++)pad(l+(h-l)*(j+.5)/n,127.44,(h-l)/n*.56,.097,laneWhite,.057)
 }
 // 分段石缘，短斜坡与平口相接。只在路肩布置，保留原步行高度采样。
 function edge(lo,hi,v,alongX){
  const count=Math.ceil((hi-lo)/1.07),size=(hi-lo)/count;
  for(let j=0;j<count;j++){
   const u=lo+size*(j+.5),h=Math.min(1,(j+.6)/2,(count-.4-j)/2)*.072+.048;
   const b=local(alongX?u:v,alongX?v:u,alongX?0:pi/2);
   b(0,h*.5,0,size-.012,h,.18,R()>.25?0xbab4a6:0xa69f93,false);
   b(0,h-.013,0,size-.016,.019,.192,0xbab4a6,false)
  }
 }
 for(const [a,b] of [[6.32,19.98],[24.94,39.39],[50.95,64.64],[69.97,78.85]])edge(a,b,126.757,true);
 for(const [a,b] of [[6.12,17.4],[22.3,30.2],[33.4,40.8],[49.8,62.44],[65.2,74.4]])edge(a,b,135.241,true);
 for(const s of [-1,1])for(const [a,b] of [[86.2,92.82],[116.08,125.08]])edge(a,b,5.15*s,false);
})();
