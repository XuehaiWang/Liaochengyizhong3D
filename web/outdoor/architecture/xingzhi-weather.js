// 行知楼局部饰面。沿用场景的颗粒、季节和白模开关，蓝顶、柱脚与小路共用一份材质。
const xingzhiFinish=(()=>{
 const vertices=[],colors=[];
 function quad(a,b,c,d,hex){
  const col=new T.Color(hex);
  for(const p of [a,b,c,a,c,d]){
   vertices.push(...p);
   colors.push(col.r,col.g,col.b)
  }
 }
 // 墙竖面，起点与终点顺序确定朝向。
 function wall(x,z,X,Z,lo,hi,hex){
  quad([x,lo,z],[X,lo,Z],[X,hi,Z],[x,hi,z],hex)
 }
 function foot(x,z,w,d,lo,hi){
  const l=x-w/2,r=x+w/2,a=z-d/2,b=z+d/2;
  wall(l,b,r,b,lo,hi,0xbfb9a9);
  wall(r,a,l,a,lo,hi,0xbfb9a9);
  wall(l,a,l,b,lo,hi,0xb8b4a7);
  wall(r,b,r,a,lo,hi,0xb8b4a7)
 }
 function flush({left,near,far,start,end,pipe}){
  // 路面磨亮带和潮痕跟随斜墙与落水口，屋檐褪色跟随坡长。
  const roof=xingzhiRoof(),lit=x=>x.toFixed(5);
  const g=new T.BufferGeometry();
  g.setAttribute('position',new T.Float32BufferAttribute(vertices,3));
  g.setAttribute('color',new T.Float32BufferAttribute(colors,3));
  g.computeVertexNormals();
  const m=new T.MeshStandardMaterial({vertexColors:true,roughness:.77,side:T.DoubleSide});
  const mesh=new T.Mesh(g,m);
  mesh.receiveShadow=true;
  mesh.name='xingzhi-weather';
  tintable(mesh,true);
  exteriorFinish('xingzhi',mesh.material,`
   float streak=texture2D(grains,q*vec2(1.17,.089)+.026*grain).g;
   float run=smoothstep(.44,.71,streak+.32*grain);
   if(p.y>${lit(roof.base)}){
    float sheet=floor(p.x/1.08);
    float lap=seam(p.x/1.08,.017);
    float fade=texture2D(grains,vec2(.52*p.x,.078*p.z)).g;
    float eave=smoothstep(.78,1.,abs(p.z-${lit(roof.mid)})/${lit(roof.mid-roof.north)});
    base*=.89+.18*lot(vec2(sheet,step(${lit(roof.mid)},p.z)))+.19*cloud+.26*grain;
    base=mix(base,vec3(.46,.59,.63),.34*fade);
    base*=1.-.15*lap-.17*run*eave-.08*seam(p.x/.27,.009);
    base=mix(base,vec3(.23,.143,.081),lap*eave*run*.64);
   }else if(n.y>.7){
    vec2 local=p.xz-vec2(${lit(left)},${lit(start)});
    float right=mix(${lit(near)},${lit(far)},local.y/${lit(end-start)});
    float edge=min(local.x,right-p.x);
    float damp=1.-smoothstep(.015,.38,edge+.15*grain+.15*cloud);
    float wet=1.-smoothstep(.03,.65,length(vec2(local.x,p.z-${lit(pipe)})*vec2(1.,.59))+.26*grain);
    float scuff=texture2D(grains,q*vec2(.81,.14)).g;
    base*=tilework(local,vec2(.405,.61),.0055,.5,.106);
    base*=.94+.33*grain+.21*grit+.2*cloud+.16*(scuff-.52);
    base*=1.-.26*damp-.24*wet+.105*smoothstep(.26,.49,edge);
    base=mix(base,vec3(.107,.133,.07),damp*smoothstep(.18,.32,grain+.41*cloud)*.44);
   }else{
    float wallSide=step(${lit(left)},p.x);
    float dirt=1.-smoothstep(.08,.58,p.y+.28*cloud+.38*grain+.061*grit);
    float splashes=1.-smoothstep(.51,.81,p.y+.73*grain+.39*cloud);
    float drip=exp(-abs(1.88-p.y)*2.75)*wallSide;
    float bloom=smoothstep(.59,.82,fine.g+.56*grain+.35*cloud);
    base*=.93+.24*cloud+.37*grain+.18*grit-.34*dirt-.18*splashes-.28*drip*run;
    base=mix(base,base*vec3(.62,.69,.419),dirt*(.41+.56*run));
    base+=vec3(.091,.076,.053)*bloom*splashes;
    base*=1.-.075*run-.053*wallSide*seam(p.y/.38,.006);
   }
   vec2 av=(p.xz-contactArea.xy)/contactArea.z;
   float contact=texture2D(ambientMap,vec2(av.x,1.-av.y)).r;
   base*=mix(.24+.76*contact,1.,smoothstep(0.,2.35,p.y));
  `,'.12');
  scene.add(mesh);
  vertices.length=colors.length=0
 }
 return {quad,wall,foot,flush}
})();
