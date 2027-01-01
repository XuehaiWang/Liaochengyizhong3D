// 鸟瞰地标与屏幕投影。
const marks=[
 ['西门',-44,8,-9,'westgate'],['玻璃连廊',avenueCenter,avenueLink.deck,(avenueLink.north+avenueLink.south)/2,'glasslink'],['田径场',pitchCenter[0],0,pitchCenter[1],'stadium'],['东侧停车棚',eastBay.x,3.52,eastBay.z,'eastbay'],['办公楼',-5,12,-36,'office'],
 ['筑梦楼',51,17,106,'zhumeng'],['地理园',-27,7,25,'globe'],['九龙池',-40.6,4,118.25,'pool'],['篮球场',hoops.x,1.2,hoops.z,'basketball'],['逸夫教学楼',68,17,-11,'forecourt'],
 ['圆梦楼',-46,17,78,'yuan'],['行知楼',55,22,24,'xingzhi'],['追梦楼',56,17,62,'chase'],['主席台',stageX,10,stadiumPlan.z+1,'grandstand'],['体育馆',155,27,151,'gymfront']
].map(([name,x,y,z,id])=>{
 if(!placeBook.get(id))throw new Error('鸟瞰地标未登记 '+id);
 let el=document.createElement('button');el.className='mark'+(id==='westgate'?' first':'');el.textContent=name;el.hidden=true;el.title='前往'+name;
 $('#labels').append(el);el.onclick=()=>jump(id);return {el,p:v(x,y,z),id,w:24+name.length*12.5}
});
function positionLabels(){
 let rects=[],budget=ow<570?4:distance>370?9:14;
 for(let {el,p,w,id} of marks){
  let s=p.clone().project(camera),x=(s.x+1)*ow/2,y=(1-s.y)*oh/2-19;
  let visible=(study?study.pins:showPins)&&mode==='orbit'&&s.z>=-1&&s.z<=1&&x>w/2+8&&x<ow-w/2-8&&y>57&&y<oh-121&&rects.length<budget;
  if((x<280&&y<130)||(x>ow-390&&y<115)||(x>ow-110&&y>oh-309)||(x<190&&y>oh-147))visible=false;
  if(ow<570&&id==='office')visible=false;
  if(visible&&rects.some(([a,b,c])=>Math.abs(y-b)<55&&Math.abs(x-a)<(w+c)/2+14))visible=false;
  if(visible){
   el.style.left=Math.round(x)+'px';el.style.top=Math.round(y)+'px';rects.push([x,y,w]);
  }
  el.hidden=!visible
 }
}
