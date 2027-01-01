// P01 西向立面能辨认浅色横向面板、红腰线和浅金题字。
// 办公楼依据《回忆聊城一中》00:39 大道尽端的宽暗门廊，柱距、饰面和五金属示意。
function officePortico(x,z,w){
 const p=northThreshold(x,z,0,w,3.21);
 const {b,solid,deck,projection:d,block,locate}=p;
 northDoorBank(p,8.16,3,1.17,0x8f8c7f);
 for(const s of [-1,1]){
  // 宽石墩两侧退进，柱心分缝，落地处加深水斑和脚线。
  const u=s*(w/2-.59),v=d-.59;
  block(u,v,.98,.79,deck+.289);
  block(u,v,.84,.64,deck+3.02);
  block(u,v,1.04,.85,3.505,3.353);
  b(u,deck+1.51,v,.84,3.02,.64,0x6e6055);
  b(u,deck+.118,v,.98,.236,.79,0x918980);
  b(u,deck+.26,v,.921,.057,.733,0xaca897);
  for(let k=0;k<5;k++)b(u,deck+.555+.54*k,v+.333,.824,.53,.056,k%2?0x92816e:0x897766,false);
  for(const offset of [-.325,.325])b(u+offset,deck+1.62,v+.365,.026,2.63,.017,0x655745,false);
  b(u,3.429,v,1.04,.152,.85,0x817567);
  ao(...locate(u,v),1.81,1.48,deck+.004);
  // 上部较浅的竖向石带位于雨棚外缘，不压二层窗洞。
  solid(s*5.64,2.15,.202,.43,3.39,.446,cladding);
  solid(s*5.64,.423,.242,.501,.713,.49,0xaca897);
  solid(s*5.64,3.81,.47,.56,.14,.19,0xbdb9ad)
 }
 // 深出挑、深色檐下格栅和凹入的三字门额。
 solid(0,3.583,d*.5,w+.8,.232,d+.1,0x726457);
 for(let k=-11;k<=11;k++)solid(k*.399,3.445,d*.5,.048,.066,d-.245,0x847367,false);
 for(let k=-2;k<=2;k++){
  solid(k*1.596,3.407,1.933,.355,.063,.213,0x48595e,false);
  solid(k*1.596,3.373,1.933,.297,.02,.163,0xfff4df,false)
 }
 solid(0,3.972,d*.5,w+.73,.624,d+.055,0x647371);
 solid(0,3.672,d*.5,w+.84,.069,d+.217,0x48595e);
 solid(0,4.306,d*.5,w+.98,.102,d+.328,0xbdb9ad);
 solid(0,4.382,d*.5,w+1.12,.052,d+.45,0xb0b7b7);
 for(const s of [-1,1]){
  solid(s*3.81,3.979,d+.051,3.38,.487,.059,0x65757a,false);
  for(let j=-2;j<=2;j++)b(s*3.81,3.97+j*.087,d+.094,3.331,.024,.049,0x48595e,false)
 }
 solid(0,3.97,d+.078,3.871,.676,.116,0x5e4235);
 for(const dh of [-.291,.291])b(0,3.97+dh,d+.141,3.802,.012,.013,0xb49761,false);
 const [X,Z]=locate(0,d+.151);
 plaque('办公楼',X,3.962,Z,2.24,.538,0,'#cc9a4f','','"Songti SC","SimSun",serif',true)
}

function yifuPortico(x,z,w){
 const p=northThreshold(x,z,westFace,w,2.59);
 const {b,solid,deck,projection:d,block,locate}=p;
 northDoorBank(p,5.31,2,.81,0xc7c6ba);
 for(const s of [-1,1]){
  const u=s*(w/2-.64),v=d-.38;
  block(u,v,.744,.681,deck+.292);
  block(u,v,.621,.548,deck+3.05);
  block(u,v,.72,.636,3.533,3.359);
  b(u,deck+1.52,v,.621,3.06,.548,faceTile);
  b(u,deck+.117,v,.744,.234,.681,0xaca897);
  b(u,deck+.263,v,.67,.057,.616,0xbdb9ad);
  b(u,3.446,v,.72,.173,.636,0xeae7dc);
  ao(...locate(u,v),1.37,1.27,deck+.004);
  // 入口两旁的窄窗和压顶。上缘消光条与门廊背墙分开，避免玻璃穿墙。
  const a=3.691*s;
  b(a,2.631,.452,1.302,.858,.108,0x495754);
  b(a,2.631,.504,1.188,.737,.042,0x526f72,false);
  b(a,2.631,.557,.049,.773,.062,0xb0b7b7,false);
  b(a,2.173,.538,1.393,.077,.26,0xbdb9ad);
  b(a,2.115,.58,1.26,.037,.075,0x918980,false);
  block(a,.526,1.683,.292,3.06);
  b(a,deck+.459,.475,1.636,.917,.107,0x918980);
  b(a,deck+.943,.486,1.683,.055,.148,0xb2ac9c)
 }
 solid(0,3.555,d*.5,w+.182,.178,d+.118,0xc3bdb1);
 for(let j=-4;j<=4;j++)solid(j*1.126,3.458,1.48,.017,.026,1.983,0x8f8d81,false);
 for(const u of [-3.17,0,3.17]){
  solid(u,3.441,1.626,.69,.06,.174,0x829597,false);
  solid(u,3.405,1.626,.604,.023,.11,0xfff4df,false)
 }
 solid(0,3.998,d/2,w+.13,.814,d+.108,0xeae7dc);
 for(let j=-2;j<=2;j++)solid(0,4+j*.147,d+.074,w+.151,.135,.067,j%2?0xdddcd3:0xe2e2da,false);
 solid(0,3.592,d*.5,w+.205,.069,d+.253,0xa5a79c);
 solid(0,4.434,d*.5,w+.338,.104,d+.342,0xb2ac9c);
 solid(0,4.507,d*.5,w+.496,.045,d+.408,0x829597);
 const [X,Z]=locate(0,d+.129);
 plaque('逸夫教学楼',X,3.997,Z,5.923,.757,westFace,'#9a5f33','','"Kaiti SC","KaiTi",serif',true);
 // 红色腰线沿西立面铺开，二层以上连续，首层只在雨棚两侧延伸。
 const [,,north,south,n]=sitePlan.yifu;
 for(let floor=1;floor<n;floor++){
  const breaks=floor===1?[[north-z,-w/2-.081],[w/2+.081,south-z]]:[[north-z,south-z]];
  for(const [lo,hi] of breaks){
   const u=(lo+hi)/2,y=floor*3.82,len=hi-lo;
   solid(u,y,.279,len,.172,.138,0xa84b3b);
   solid(u,y+.094,.278,len,.029,.207,0xc76f5a,false);
   solid(u,y-.108,.274,len,.043,.136,0x743d33,false)
  }
 }
}
