/* 栋梁大道北望南。两座入口分别绕东北、西北角展开，校方近照见 docs/evidence/avenue.md。
   本地 u 从靠街墙向楼身内侧递增，l 从北墙向南递增。外挑和门扇尺寸按图估算。 */
const entrySteps=[],porchSteps=[],gymFlights=[];
// 体育馆北梯及附楼外梯都朝南上行。沿踏面中心插值，挑台上、下两层交给楼板碰撞。
function gymOuterStepHeight(x,z){
 for(const f of gymFlights){
  if(Math.abs(x-f.x)<=f.width/2&&z>=f.start&&z<f.end)
   return mix(f.low,f.high,clamp((z-f.start)/(f.end-f.start-f.flat),0,1))
 }
 return null
}
function cornerStepHeight(x,z){
 if(westGarage.contains(x,z))return westGarage.level(z);
 const gym=gymOuterStepHeight(x,z);
 if(gym!==null)return gym;
 if(z>149){
  const height=stadiumHeightAt(x,z);
  if(height!==null)return height
 }
 const poolHeight=JiulongPool.heightAt(x,z);
 if(poolHeight!==null)return poolHeight;
 if(x< -86&&Math.abs(z)<12)return canalBridge.height(x,z);
 if(x<=-avenueEdge&&x>=-43.52&&z>=10.56&&z<=49.44)return gardenWalkHeight(x,z);
 const a=eastCourt.stage;
 if(Math.abs(x-a.x)<=a.half&&z>=a.back&&z<=a.foot+a.tread/2){
  if(z<a.foot-a.count*a.tread)return a.count*a.rise;
  if(Math.abs(x-a.x)<=a.runHalf)return a.rise*clamp((a.foot+a.tread/2-z)/a.tread,0,a.count)
 }
 const t=yuanSteps;
 if(x>=t.x&&x<t.x+t.radius+.25&&Math.abs(z-t.z)<=t.radius*t.aspect+.25){
  const d=Math.hypot(x-t.x,(z-t.z)/t.aspect);
  return t.rise*clamp((t.radius+t.tread/2-d)/t.tread,0,t.count)
 }
 for(const e of entrySteps){
  const u=(x-e.x)*e.side,l=z-e.z;
  const inset=Math.min(u-e.left+.86,l-e.top+.86,e.right+.16-u,e.back+.16-l);
  if(inset>0)return Math.min(.473,inset*.535)
 }
 const [eastX,eastZ]=visitorEntries.buildEast;
 if(x>=eastX&&x<=eastX+3.10&&Math.abs(z-eastZ)<=3.5)return eastPorchHeight(x-eastX,Math.abs(z-eastZ));
 // 办公楼、逸夫楼和行知楼三面退台。侧向登阶也按边缘逐渐抬高视角。
 for(const p of porchSteps){
  const u=p.turned?z-p.z:x-p.x,v=p.turned?p.x-x:z-p.z;
  if(v<0||v>p.run+.17)continue;
  if(p.cap){
   const h=porchHeight(v,Math.abs(u),p.width);
   if(h>0)return h;
   continue
  }
  const along=(p.run+.17-v)/1.08,side=(p.width*.5+.105-Math.abs(u))/.48;
  if(side>0)return .47*Math.min(1,along,side)
 }
 // 西侧低阶按踏面中心连接为缓坡，原地跳转和步行使用同一眼高。
 const art=gymArtwork;
 const distance=Math.hypot(x-art.x,z-art.z);
 if(distance<art.radius+art.tread/2){
  const step=clamp((art.radius+art.tread/2-distance)/art.tread,0,art.count);
  return step*art.rise+Math.min(1,step)*(art.first-gymWestSteps.grade-art.rise)
 }
 const e=gymWestSteps;
 const run=e.count*e.tread,foot=e.x-e.landing-run;
 if(Math.abs(z-e.z)<=e.width/2&&x<=e.x&&x>foot-e.tread/2){
  return (e.height-e.grade)*Math.min(1,(x-foot+e.tread/2)/run)
 }
 return 0
}
