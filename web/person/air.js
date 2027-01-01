// 单跳蹬伸、收腿、展体，二次发力时交换领腿并转肩。动作随真实竖向速度和离地高度缩放。
function personFlight(){
 let age=0,switchAge=0;
 const ease=x=>{x=clamp(x,0,1);return x*x*(3-2*x)};
 function reset(){age=switchAge=0}
 function sample(dt,lift,velocity,jumps,reduced){
  const flying=lift>.0001||velocity!==0;
  if(!flying)reset();
  else{
   age+=dt;
   switchAge=jumps===2?switchAge+dt:0
  }
  const swap=ease(switchAge/.084),up=clamp(velocity/6,-1,1);
  const apex=1-Math.abs(up),down=Math.max(0,-up);
  const contact=down*(1-ease(lift/.64));
  const air=ease(age/.092+Math.min(lift,.4)*1.28)*(1-.85*contact);
  const drive=Math.max(0,up),scissor=swap*(1-ease(switchAge/.47));
  const twist=(reduced?.34:1)*(.14*(1-2*swap)*drive-.27*scissor);
  function limb(s){
   const lead=s*(2*swap-1);
   const spread=.115+.102*drive+.104*scissor+.04*apex;
   const forward=lead*spread+.013+.056*down;
   const foot=.061+.103*apex+.036*down+.117*scissor+
              (lead+1)*.5*(.235*drive+.067*apex+.045*scissor);
   // 领腿的对侧手臂先向前引，过最高点后双手向外打开，落地前收回。
   const arm=.08-lead*(.27+.59*drive+.24*scissor)+.28*down-.19*apex;
   const elbow=.36+.32*drive+.19*apex-lead*(.17+.22*drive)+.27*scissor;
   const open=.19+.48*apex+.19*down+.21*scissor-.10*lead;
   return {forward,foot,arm,elbow,open,toe:.14+.22*drive-.105*lead+.18*scissor}
  }
  return {flying,air,up,twist,limb,lean:.06+.16*drive+.14*scissor+.07*contact,
          tilt:.08*(1-2*swap)*apex-.14*scissor}
 }
 return {reset,sample}
}
