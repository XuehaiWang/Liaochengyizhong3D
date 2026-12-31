// 廊座按柱间净距分段。坐面、背板、支承形制及高度为示意，背靠外侧。
function gardenBench(x,z,X,Z,out,rail=timber,seat=woodTop){
 const span=Math.hypot(X-x,Z-z),b=local(x,z,Math.atan2(z-Z,X-x));
 for(let k of [-1,0,1])b(span/2,.64,k*.15,span-.14,.084,.138,k&&seat===woodTop?0xad5c46:seat);
 for(let y of [.85,1.075])b(span/2,y,out*.147,span-.14,.171,.073,rail);
 for(let t of [.17,.83]){
  b(span*t,.556,0,.098,.099,.42,rail);
  b(span*t,.869,out*.197,.075,.585,.061,rail)
 }
 // 直廊用整框。弧廊的斜座分段设阻挡，避免方形包围盒侵入弧形步道。
 if(x===X)forbid(x,(z+Z)/2,.44,span);
 else row(x,z,X,Z,Math.ceil(span/.42)+1,(u,v)=>forbid(u,v,.22,.22))
}
