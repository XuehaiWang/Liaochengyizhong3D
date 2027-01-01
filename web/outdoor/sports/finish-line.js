// 跑道终点及阶梯架。
function buildTrackFinish({pitch},outer){
 // 南侧直道终点，两座阶梯架位于跑道外缘
 // 南直道从西向东看，号码从内向外排列。
 const finishX=fx-14.8;
 pitch(finishX,fz+(inner+outer)/2,.112,laneCount*laneWidth,.094);
 for(let j=0;j<laneCount;j++){
  const z=fz+inner+(j+.5)*laneWidth;
  const n=j+1;
  const bars=['','bc','abdeg','abcdg','bcfg','acdfg','acdefg','abc','abcdefg'][n];
  for(let [id,x,y,hor] of [['a',0,-.31,1],['b',.18,-.16],['c',.18,.16],['d',0,.31,1],['e',-.18,.16],['f',-.18,-.16],['g',0,0,1]]){
   if(bars.includes(id))pitch(finishX-1.3-y,z+x,hor?.061:.32,hor?.38:.071,.094)
  }
 }
 for(const x of [finishX-2.6,finishX+6.33]){
  const start=fz+outer+1.2;
  for(let k=0;k<6;k++){
   const z=start+.57*k,y=.52+k*.48;
   // 透空钢架、绿漆板和被踩亮的前缘，底部各支腿连成三角支撑。
   box(x,y,z,2.68,.125,.57,0x447869);
   forbid(x,z,2.68,.57,false,y+.069,y-.128);
   box(x,y+.043,z-.282,2.69,.052,.026,0x879286);
   box(x,y-.092,z,2.53,.072,.072,0x3e6159);
   for(let s of [-1,1]){
    box(x+s*1.21,y/2,z,.07,y,.08,0x457267);
    forbid(x+s*1.21,z,.07,.08,false,y);
    forbid(x+s*1.21,z,.17,.18,false,.133);
    box(x+s*1.21,.102,z,.17,.062,.18,0x555956);
    if(k%2===0||k===5){
     box(x+s*1.28,y+.438,z,.049,.958,.049,slate);
     forbid(x+s*1.28,z,.049,.049,false,y+.917,y-.041)
    }
   }
  }
  const end=start+5*.57;
  for(const s of [-1,1]){
   const side=x+s*1.28;
   // 横杆和斜撑按局部高度阻挡，支腿间不再填入贯通上下的矩形墙。
   forbid(x+s*1.21,(end+start)/2,.071,end-start+.08,false,.258,.178);
   const steps=5,perStep=6,n=steps*perStep,d=(end-start)/n;
   for(let j=0;j<n;j++){
    const z=start+(j+.5)*d,low=.52+2.4*j/n;
    for(const h of [.434,.918])forbid(side,z,.052,d,false,low+h+2.4/n+.026,low+h-.026);
    if(j>=2*perStep){
     const rise=1.16/(3*perStep),y=.14+rise*(n-j);
     forbid(x+s*1.21,z,.058,d,false,y+.029,y-rise-.029)
    }
   }
   for(const h of [.434,.918])beam([side,.52+h,start],[side,2.92+h,end],.026,slate);
   beam([x+s*1.21,.14,end],[x-s*1.21,2.81,end],.026,0x495a55);
   beam([x+s*1.21,.14,end],[x+s*1.21,1.3,start+1.14],.029,0x495a55);
   box(x+s*1.21,.218,(end+start)/2,.071,.079,end-start+.08,0x457267)
  }
  for(const h of [3.354,3.838])box(x,h,end,2.6,.045,.05,slate);
  forbid(x,end,2.6,.052,false,3.861)
 }
}
