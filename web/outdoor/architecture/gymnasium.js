// 西墙外侧的低阶与步行共用同一组米制参数，向西递减。
const gymWestSteps={
 x:sitePlan.gym[0],z:(sitePlan.gym[2]+sitePlan.gym[3])/2,
 landing:2.4,tread:.46,count:4,width:12.3,height:.59,grade:.018
};
// B 03:37 与 05:09 的大窗、两条浅红腰线、青色包檐及蓝色四坡屋面。
function gymnasium(){
 const [x,z,w,d]=dimension('gym');
 const concrete=0xeee5d6,accent=0xd0a491,steel=0x455e62;
 box(x,10.48,z,w,20.96,d,concrete);
 forbid(x,z,w,d,true);ao(x,z,87,64,.055);
 for(let y of [11.94,15.23])box(x,y,z,w+.28,1.06,d+.28,accent);
 box(x,2.05,z,w+.43,4.05,d+.43,0xbaafa1);
 gymRoof(x,z,w,d);
 gymEntrances(x,z,w,d,{steel,accent,concrete});
 for(let j=0;j<3;j++){
  disc(115.82,.14+.18*j,151.5,4.45-j*.52,.23,j%2?0xc8a18a:stone);
 }
 forbid(115.82,151.5,3.72,3.72);
 disc(115.82,1.07,151.5,1.92,1.19,0xb79f8c);disc(115.82,1.77,151.5,1.99,.22,white);
 for(let j=0;j<3;j++){
  let a=j*tau/3;
  beam([115.82+1.01*Math.cos(a),1.8,151.5+1.01*Math.sin(a)],[115.82+.18*Math.cos(a+2.1),6.34+j*.74,151.5+.18*Math.sin(a+2.1)],.36,j===0?slate:plaster,true)
 }
 for(let s of [-1,1]){
  bed(115.4,151.5+11.28*s,3.98,8.55,true);
  tree(115.6,151.5+11.28*s,3.82,1.36)
 }
}
