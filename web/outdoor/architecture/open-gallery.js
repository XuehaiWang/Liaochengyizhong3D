// 追梦、圆梦楼的备用窗廊。在精模替换这层简模时保留柱跨关系。
function openGallery(x,z,len,bays){
 const step=len/bays;
 for(let i=0;i<=bays;i++){
  let X=x-len/2+i*step;
  box(X,7.67,z+1.5,.74,15.14,.83,white);
  box(X,.49,z+1.5,.81,.91,.91,trim);forbid(X,z+1.5,.76,.84);
  proxyPosts[showProxy].add(blocks.at(-1));
  for(let k=0;k<=3;k++){
   let y=3.82*k;
   if(k)box(X,y+.72,z+1.94,.52,1.26,.082,0xb89c93);
   if(i===bays)continue;
   box(X+step/2,y+.59,z+1.53,step-.68,.85,.16,0xe2e3db);
   const span=step-.7,n=Math.round(span/1.06);
   box(X+step/2,y+2.16,z+1.5,span,2.33,.045,0x557378,0,false);
   box(X+step/2,y+2.54,z+1.5,span,.068,.12,0x365755,0,false);
   for(let j=1;j<n;j++)box(X+.35+span*j/n,y+2.16,z+1.5,.072,2.33,.13,0x365755,0,false)
  }
 }
 for(let k=1;k<=4;k++)box(x,3.82*k,z+.88,len+.7,.34,2,white);
 box(x,15.42,z+1.86,len+.68,.74,.22,greenTrim)
}
