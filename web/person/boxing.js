// 轻点连击，允许缓存一次下一拳。每拳伸展到位只报告一次接触时机。
function personBoxing(){
 const duration=[.36,.43,.49];
 let time=2,index=0,queued=false;
 const start=i=>{index=i;time=0;queued=false};
 function strike(){
  if(time>=duration[index])start(time<duration[index]+.44?(index+1)%3:0);
  else if(time>.07)queued=true;
  return true
 }
 function sample(dt){
  const contact=time<duration[index]*.44&&time+dt>=duration[index]*.44;
  time+=dt;
  if(queued&&time>=duration[index]){
   const spare=time-duration[index];
   start((index+1)%3);time=spare
  }
  const u=time/duration[index];
  const ramp=t=>{t=clamp(t,0,1);return t*t*(3-2*t)};
  const guard=(index===0?ramp(u/.22):1)*(1-ramp((time-duration[index]-.24)/.37));
  const wind=Math.sin(pi*clamp(u/.32,0,1));
  const reach=ramp((u-.12)/.33)*(1-ramp((u-.49)/.45));
  const side=index===1?1:-1;
  return {guard,wind,reach,contact,side,hook:index===2,active:time<duration[index]+.64}
 }
 return {strike,sample,relax(){time=2;queued=false}}
}
