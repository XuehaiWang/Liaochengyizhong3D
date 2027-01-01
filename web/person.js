// 从标准 glTF 骨架恢复局部绑定位置，保留肤色、发梢和衣料的顶点色。
async function loadCampusPerson({inPlace=false}={}){
 const {data,buffer,g,attr}=await loadModelData('person');
 if(buffer.byteLength!==data.bytes)throw Error('人物模型与清单不匹配');
 const skin=g.skins[0],primitive=g.meshes[0].primitives[0],a=primitive.attributes;
 const geo=new T.BufferGeometry();
 for(const [key,semantic] of Object.entries({position:'POSITION',normal:'NORMAL',color:'COLOR_0',skinIndex:'JOINTS_0',skinWeight:'WEIGHTS_0'}))
  geo.setAttribute(key,attr(a[semantic]));
 geo.setIndex(attr(primitive.indices));
 const bones={},joints=skin.joints.map(i=>{
  const b=new T.Bone(),node=g.nodes[i];
  b.name=node.name;b.position.fromArray(node.translation);
  bones[b.name]=b;return b
 });
 const joint=i=>joints[skin.joints.indexOf(i)];
 for(const i of skin.joints)for(const j of g.nodes[i].children||[])joint(i).add(joint(j));
 const mat=new T.MeshStandardMaterial({vertexColors:true,roughness:.81,side:T.DoubleSide});
 // 手只在开始架拳后向掌心收紧，走路时保持母版的自然手型。
 geo.morphTargetsRelative=true;
 geo.morphAttributes.position=[personGrip(geo.attributes)];
 const body=new T.SkinnedMesh(geo,mat);
 body.name='Walker';body.add(joint(skin.skeleton));
 body.bind(new T.Skeleton(joints));
 body.receiveShadow=true;body.castShadow=true;
 // 单个动态人物，避免每帧遍历全部蒙皮顶点求包围盒。
 body.boundingSphere=new T.Sphere(new T.Vector3(0,.96,0),1.38);
 const group=new T.Group();
 group.name=data.name;
 const contact=new T.Mesh(new T.PlaneGeometry(.83,.78),shadowMat);
 contact.rotation.x=-pi/2;contact.position.y=.012;
 group.add(body,contact);
 await modelPrep.warm(group);
 group.visible=false;scene.add(group);
 const pose=personMotion(group,body,bones,inPlace);
 return {group,body,contact,pose,strike:pose.strike,relax:pose.relax}
}

function personGrip({position:p,skinIndex:ids}){
 const delta=new Float32Array(p.count*3);
 for(let i=0;i<p.count;i++){
  const j=ids.getX(i);
  if(j!==6&&j!==12)continue;
  const x=p.getX(i),y=p.getY(i),z=p.getZ(i);
  const t=clamp((.822-y)/.117,0,1),s=Math.sign(x);
  // 指节依次弯曲。指尖卷到掌内，不缩放整个手腕。
  const curl=Math.sin(t*2.78);
  delta[3*i]=s*(.01*curl-.037*t)+(.259*s-x)*t*.51;
  delta[3*i+1]=.114*t*t;
  delta[3*i+2]=(-.047-z)*t*.29-.019*curl
 }
 return new T.BufferAttribute(delta,3)
}
