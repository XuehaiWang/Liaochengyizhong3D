// 圆梦楼东翼、东庭西翼的首层穿堂。墙线沿用总图，灯槽、石脚和滴水线为示意。
// 入口与吊顶在简模切换后仍然保留。碰撞只贴柱脚、楼板和灯具，不封住跨中。
function passageLining(x,z,w,gap,soffit){
 const edge=gap/2,warm=x<0;
 const skirting=warm?0x9a8c7d:0x848f8b,stoneEdge=warm?0x776e66:0x596763;
 box(x,soffit+.11,z,w+.48,.22,gap+.48,plaster);
 forbid(x,z,w+.48,gap+.48,false,soffit+.22,soffit);
 pad(x,z,w+2,gap,stone,.064);
 for(const side of [-1,1]){
  const face=z+side*edge,outer=x+side*w/2;
  // 灰色石材墙脚在入口向下加深，墙根与收口条间保留细缝。
  box(x,.34,face,w,.55,.163,skirting);
  box(x,.124,face,w,.121,.18,stoneEdge);
  box(x,.634,face,w,.031,.191,0xafa99b,0,false);
  for(let k=-5;k<=5;k++)box(x+k*w/12,.389,face,.013,.447,.167,0x726d65,0,false);
  // 沿墙收边和旧色踢脚，门槛石与外部铺装齐平。
  box(x,.081,face-side*.168,w,.026,.174,stoneEdge,0,false);
  box(x,.092,face-side*.269,w,.012,.033,skirting,0,false);
  box(x,soffit-.085,face,w,.17,.23,0xc2bdb0,0,false);
  box(x,soffit-.18,face,w,.022,.18,0x8f8c83,0,false);
  box(outer,.077,z,.47,.024,gap-.45,skirting,0,false);
  for(const inset of [-.208,.208])box(outer+inset,.09,z,.018,.006,gap-.46,stoneEdge,0,false);
  for(const end of [-1,1]){
   const a=x+end*w/2;
   box(a,1.87,face,.43,3.74,.38,white);
   box(a,.382,face,.476,.642,.432,0x908d81);
   box(a,.144,face,.488,.16,.444,0x726d65);
   box(a,.726,face,.493,.044,.453,0xb5b0a3);
   box(a,soffit-.115,face,.487,.23,.421,0xd3d1c6);
   forbid(a,face,.43,.38,false,3.74);
   forbid(a,face,.487,.421,false,soffit,soffit-.23);
   forbid(a,face,.493,.453,false,.748)
  }
  box(outer,soffit-.029,z,.129,.058,gap-.38,0xaaa798,0,false);
  box(outer+side*.035,soffit-.063,z,.013,.01,gap-.42,0x655e55,0,false);
  forbid(outer,z,.129,gap-.38,false,soffit,soffit-.068)
 }
 for(let j=-1;j<=1;j++){
  const u=x+j*w/3;
  box(u,soffit-.025,z,1.216,.052,.266,0x697674,0,false);
  box(u,soffit-.066,z,1.137,.031,.184,0xe6e3ce,0,false);
  forbid(u,z,1.216,.266,false,soffit,soffit-.082)
 }
}

