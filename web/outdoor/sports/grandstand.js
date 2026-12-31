// 田径场看台和主席台。
function buildGrandstand(){
 // 主席台北向，中段挑盖，低翼带窗
 box(stageX,1.48,243.72,40.24,2.91,9.65,0xa35948);forbid(stageX,243.72,40.24,9.65,true);
 box(stageX,2.91,243.72,41,.35,10.2,paper);
 for(let s of [-1,1]){
  box(stageX+s*14.8,4.6,243.8,10.68,3.5,6.73,white);box(stageX+s*14.8,6.44,243.8,10.88,.34,7.05,0x6595ac);
  for(let j=0;j<3;j++)box(stageX+s*(11.63+3.19*j),4.67,240.34,1.65,1.66,.24,glass);
  box(stageX+s*9.13,5.7,243.5,.72,5.67,7.95,white)
 }
 box(stageX,5.68,245,18,5.8,1,stone);
 box(stageX,8.62,243.02,20.15,.61,10.24,0x5890b2);
 box(stageX,6.08,244.42,16.82,3.42,.21,0x824438);
 box(stageX,8.36,237.85,20.41,.94,.21,0xa33437);
 for(let i=-20;i<=20;i++)box(stageX+i*.49,8.97,243.02,.058,.107,10.22,0x91afbe);
 for(let s of [-1,1]){
  box(stageX+s*9.16,5.74,238.84,.36,5.54,.32,white);
  for(let j=0;j<3;j++)for(let k=-2;k<=2;k++)box(stageX+s*(11.63+3.19*j)+k*.29,4.67,240.16,.053,1.66,.05,white);
 }
 plaque('山东省聊城第一中学',stageX,6.1,244.28,13.1,1.1,pi,'#f4f6f3');
 for(let i=-8;i<=8;i++)box(stageX+i,3.58,239.5,.068,1,.069,slate);
 box(stageX,4.1,239.5,16,.1,.1,slate);
}
