// 东门台阶与球场之间保留横向铺面。树下两条纵向小路在树池间相连。
function buildApproach(){
 const {east,treeX,half,pathEdge,beds,treeZ,north,doorZ:z,apron,halfDepth,bend}=buildLane;
 const [,wall,start,end]=sitePlan.build;
 const {walkEdge}=eastLane;
 const a=z-halfDepth,b=z+halfDepth,left=treeX-half,right=treeX+half;
 const flag=0xe3ddce,curb=0xc9c5b8,rim=0xb7ada1,ash=0x888c86;
 // 枝叶向上收短，给两条小路留出净空。独立种子让校内原有树木、枝干和季节切换保持原位。
 const before=seed;
 seed=27091;
 for(const t of treeZ)tree(treeX+rnd(-.15,.15),t+rnd(-.13,.13),rnd(11.72,13.64),rnd(3.86,4.43),0,3.48);
 seed=before;
 // 北侧窗前人行道绕过东门台阶，延至精英大道转角。雨水箅贴外侧路缘。
 function kerb(x,l,r){
  const n=Math.ceil((r-l)/1.24);
  for(let i=0;i<n;i++)pad(x,mix(l,r,(i+.5)/n),.166,(r-l)/n-.014,i%3?curb:0xbebcb0,.099)
 }
 for(const [l,r] of [[start,a],[b,end]]){
  paving(wall,walkEdge,l,r,0xe9dfce);
  pad(wall+.172,(l+r)/2,.344,r-l,rim,.091);
  kerb(walkEdge-.083,l,r)
 }
 paving(wall,apron,a,b,0xd2cec3,.068);
 kerb(apron-.083,a,b);
 for(const s of [-1,1]){
  const t=z+s*(halfDepth-.112);
  pad((wall+apron-.18)/2,t,apron-wall-.18,.224,rim,.086);
  pad((wall+apron-.18)/2,t-.11*s,apron-wall-.18,.026,ash,.091);
  drain(apron+.236,z+s*(halfDepth-.55));
  pad(apron-.275,z+s*2.28,.052,2.69,ash,.075)
 }
 // 南侧棚口两株原有小树嵌进平箅，留出棚边及路角的步行空间。
 paving(78.12,walkEdge,end,bend,0xe9dfce);
 kerb(walkEdge-.083,end,bend);
 for(const [x,t] of trunks)if(x>78.12&&x<walkEdge&&t>end&&t<bend)treeGrate(x,t,.672);
 // 场地西沿设分段树池，始末均留出转弯余量。第一段从东门正前方退让。
 for(const [l,r] of beds){
  paving(east,left,l,r,0xe0c4a6);
  paving(right,pathEdge,l,r,flag);
  kerb(east+.083,l,r)
 }
 roadsideBeds(buildLane,motifSeed(2763));
 // 灰石条在树池断口标出通往球场的横道。第一处通向东门。
 for(const [u,v] of [[north,beds[0][0]],[beds[0][1],beds[1][0]],[beds[1][1],beds[2][0]]]){
  const mid=(u+v)/2,w=pathEdge-east;
  paving(east,pathEdge,u,v,flag);
  for(const s of [-1,1]){
   const t=mid+s*((v-u)/2-.135);
   pad(east+w/2,t,w,.141,rim,.087);
   for(let i=1;i<6;i++)pad(east+w*i/6,t,.018,.143,ash,.092)
  }
 }
}
