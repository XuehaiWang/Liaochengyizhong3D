// B 03:37 与 05:09 的大窗、两条浅红腰线、青色包檐及蓝色四坡屋面。
function gymnasium(){
 const [x,z,w,d]=dimension('gym');
 const concrete=0xe7dfd2,accent=0xc69181,steel=0x455e62;
 box(x,10.48,z,w,20.96,d,concrete);
 forbid(x,z,w,d,true,20.96);ao(x,z,87,64,.055);
 for(let y of [11.94,15.23]){
  box(x,y,z,w+.28,1.06,d+.28,accent);
  forbid(x,z,w+.28,d+.28,false,y+.53,y-.53)
 }
 box(x,2.05,z,w+.43,4.05,d+.43,0xb2a798);
 gymRoof(x,z,w,d);
 gymEntrances(x,z,w,d,{steel,accent,concrete});
 gymPlinth();
 for(let s of [-1,1]){
  bed(115.4,151.5+11.28*s,3.98,8.55,true);
  tree(115.6,151.5+11.28*s,3.82,1.36)
 }
}
