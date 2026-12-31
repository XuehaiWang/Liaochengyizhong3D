// 枝梢与叶片分叉。
function branchFan(k){
 const r=motifSeed(123+k),P=[],UV=[],C=[],N=[],indices=[];
 const add=(y,angle,incline,size,light)=>{
  let n=P.length/3;
  const s=Math.sin(angle),c=Math.cos(angle),u=Math.cos(incline),v=Math.sin(incline);
  for(let j of [-1,1])for(let i of [-1,1]){
   P.push(size*(c*i+s*v*j),size*u*j+y,size*(-s*i+c*v*j));
   N.push(.53*(c*i+s*v*j),.81+.06*j,.53*(-s*i+c*v*j));
   const f=(light+.36*j)*(.88+.29*r());C.push(f*1.11,f,f*.89);UV.push(.5+.5*i,.5+.5*j)
  }
  indices.push(n,n+1,n+2,n+2,n+1,n+3)
 };
 add(.01,.08*k,.33,1.31,1.1);add(0,1.69+.13*k,-.41,1.27,1.13);
 add(.44,.46+k,1.34,1.18,1.26);add(-.36,-1.4+k,-1.14,1.05,.82);
 add(.18,2.74+.07*k,-.12,1.29,1.08);
 add(-.18,.79+k,.73,1.35,.91);add(.27,2.23+k,-.73,1.29,1.21);
 add(-.01,.45+k,.17,1.43,.94);
 const g=new T.BufferGeometry();
 for(let [name,data,d] of [['position',P,3],['color',C,3],['normal',N,3],['uv',UV,2]])g.setAttribute(name,new T.Float32BufferAttribute(data,d));
 g.setIndex(indices);return g
}
