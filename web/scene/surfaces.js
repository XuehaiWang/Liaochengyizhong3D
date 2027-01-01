// 单体网格、轮廓面与推定标记。
function tintable(mesh,pending=provisional){
 if(!pending)return;
 // Three.js 复制材质时不携带着色回调。保留白模切换和标记前的自发光颜色。
 const source=mesh.material,m=source.clone();
 m.onBeforeCompile=source.onBeforeCompile;
 m.userData.base=m.color.getHex();
 m.userData.baseEmissive=m.emissive?.getHex()??0;
 mesh.material=m;uncertainty.push(m)
}
function draw(g,c,cast=true,receive=true){
 if(!mats.has(c))mats.set(c,new T.MeshLambertMaterial({color:colorFor(c),side:T.DoubleSide}));
 let mesh=new T.Mesh(g,mats.get(c));mesh.castShadow=cast;mesh.receiveShadow=receive;tintable(mesh);dressMaterial(mesh.material,surfaceOf(c,"",0,1,0));scene.add(mesh);return mesh
}
function slab(pts,top,depth,c,bev=0,cast=false,hole){
 const path=new T.Shape(pts.map(([x,z])=>new T.Vector2(x,-z)));
 if(hole)path.holes.push(new T.Path(hole.map(([x,z])=>new T.Vector2(x,-z))));
 let g=depth?new T.ExtrudeGeometry(path,{depth,bevelEnabled:!!bev,bevelSize:bev,bevelThickness:bev,bevelSegments:2}):new T.ShapeGeometry(path);
 g.rotateX(-pi/2);g.translate(0,top-depth-bev,0);return draw(g,c,cast)
}
function faces(verts,c){
 const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(verts,3));g.computeVertexNormals();return draw(g,c);
}
