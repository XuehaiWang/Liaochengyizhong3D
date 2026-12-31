// 南廊房间立面。
function southCorridorRoom({xingzhi,bay,south,frame,door,pane},x,y,i){
 // 门套与窗格都放在真正的外墙上，错开墙脚。正面可透过柱距看到前后两道门。
 const atLink=xingzhi&&y>0&&x-bay*.5<eastLink.endEast;
 function panel(u,h,z,w,H,d,color,againstWall=false){
  if(xingzhi&&againstWall){
   const front=z+d*.5;
   d=front+.004;z=front-d*.5
  }
  box(x+u,y+h,south+z,w,H,d,color,0,false)
 }
 for(let sign of [-1,1]){
  // 西端第一扇示意门会跨过玻璃转角或落到折廊屋面，接缝处只保留墙体。
  if(!atLink||sign>0){
   const u=sign*(bay*.5-1.21),handle=u-.318*sign;
   panel(u,1.36,.142,1.105,2.48,.105,frame,true);
   panel(u,1.224,.207,.964,2.18,.05,door);
   panel(u,2.426,.209,.96,.216,.042,0x495c5e);
   panel(u,1.756,.236,.587,.633,.017,frame);
   panel(u,1.756,.252,.5,.541,.022,0x475e68);
   panel(u,.286,.241,.954,.23,.024,0x647478);
   panel(handle,1.14,.261,.06,.173,xingzhi?.065:.046,0xb2b9b0);
   panel(handle+.049*sign,1.16,.301,.16,.035,.04,slate)
  }

  const w=bay*.5-2.31,c=sign*(w*.5+.216);
  panel(c,1.979,.068,w+.15,1.59,.112,frame,true);
  panel(c,1.979,.131,w,1.45,.046,pane[(i+(sign>0?1:0))%4]);
  for(let k of [-1,1])panel(c+k*w*.218,1.979,.164,.064,1.45,.045,frame);
  panel(c,2.31,.169,w,.063,.048,frame);
  panel(c,1.171,.142,w+.2,.073,.238,plaster,true)
 }
 // 门旁电子班牌不写班级、姓名和具体课表。
 if(!atLink){
  panel(-bay*.5+.345,1.74,.135,.432,.324,.077,0x364b52,true);
  panel(-bay*.5+.345,1.74,.181,.383,.281,.024,0x475e68);
  panel(-bay*.5+.345,1.839,.199,.369,.043,.013,0x78aaaa)
 }
 panel(0,3.61,.854,1.28,.083,.242,trim);
 panel(0,3.545,.854,1.13,.055,.174,0xfff4df)
}
