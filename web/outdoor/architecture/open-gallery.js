// 敞廊柱跨。
function openGallery(x,z,len,bays){
 const step=len/bays;
 for(let i=0;i<=bays;i++){
  let X=x-len/2+i*step;
  box(X,7.67,z+1.5,.74,15.14,.83,white);
  box(X,.49,z+1.5,.81,.91,.91,trim);forbid(X,z+1.5,.76,.84);
  proxyPosts[showProxy].add(blocks.at(-1));
  for(let k=1;k<=3;k++){
   let y=3.82*k;
   box(X,y+.72,z+1.94,.52,1.26,.082,0xb89c93);
   if(i===bays)continue;
   box(X+step/2,y+.59,z+1.53,step-.68,.85,.16,0xe2e3db);
   for(let u of [1.06,1.33])box(X+step/2,y+u,z+1.6,step-.67,.063,.073,0x677775);
   for(let j=1;j<11;j++)box(X+step*j/11,y+1.19,z+1.6,.047,.3,.061,slate)
  }
 }
 for(let k=1;k<=4;k++)box(x,3.82*k,z+.88,len+.7,.34,2,white);
 box(x,15.42,z+1.86,len+.68,.74,.22,greenTrim)
}
