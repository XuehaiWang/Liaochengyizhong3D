// 车棚旁行道树及落叶枝梢。
function plantEastPlaneTrees({roadZ,start}){
 // 02:02 是落叶景。保留分叉的树形，夏季在相同枝梢上生成树冠。
 function planeTree(X,Z,h){
  const wood=0x998d7b,byWall=Z>roadZ;
  trunks.push([X,Z,.43]);ao(X,Z,6,6,.071);
  treeGrate(X,Z,byWall?.51:Math.min(.719,start-.84-X));
  // 南侧这棵树临追梦楼北窗。把朝向楼体的枝条压短，向路面伸出的部分不动。
  const fit=([u,y,t])=>[u,y,byWall&&t>Z?Z+(t-Z)*.68:t];
  const twig=(a,b,r)=>beam(fit(a),fit(b),r,wood,true);
  const shade=[0xc3d2be,0xbacbab,0x97b09d],base=[X,h*.37,Z];
  beam([X,.06,Z],base,.195,wood,true);
  beam([X,.096,Z],[X,.82,Z],.216,0x857a67,true);
  function cluster(p,i,n){
   const [u,y,t]=fit(p),r=n===3?1.39:1.13;
   // 叶片最远的角点不到两倍半径。保留窗前和棚顶上方的空隙。
   const depth=byWall?Math.min(r,(sitePlan.chase[2]-.86-t)/2.02):r;
   batch('leaf'+(i%2),u,Math.max(y+.28,4.18+2.02*r),t,r,r,depth,shade[(i+n)%3],0,true,null,'crown')
  }
  for(let i=0;i<7;i++){
   const a=i*2.4,span=rnd(1.27,2.74),rise=rnd(.68,1.05);
   // 分枝点沿树干错开，保持棚下净空。
   const startY=.29+.013*(i*3%7);
   let prev=[X,startY*h,Z];
   for(let n=1;n<=4;n++){
    const u=n*.25,len=span*(1-(1-u)**2);
    const end=[X+Math.cos(a)*len+rnd(-.21,.21),h*(startY+u*(rise-startY)),Z+Math.sin(a)*len+rnd(-.19,.19)];
    twig(prev,end,.097/n);
    if(n>=3)cluster(end,i,n);
    for(const p of [-1,1]){
     const b=a+p*.94,q=[end[0]+.85*Math.cos(b),end[1]+rnd(.51,1.35),end[2]+.85*Math.sin(b)];
     twig(end,q,.019);
     for(let k of [-1,1])twig(q,[q[0]+rnd(-.5,.5),q[1]+rnd(.25,.84),q[2]+.37*k],.009)
    }
    prev=end
   }
  }
 }
 for(const t of eastBay.trees)planeTree(...t)
}
