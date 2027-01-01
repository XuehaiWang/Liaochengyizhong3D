// 廊座按柱间净距分段。坐面、背板、支承形制及高度为示意，背靠外侧。
function gardenBench(x,z,X,Z,out,rail=timber,seat=woodTop){
 const span=Math.hypot(X-x,Z-z),b=local(x,z,Math.atan2(z-Z,X-x));
 for(let k of [-1,0,1])b(span/2,.64,k*.15,span-.14,.084,.138,k&&seat===woodTop?0xad5c46:seat);
 for(let y of [.85,1.075])b(span/2,y,out*.147,span-.14,.171,.073,rail);
 for(let t of [.17,.83]){
  b(span*t,.556,0,.098,.099,.42,rail);
  b(span*t,.869,out*.197,.075,.585,.061,rail)
 }
 // 按柱间方向分开坐面与椅背。弧廊不用多个小方框，避免挤占过道。
 const straight=x===X,back=out*(straight?.183:.147);
 const u=back*(z-Z)/span,v=back*(X-x)/span;
 const insetX=.07*(X-x)/span,insetZ=.07*(Z-z)/span;
 flatRail(x+insetX,z+insetZ,X-insetX,Z-insetZ,straight?.496:.438,straight?.7:.682);
 flatRail(x+u+insetX,z+v+insetZ,X+u-insetX,Z+v-insetZ,.08,straight?1.15:1.162)
}
