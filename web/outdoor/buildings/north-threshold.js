// 北院两座门厅的台基与五金。局部 u 沿立面，v 从墙向外，单位米。
// 门扇保持关闭，三面退台沿用 cornerStepHeight 的三阶连续高度。
function northThreshold(x,z,angle,width,projection){
 const b=local(x,z,angle),turned=Math.abs(Math.sin(angle))>.5;
 const locate=(u,v)=>at(x,z,angle,u,v);
 const point=(u,y,v)=>{const [X,Z]=locate(u,v);return [X,y,Z]};
 const block=(u,v,w,d,top,bottom)=>forbid(...locate(u,v),turned?d:w,turned?w:d,false,top,bottom);
 const solid=(u,y,v,w,h,d,c,cast=true)=>{
  b(u,y,v,w,h,d,c,cast);
  block(u,v,w,d,y+h/2,y-h/2)
 };
 const deck=.51,run=projection+.82,span=width+1.17;
 porchSteps.push({x,z,turned,run,width:span});
 b(0,.042,run/2,span,.084,run,0xaca897,false);
 // 外沿压条下的阴缝、防滑刻槽和错开半块的板缝，磨损集中在中间的通行带。
 for(let i=0;i<3;i++){
  const end=run-.36*i,w=span-.32*i,top=deck-(2-i)*.147;
  b(0,top-.078,end/2,w,.15,end,0x918980);
  b(0,top-.035,end+.005,w,.018,.013,0x726d65,false);
  b(0,top-.013,end-.158,w+.018,.026,.362,i===0?0xb2ac9c:0xc5bfaa,false);
  for(const offset of [.042,.075])b(0,top+.001,end-offset,w-.07,.003,.012,0x857e73,false);
  for(let k=-5;k<=5;k++){
   const u=(k+(i%2)*.5)*.98;
   b(u,top+.001,end-.16,.009,.003,.353,0x625e52,false);
   b(u,top-.081,end+.008,.01,.105,.008,0x79736a,false)
  }
 }
 // 上平台独立石板，绕过门前积灰的排水格栅。
 const depth=run-1.06,pitch=(span-.64)/9;
 for(let j=0;j<3;j++)for(let i=-4;i<=4;i++)
  b(i*pitch,deck-.012,(j+.5)*depth/3,pitch-.006,.024,depth/3-.006,
    i===0||Math.abs(i)===1?0xc5bfaa:0xbdb9ad,false);
 b(0,deck+.003,.794,width*.8,.012,.12,0x647478,false);
 b(0,deck+.006,1.25,3.23,.014,.766,0x55534d,false);
 for(let i=-7;i<=7;i++)b(0,deck+.015,1.25+i*.048,3.16,.005,.016,0x829597,false);
 for(let s of [-1,1])b(s*1.59,deck+.017,1.25,.023,.008,.75,0x657579,false);
 return {b,solid,block,locate,point,deck,width,projection,x,z,angle}
}

// 天窗、门框、门扇和拉手分别有厚度。两侧固定玻璃不装拉手。
function northDoorBank(p,opening,pairs,sidelight,finishColor){
 const {b,block,point,deck,width}=p;
 const edge=opening/2,h=2.27,mid=deck+h/2,transom=.605;
 const leaf=(opening-2*sidelight)/(pairs*2),start=-edge+sidelight;
 // 玻璃和拉手外挑，墙边退回石材面，留出侧向进出柱廊的间距。
 block(0,.221,width*.929,.442,3.57);
 block(0,.541,opening+.348,.24,deck+3.0275);
 block(0,.67,opening-2*sidelight,.124,deck+1.475,deck+.68);
 b(0,2,.221,width*.929,3.14,.442,0xeee5d6);
 b(0,deck+1.48,.478,opening+.16,3.025,.105,0x29383a);
 for(const s of [-1,1]){
  const u=s*(edge-sidelight/2);
  b(u,mid,.543,sidelight-.048,h-.055,.052,0x526f72,false);
  b(u,deck+.33,.576,sidelight-.02,.05,.035,finishColor,false);
  b(s*edge,deck+1.445,.599,.087,2.946,.125,finishColor);
  b(s*(edge+.115),deck+1.445,.522,.118,2.95,.16,0xb2ac9c)
 }
 for(let k=0;k<=pairs*2;k++){
  const u=start+k*leaf;
  b(u,mid,.597,.059,h,.086,finishColor,false);
  if(k%2===0)b(u,deck+h+transom/2,.59,.064,transom,.081,finishColor,false);
  if(k===pairs*2)break;
  const a=u+leaf/2;
  b(a,mid,.55,leaf-.042,h-.02,.062,k%3===1?0x475e68:glass,false);
  b(a,deck+.103,.61,leaf-.058,.173,.045,0x65757a,false);
  b(a,deck+1.18,.589,leaf-.067,.039,.009,0xbba773,false);
  b(a,deck+1.224,.589,leaf-.067,.009,.009,0xd7c395,false);
  const grip=a+(k%2===0?1:-1)*(leaf/2-.124);
  beam(point(grip,deck+.698,.714),point(grip,deck+1.457,.714),.018,0x647478);
  for(const y of [.738,1.417]){
   b(grip,deck+y,.607,.062,.079,.058,0x48595e,false);
   beam(point(grip,deck+y,.61),point(grip,deck+y,.713),.014,0xb0b7b7)
  }
  const hinge=a+(k%2===0?-1:1)*(leaf/2-.043);
  for(const y of [.19,1.97])b(hinge,deck+y,.641,.042,.115,.029,0x647478,false)
 }
 b(0,deck+h+transom/2,.548,opening,transom,.05,0x718b8e,false);
 for(const y of [deck+h,deck+h+transom])b(0,y,.61,opening,.08,.094,finishColor);
 b(0,deck+2.971,.59,opening+.37,.113,.26,0x647478);
 b(0,deck+2.897,.656,opening+.24,.037,.027,0x323c39,false)
}
