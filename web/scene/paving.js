// 铺地与行走高度采样。
// 复用场景铺装的顶面高度。略过细线和立面压条，免得猫踩过标线时起伏。
const pavingSurfaces=[];
function pavingSurface(x,z,w,d,y,a){
 if(w<.4||d<.4||y<-.05||y>.09)return;
 pavingSurfaces.push({x,z,u:w/2,v:d/2,y,co:Math.cos(a),si:Math.sin(a)})
}
function pad(x,z,w,d,c,y=.03,a=0){
 pavingSurface(x,z,w,d,y,a);
 return box(x,y-.032,z,w,.064,d,c,a,false)
}
function strip(x,z,X,Z,w,h,y,c,cast=true){
 let dx=X-x,dz=Z-z;
 const length=Math.hypot(dx,dz)+.015,angle=Math.atan2(-dz,dx);
 pavingSurface((x+X)*.5,(z+Z)*.5,length,w,y+h/2,angle);
 box((x+X)*.5,y,(z+Z)*.5,length,h,w,c,angle,cast)
}
function chain(pts,w,h,y,c,closed=false,cast=true){
 for(let i=0;i<pts.length-(closed?0:1);i++)strip(...pts[i],...pts[(i+1)%pts.length],w,h,y,c,cast)
}
