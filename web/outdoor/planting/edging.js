// 车道、浅沟、缘石、种植土沿同一条边界放样。基座下沉到旧路面以下。
function avenueEdging(s,a,b){
 const mid=(a+b)*.5,d=b-a,front=5.31,inner=5.65,back=7.51;
 const base=(start,end,y,c,t=mid,len=d)=>box(s*(start+end)/2,(y-.018)*.5,t,end-start,y+.018,len,c,0,false);
 base(avenueEdge,front,.044,0xa9a597);
 base(front,inner,.143,0x898577);
 base(inner,back,.157,grass,mid,d-.28);
 base(back,back+.16,.17,stone);
 for(const sign of [-1,1])base(inner,back,.17,stone,mid+sign*(d-.14)/2,.14);
 const n=Math.ceil(d/1.17),length=d/n;
 for(let j=0;j<n;j++){
  const t=a+(j+.5)*length;
  box(s*(front+inner)*.5,.16,t,inner-front,.044,length-.012,
   [0xc2beb2,0xbbb9b2,0xc7c4ba,0xbdbcb4][(j+Math.floor(b))%4],0,false);
 }
 for(const z of lightStops(s)){
  if(z<=a||z>=b)continue;
  // 安装座与石材贴合，四角螺帽落在底板上。
  base(inner,5.752,.182,0xbdbcb4,z,.43);
  box(s*5.52,.199,z,.365,.034,.371,0x526160);
  cyl(s*5.52,.247,z,.158,.073,0x485e66);
  for(const u of [-.143,.143])for(const t of [-.144,.144])
   cyl(s*5.52+u,.227,z+t,.017,.023,0xb3b3aa);
 }
 // 错开灯脚、树干和入口，箅子落在白线外的浅沟内。
 if(d>5){
  const x=s*(avenueEdge+front)*.5,z=b-1.03;
  box(x,.049,z,.197,.01,.736,0x343f3e,0,false);
  for(const sign of [-1,1]){
   box(x+sign*.089,.056,z,.014,.012,.741,slate,0,false);
   box(x,.056,z+sign*.361,.166,.012,.019,slate,0,false)
  }
  for(let k=-5;k<=5;k++)box(x,.056,z+k*.062,.168,.012,.028,0x727d7b,0,false)
 }
}
