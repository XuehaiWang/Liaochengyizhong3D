// 近景双手只取一份网格，绑定矩阵在镜像之前计算。单位从 0.1 毫米还原到米。
function armGeometry(buffer){
 const header=new DataView(buffer).getUint32(0,true);
 const {vertices:n,joints,version,faces}=JSON.parse(new TextDecoder().decode(new Uint8Array(buffer,4,header)));
 if(version!==3)throw Error('手臂数据版本不匹配');
 let offset=4+header;
 function take(Type,size){
  const data=new Type(buffer,offset,n*size);
  offset+=data.byteLength;return data
 }
 const geometry=new T.BufferGeometry();
 const coords=Float32Array.from(take(Int16Array,3),x=>x*.0001);
 geometry.setAttribute('position',new T.BufferAttribute(coords,3));
 geometry.setAttribute('color',new T.BufferAttribute(take(Uint8Array,3),3,true));
 geometry.setAttribute('skinIndex',new T.BufferAttribute(take(Uint8Array,4),4));
 geometry.setAttribute('skinWeight',new T.BufferAttribute(take(Uint8Array,4),4,true));
 offset+=n%2;
 const uv=Float32Array.from(take(Uint16Array,2),(value,i)=>value/(64*(i%2?672:432)));
 geometry.setAttribute('uv',new T.BufferAttribute(uv,2));
 geometry.setIndex(new T.BufferAttribute(new Uint16Array(buffer,offset,faces*3),1));
 const detail=new T.DataTexture(new Uint8Array(buffer,offset+faces*6,432*672),432,672,T.RedFormat);
 detail.generateMipmaps=true;detail.minFilter=T.LinearMipmapLinearFilter;detail.magFilter=T.LinearFilter;
 detail.needsUpdate=true;
 offset+=faces*6+432*672;
 if(buffer.byteLength===offset){
  // 构建脚本在遮蔽烘焙前复用这里的几何与蒙皮。
  geometry.computeVertexNormals()
 }else{
  geometry.setAttribute('cavity',new T.BufferAttribute(take(Uint8Array,2),2,true));
  geometry.setAttribute('normal',new T.BufferAttribute(take(Int8Array,3),3,true))
 }
 const digits=joints.map(row=>row.map(a=>v(...a).multiplyScalar(.001)));
 return {geometry,digits,detail}
}

// 分别求每一节指骨的目标朝向。把关节的绝对角转回相对父节的旋转，避免末节叠加弯曲。
function bindArm(data,material,side){
 const mesh=new T.SkinnedMesh(data.geometry,material);
 mesh.frustumCulled=false;mesh.receiveShadow=true;
 const bones=[];
 function bone(parent,offset){
  const joint=new T.Bone();
  parent.add(joint);bones.push(joint);
  if(offset)joint.position.copy(offset);
  return joint
 }
 const base=bone(mesh),wrist=bone(base);
 const forward=v(0,1,0),axis=v(1,0,0);
 const digits=data.digits.map(row=>{
  let parent=wrist;
  return row.slice(0,3).map((start,i)=>{
   const joint=bone(parent,i?start.clone().sub(row[i-1]):start);
   parent=joint;
   const dir=row[i+1].clone().sub(start).normalize();
   return {joint,dir,straight:new T.Quaternion().setFromUnitVectors(dir,forward)}
  })
 });
 const upper=bone(base,v(0,-.239,0));
 mesh.bind(new T.Skeleton(bones));
 const root=new T.Group();
 root.scale.x=side;root.add(mesh);
 const rotation=new T.Quaternion(),prev=new T.Quaternion(),vec=v(),spreadQ=new T.Quaternion();
 const twist=v(0,0,1),target=v();
 const oppose=[[-16,17,-16],[15,7,-21],[19,4,4.65]];
 const loose=[[-17,17,-18],[15,10,-21],[19,4,5.52]];
 const rollQ=new T.Quaternion(),opposition=[0,-.35,-1.04];
 // 四指的长度、掌垫厚度不同。每行依次是掌指、近端、末端的绝对屈曲角。
 const rest=[[84,177,250],[89,194,253],[91,189,252],[92,189,249]];
 const closed=[[90,184,262],[94,201,259],[96,195,255],[98,196,254]];
 const gather=[0,.007,-.0003,-.0029,-.0069],cup=[0,.001,.001,.004,.006];
 function grasp(curl){
  // 拇指斜贴食指外侧，末节向中指收。指甲随末节转向，指腹朝内。
  const thumb=digits[0];
  thumb[0].joint.position.y=data.digits[0][0].y+.019+.002*curl;
  prev.identity();
  for(let i=0;i<3;i++){
   const {joint,dir}=thumb[i];
   vec.fromArray(loose[i]).lerp(target.fromArray(oppose[i]),curl).normalize();
   rotation.setFromUnitVectors(dir,vec);
   rotation.premultiply(rollQ.setFromAxisAngle(vec,opposition[i]));
   joint.quaternion.copy(prev).invert().multiply(rotation);
   prev.copy(rotation)
  }
  for(let finger=1;finger<=4;finger++){
   const spread=(finger-2)*.021*(1-curl);
   const start=data.digits[finger][0];
   const base=digits[finger][0].joint;
   base.position.copy(start);
   base.position.x+=gather[finger]*(.56+.44*curl);
   base.position.z-=cup[finger]*(.65+.35*curl);
   spreadQ.setFromAxisAngle(twist,-spread);
   prev.identity();
   for(let i=0;i<3;i++){
    const {joint,straight}=digits[finger][i];
    const a=rest[finger-1][i],b=closed[finger-1][i];
    rotation.setFromAxisAngle(axis,-mix(a,b,curl)*pi/180);
    rotation.premultiply(spreadQ).multiply(straight);
    joint.quaternion.copy(prev).invert().multiply(rotation);
    prev.copy(rotation)
   }
  }
 }
 const frame=new T.Matrix4(),x=v(),y=v(),z=v();
 function basis(out,toward,roll){
  y.copy(toward).normalize();
  z.set(Math.cos(roll),Math.sin(roll),0);
  x.crossVectors(y,z).normalize();z.crossVectors(x,y);
  out.setFromRotationMatrix(frame.makeBasis(x,y,z))
 }
 function place(point,elbow,aim,roll,curl,shoulder){
  mesh.position.copy(point);
  basis(mesh.quaternion,vec.subVectors(point,elbow),roll*.52);
  if(shoulder){
   vec.subVectors(shoulder,elbow).normalize().applyQuaternion(rotation.copy(mesh.quaternion).invert());
   upper.quaternion.setFromUnitVectors(target.set(0,-1,0),vec)
  }
  basis(rotation,aim,roll);
  wrist.quaternion.copy(mesh.quaternion).invert().multiply(rotation);
  if(material.userData.flex)material.userData.flex.value=clamp((curl-.48)/.52,0,1);
  grasp(curl)
 }
 return {root,place,side}
}
