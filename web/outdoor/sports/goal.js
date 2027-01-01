// 航拍可见两端深浅相间的门框及边线四座白色小门。支架、网深和网眼为示意。
const goalFrames=[];
function footballGoal(x,z,angle,large){
 const bar=local(x,z,angle),half=large?3.64:2.5,h=large?2.51:2.04,t=large?.14:.10;
 const depth=large?1.8:1.28,top=depth*.34,foot=.147;
 // 与横梁和球网共用位置、朝向和尺寸，供跳跃判断是否从门框上方完整越过。
 goalFrames.push({x,z,nx:Math.sin(angle),nz:Math.cos(angle),half:half-t/2,height:h+t/2,depth,top});
 function pos(u,y,d){const [X,Z]=at(x,z,angle,u,d);return [X,y,Z]}
 function stop(u,d,w,l,bottom,high=h+t/2){
  const [X,Z]=at(x,z,angle,u,d);
  forbid(X,Z,large?l:w,large?w:l,false,high,bottom)
 }
 const n=large?17:1,len=(half*2+t)/n;
 for(let i=0;i<n;i++)bar((i-(n-1)/2)*len,h,0,len,t,t,i%2?ink:white);
 for(const u of [-half,half]){
  const count=large?7:1,step=(h-t/2-.102)/count;
  for(let i=0;i<count;i++)bar(u,.102+(i+.5)*step,0,t,step,t,i%2?ink:white);
  bar(u,foot,depth/2,.09,.09,depth,white);
  bar(u,h,top/2,.077,.077,top,white);
  beam(pos(u,h,top),pos(u,foot,depth),.04,white);
  stop(u,top/2,t,top)
 }
 bar(0,foot,depth,half*2+.09,.09,.09,white);
 bar(0,h,top,half*2,.028,.028,white);
 // 后网沿斜撑向外退。头顶可进入门内，背面不能穿网，也不能沿小台阶爬上去。
 const bands=large?8:6,run=(depth-top)/bands;
 for(let i=0;i<bands;i++){
  const y=mix(h,foot,i/bands),low=mix(h,foot,(i+1)/bands),d=top+run*(i+.5);
  stop(0,d,2*half,run,low-.006,y+.006);
  for(const u of [-half,half])stop(u,d,t,run,0,y+.04)
 }
 stop(0,depth,2*half+.09,.09,0,foot+.045);
 stop(0,top/2,2*half,top+t,h-t/2);
 // 顶面、背面和两侧网绳在同一列交汇。
 const cols=large?30:20,rows=large?10:8;
 for(let j=1;j<cols;j++){
  const u=half*(2*j/cols-1);
  bar(u,h,top/2,.012,.012,top,plaster,false);
  beam(pos(u,h,top),pos(u,foot,depth),.006,plaster)
 }
 for(let j=1;j<rows;j++){
  const y=mix(h,foot,j/rows),d=mix(top,depth,j/rows);
  bar(0,y,d,half*2,.012,.012,plaster,false);
  for(const u of [-half,half])bar(u,y,d/2,.012,.012,d,plaster,false)
 }
 for(const u of [-half,half])for(let i=1;i<4;i++){
  const d=depth*i/4,y=mix(h,foot,Math.max(0,(d-top)/(depth-top)));
  bar(u,(foot+y)/2,d,.012,y-foot,.012,plaster,false)
 }
}
