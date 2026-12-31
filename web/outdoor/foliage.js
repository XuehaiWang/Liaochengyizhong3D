// 枝叶只绕竖轴旋转。按扇面最低点向上收短叶丛，最高点、平面范围和冬季枝条不变。
function clearCanopy(matrix,k,limit){
 const {min,max}=sprays[k].geo.boundingBox;
 const e=matrix.elements;
 if(e[13]+min.y*e[5]>=limit)return;
 const top=e[13]+max.y*e[5];
 e[5]=(top-limit)/(max.y-min.y);
 e[13]=top-max.y*e[5]
}
function enrichCanopy(mesh,type,kind,approx){
 const k=+type.slice(-1),s=sprays[k];
 const fan=new T.InstancedMesh(s.geo,s.mat,mesh.count);
 fan.instanceColor=mesh.instanceColor;fan.instanceMatrix=mesh.instanceMatrix;fan.frustumCulled=true;
 fan.receiveShadow=true;fan.castShadow=true;
 scene.add(fan);
 // 树心只保留一小块深色体积，外轮廓、地面上的筛影由同一份有透明度的叶片形成。
 mesh.geometry=geo[type].clone().scale(.42,.44,.41);
 if(kind==='crown')seasons.crown.push(fan);
 if(kind==='south')proxyMeshes.south.push(fan);
 tintable(fan,approx)
}