// 教学楼外壳和窗格。
function building(x,z,w,d,n,style=0,sides='snwe',base=0,passage=0,facade={}){
 const skin=style===2?faceTile:style===1?cladding:white;
 let floor=style===2?3.95:3.82,H=floor*n,skyline=H+base;
 if(passage){
  const wall=(d-passage)*.5;
  box(x,(H+floor)/2,z,w,H-floor,d,skin);footprints.push([x,z,w,d,false]);
  forbid(x,z,w,d,false,skyline,floor);
  for(let s of [-1,1]){
   const a=z+s*(passage+wall)*.5;
   box(x,floor*.5,a,w,floor,wall,skin);
   box(x,.41,a,w+.15,.74,wall+.12,trim);
   forbid(x,a,w,wall,false,floor)
  }
  const saved=showProxy;
  showProxy=false;
  approx(()=>passageLining(x,z,w,passage,floor-.21));
  showProxy=saved;
 }else box(x,base+H/2,z,w,H,d,skin);
 if(!base&&!passage){
  forbid(x,z,w,d,true,skyline);
  box(x,.41,z,w+.18,.74,d+.18,0xd3d9d6);
  ao(x,z,w*1.56+6,d*1.48+6,.065);
  for(let s of [-1,1]){
   row(x-w*.48,z+s*d/2,x+w*.48,z+s*d/2,Math.floor(w/4)+1,(a,b)=>ao(a,b,11.8,6,.051));
   row(x+w*.5*s,z-d*.46,x+w*.5*s,z+d*.46,Math.floor(d/4)+1,(a,b)=>ao(a,b,6,11,.051))
  }
 }
 // 楼板外挑和女儿墙只在各自的高度挡人。教学楼的简模压边随外壳撤掉。
 function rim(X,Z,W,D,top,bottom){
  forbid(X,Z,W,D,false,top,bottom);
  proxyPosts[showProxy]?.add(blocks.at(-1))
 }
 if(style===2)box(x,base+3*floor-.04,z,w+.055,1.01,d+.055,0xb0b9d4,0,false);
 else for(let t=1;t<n;t++){
  const y=base+t*floor,rise=style===1?.16:.09;
  rim(x,z,w+.33,d+.33,y+rise,y-rise);
  rim(x,z,w+.2,d+.2,y-.157,y-.203);
  box(x,base+t*floor,z,w+.33,style===1?.32:.18,d+.33,style===1?0xd6cabc:plaster,0,false);
  box(x,base+t*floor-.18,z,w+.2,.046,d+.2,0xa59f92,0,false)
 }
 box(x,skyline-.05,z,w+.68,.35,d+.68,lip);
 rim(x,z,w+.68,d+.68,skyline+.125,skyline-.225);
 const deck=style===2||z>82&&z<86&&x>0?0x828486:z<0&&x<31?0x837e72:style===1||x<0&&z>65?0xd5ccb8:roof;
 box(x,skyline+.16,z,w-.45,.15,d-.45,deck);
 rim(x,z,w-.45,d-.45,skyline+.235,skyline+.085);
 for(let s of [-1,1]){
  rim(x+w*.5*s,z,.29,d+.3,skyline+.77,skyline-.05);
  rim(x,z+d*.5*s,w+.17,.29,skyline+.77,skyline-.05);
  rim(x,z+d*.5*s,w+.31,.418,skyline+.8115,skyline+.7485);
  box(x+w*.5*s,skyline+.36,z,.29,.82,d+.3,white);
  box(x,skyline+.36,z+d*.5*s,w+.17,.82,.29,white);
  box(x,skyline+.78,z+d*.5*s,w+.31,.063,.418,0xe4dccf);
 }
 let bay=style===1?3.4:style===3?4.4:3.68;
 for(let [side,angle,len,offset] of [['s',0,w,d/2],['n',pi,w,d/2],['e',east,d,w/2],['w',westFace,d,w/2]]){
  if(!sides.includes(side))continue;
  const count=Math.max(1,Math.floor((len-.8)/bay)),span=(len-1.18)/count;
  // 圆梦楼朝天井的三面由 courtGalleries 单独生成，跳过窗格时保持后续树木的随机序列。
  if(side===facade.courtSide){
   for(let j=0;j<count*n;j++)rnd();
   continue
  }
  const b=local(x,z,angle),r=offset+.04;
  // 仅给原来用整条碰撞带的窄巷登记首层细部，随实体窗宽和朝向逐段收口。
  const close=facade.gutter||side==='e'&&(facade.eastSills||facade.eastDrain);
  function ledge(u,len,depth,bottom,top){
   const turned=side==='w'||side==='e';
   forbid(...at(x,z,angle,u,offset+depth/2),turned?depth:len,turned?len:depth,false,top,bottom);
   if(proxyPosts[showProxy])proxyPosts[showProxy].add(blocks.at(-1))
  }
  if(close)ledge(0,len,.09,0,.78);
  // 北墙与南墙的局部横轴相反，先按世界坐标裁去与邻楼共墙的窗洞。
  const sign=side==='n'||side==='e'?-1:1;
  const limit=(side==='s'?facade.southWindowEnd:side==='n'?facade.northWindowEnd:null)??Infinity;
  const axis=u=>(side==='s'||side==='n'?x:z)+sign*u;
  const entry=facade.entry?.side===side?facade.entry:null;
  const atDoor=(u,width)=>entry&&Math.abs(axis(u)-entry.center)<(entry.width+width)/2;
  const frame=style===2?0x275e59:style===1?0x455455:0x546162;
  for(let j=0;j<=count;j+=5){
   const u=-len/2+.38+span*j;
   if((passage&&Math.abs(u)<passage*.5+.19)||axis(u)+.07>limit||atDoor(u,.12))continue;
   b(u,base+H/2,r+.174,.093,H,.105,0xb5ad9e);
   if(close){
    ledge(u,.093,.267,0,H);
    ledge(u,.121,.359,.8425,.9175)
   }
   if(facade.eastDrain&&side==='e')approx(()=>eastOutlet(x+w/2,axis(u),.106));
   if(facade.gutter&&(side==='n'||side==='s')){
    b(u,skyline+.367,r+.265,.112,.705,.119,trim);
    b(u,skyline+.503,r+.272,.159,.055,.167,slate);
    b(u,skyline+.66,r+.265,.17,.129,.168,trim);
    b(u,.061,r+.292,.54,.033,.38,0x455253,false);
    for(let j=-3;j<=3;j++)b(u+j*.07,.084,r+.292,.028,.021,.347,slate,false)
   }
   for(let q=0;q<n;q++)b(u,base+q*floor+.88,r+.138,.121,.075,.362,0x766f63,false)
  }
  for(let j=0;j<count;j++){
   const center=-len/2+.59+span*(j+.5),stair=style===1&&(j%6===4);
   const size=span*(style===1?(stair?.61:.79):style===3?.82:.654);
   const cut=Math.max(0,axis(center)+size/2+.14-limit);
   const W=size-cut,u=center-sign*cut/2;
   // 不生成细缝窗，仍保留原先的随机调用顺序，以免改变其它楼和树的外观。
   if(W<.72){for(let i=0;i<n;i++)rnd();continue}
   const overDoor=atDoor(u,W+.28);
   if(stair&&!passage){b(u,base+H*.5,r+.01,W+.72,H-.68,.12,trim);b(u,base+H*.5,r+.12,W-.33,H-.83,.18,glass,false)}
   if(style===1&&j%3===0&&!passage){
    const start=atDoor(center-span/2,.32)?4.615:0;
    if(close)ledge(center-span/2,.32,.315,start,H);
    b(center-span/2,base+(H+start)*.5,r+.075,.32,H-start,.4,white)
   }
   for(let i=0;i<n;i++){
    const y=base+floor*(i+.52)+.12+(i===1&&overDoor?.055:0),wh=style===1?2.36:style===3?2.59:1.98;
    let windowColor=[0x718b8e,0x8fa1a4,0x768e92,0x81999b,0x72868a][Math.floor(rnd(0,5))];
    if(!i&&overDoor)continue;
    if(passage&&!i&&Math.abs(u)<passage*.5+W*.48)continue;
    if(!i&&close){
     if(stair&&!passage)ledge(u,W,.305,.35,3.99);
     else{
      ledge(u,W+.28,.278,y-wh/2-.146,y-wh/2-.04);
      ledge(u,W+.16,.148,y-wh/2-.04,y+wh/2+.095)
     }
    }
    if(stair&&!passage){b(u,y,r+.228,.1,3.7,.07,white,false);b(u,y-1.19,r+.22,W,1,.09,white,false);continue}
    b(u,y,r,W+.16,wh+.19,.115,frame,false);
    b(u,y,r+.052,W,wh,.112,windowColor,false);
    b(u,y-wh/2-.093,r+.093,W+.28,.106,.29,style===2?0xc1c4bc:0xebe3d6);
    b(u,y+wh/2+.05,r+.106,W+.14,.082,.156,frame,false);
    for(let k of [-1,1]){
     b(u+W*.258*k,y,r+.139,.077,wh,.071,frame,false);
     if(style===2){
      b(u+W*.377*k,y+.49,r+.149,W*.237,.072,.061,frame,false);
      if((j+i+k*3)%4)b(u+W*.377*k,y-wh*.13,r+.123,W*.202,wh*.69,.018,0x565754,false)
     }
    }
    if(style!==2)b(u,y+.49,r+.135,W,.069,.07,frame,false);
    if(i>0&&n>=3&&style!==3&&(style===2?j%3!==0:j%3===1)){
     const side=j%3===1?1:-1;
     const X=u+(style===2?.443:.353)*W*side,Y=y-wh*.5-.405;
     if(axis(X)+.51>limit||(i===1&&atDoor(X,1.03)))continue;
     b(X,Y,r+.323,.864,.584,.448,0xeceadd);
     b(X,Y,r+.555,.842,.544,.021,0xe6e2d5,false);
     for(let k of [-1,1])b(X+.292*k,Y-.327,r+.264,.055,.068,.627,slate,false);
     b(X+.489*side,Y+.91,r+.143,.027,1.79,.033,0x4e5050,false)
    }
   }
  }
 }
 if(w>24&&n>2&&z<5&&style!==3){
  for(const s of [-1,1]){
   const a=x+s*(w/2-4.15);
   rim(a,z,5.34,d*.52,skyline+1.89,skyline+.11);
   rim(a,z,5.68,d*.52+.46,skyline+2.075,skyline+1.865);
   box(a,skyline+1,z,5.34,1.78,d*.52,plaster);box(a,skyline+1.97,z,5.68,.21,d*.52+.46,white);
   for(let k of [-1.4,0,1.4])box(a+k,skyline+1.02,z+d*.26+.042,.75,.52,.1,slate)
  }
  for(let i=-w/2+8;i<w/2-7;i+=5.5)box(x+i,skyline+.25,z,.053,.04,d-.13,trim,0,false);
 }
 return skyline
}

