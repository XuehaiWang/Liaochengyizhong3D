// 花冠、花茎和叶片各自批量绘制，茎和花共用变换，避免单片花瓣悬空。
function groundcoverShape(name,R){
 const g=new T.BufferGeometry(),points=[],shades=[],triangles=[];
 function vertex(a,r,y,t,c){
  points.push(r*Math.cos(a)+t*Math.sin(a),y,r*Math.sin(a)-t*Math.cos(a));
  shades.push(...c);
  return points.length/3-1
 }
 if(name==='sprigs'){
  for(let i=0;i<3;i++){
   const a=tau*i/3;
   const p=vertex(a,0,0,-.124,[.3,.38,.26]);
   vertex(a,0,0,.124,[.4,.48,.34]);
   vertex(a,.53,.95,0,[1.35,1.48,1.04]);
   triangles.push(p,p+1,p+2)
  }
 }else if(name==='buds'){
  const p=vertex(0,0,.62,0,[.55,.39,.39]);
  for(let i=0;i<4;i++)vertex(tau*i/4,.226,.95,0,[1.34,1.24,1.24]);
  for(let i=0;i<4;i++)triangles.push(p,p+1+i,p+1+(i+1)%4)
 }else if(name==='blossoms'){
  // 五片稍向上卷的花瓣，根部共用一个花心。
  const center=vertex(0,0,.871,0,[.55,.22,.22]);
  for(let i=0;i<5;i++){
   const a=tau*i/5,r=.174+R()*.061,y=.978+R()*.083;
   const p=vertex(a,.098,.913,-.074,[.78,.58,.66]);
   vertex(a,r*.9,y,-.083,[1.26,1.08,1.16]);
   vertex(a,r,y+.009,.021,[1.54,1.39,1.5]);
   vertex(a,r*.64,y-.027,.092,[1.11,.86,.95]);
   triangles.push(center,p,p+1,center,p+1,p+2,center,p+2,p+3)
  }
 }else if(name==='stems'){
  const dark=[.22,.35,.12],light=[.55,.71,.25];
  for(const a of [0,pi/2]){
   const p=vertex(a,0,0,-.013,dark);
   vertex(a,0,0,.013,dark);
   vertex(a,0,.885,.009,light);
   vertex(a,0,.885,-.009,light);
   triangles.push(p,p+1,p+2,p,p+2,p+3)
  }
  const c=vertex(0,0,.921,0,[1,.84,.21]);
  for(let i=0;i<5;i++)vertex(i*tau/5,.042,.894,0,[.96,.49,.065]);
  for(let i=0;i<5;i++)triangles.push(c,c+1+(i+1)%5,c+1+i);
 }else{
  const base=vertex(0,0,0,0,[.24,.33,.19]);
  for(let i=0;i<7;i++){
   const a=tau*i/7,h=.59+.53*R(),l=.31+.32*R();
   const p=vertex(a,l*.42,h*.64,-.098,[.53,.72,.43]);
   vertex(a,l,h,0,[1.31,1.4,.93]);
   vertex(a,l*.29,h*.59,.081,[.86,.99,.66]);
   triangles.push(base,p,p+1,base,p+1,p+2)
  }
 }
 g.setAttribute('position',new T.Float32BufferAttribute(points,3));
 g.setAttribute('color',new T.Float32BufferAttribute(shades,3));
 g.setIndex(triangles);g.computeVertexNormals();
 return g
}
