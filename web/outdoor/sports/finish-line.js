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
   box(x,y,z,2.68,.15,.6,0x518379);
   for(let s of [-1,1]){
    box(x+s*1.21,y/2,z,.07,y,.08,0x457267);
    if(k%2===0)box(x+s*1.28,y+.46,z,.059,.91,.07,slate)
   }
  }
  for(let s of [-1,1])beam([x+s*1.28,1.31,start-.19],[x+s*1.28,3.88,start+.08+5*.57],.054,slate);
  forbid(x,start+2.5*.57,2.68,5*.57+.6)
 }
}