// 与 wings/structure.py、zhumeng/structure/envelope.py 的屋面标高一致。
// 圆梦楼分成四翼，天井保持开放。
function teachingRoof(id){
 if(id==='zhumeng'){
  const [x,z,w,d]=dimension('build');
  forbid(x,z,w+.38,d+.29,false,16.042,15.848);
  forbid(x,z,w-.13,d-.17,false,16.1375,16.0325);
  for(const side of [-1,1])forbid(x+side*(w/2-.076),z,.18,d+.07,false,16.706,15.986);
  return
 }
 const chase=id==='zhuimeng';
 for(const part of chase?['chase']:['yuanN','yuanE','yuanW','yuanS']){
  const [x,z,w,d]=dimension(part);
  forbid(x,z,w+.1,d+.1,false,15.842,15.606);
  for(const side of [-1,1]){
   forbid(x+side*w/2,z,.25,d+.08,false,15.81,15.52);
   forbid(x,z+side*d/2,w+.26,.25,false,15.81,15.52)
  }
 }
 const [a,b,n,s]=sitePlan[chase?'chase':'yuanN'],end=chase?s:sitePlan.yuanS[3];
 for(const x of [a,b])forbid(x,(n+end)/2,.321,end-n,false,16.206,15.752);
 if(!chase){
  const left=sitePlan.yuanW[1],right=sitePlan.yuanE[0],south=sitePlan.yuanS[2];
  for(const x of [left,right])forbid(x,(s+south)/2,.296,south-s+.01,false,16.2005,15.7495);
  for(const z of [s,south])forbid((left+right)/2,z,right-left,.288,false,16.2005,15.7495)
 }
}
