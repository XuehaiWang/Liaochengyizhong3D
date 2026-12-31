// 园景置石。
function crag(x,z,h,r,col){
 // 切面不同的上下石块叠成一峰，底座略沉入地面
 const n=11,phase=rnd(0,pi),tilt=rnd(-.32,.32);
 const source=motifSeed(Math.round(x*983+z*647)),stoneRnd=(a,b)=>a+(b-a)*source();
 for(let j=0;j<60;j++)rnd();
 const rings=[[0,1],[.17,1.12],[.28,1.15],[.38,.94],[.55,.92],[.66,.68],[.72,.84],[.89,.72],[.92,.5],[1,.22]].map(([y,s])=>
  Array.from({length:n},(_,i)=>{
   const a=i*tau/n+phase+y*.44,d=r*s*stoneRnd(.7,1.15);
   return [x+d*Math.cos(a)+tilt*r*y,.15+h*y*stoneRnd(.94,1.04),z+d*Math.sin(a)]
  }));
 let vs=[];
 for(let k=1;k<rings.length;k++)for(let i=0;i<n;i++){
  let j=(i+1)%n,p=rings[k-1],q=rings[k];
  vs.push(...p[i],...q[i],...p[j],...p[j],...q[i],...q[j]);
  if(k===rings.length-1)vs.push(...q[i],x,.15+h,z,...q[j])
 }
 return faces(vs,col)
}
