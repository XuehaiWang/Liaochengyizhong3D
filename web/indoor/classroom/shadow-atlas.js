// 教室接触阴影图集。
const classroomShadowMaps=new WeakMap();

function addClassroomShadows(group,sheets){
 const desks=group.getObjectByName('desks.matte')?.geometry;
 // shareDeskGeometry 合并了相同的原型。后续某栋楼替换家具时只为该原型另画一张。
 const key=desks||classroomMaps;
 if(!classroomShadowMaps.has(key)){
  classroomShadowMaps.set(key,graphic(800,1024,c=>{
   if(desks)paintFurnitureShadows(c,desks);
   c.translate(0,672);
   lecternShade(c)
  }))
 }
 const shadows=classroomShadowMaps.get(key);
 const shade=sheets('shadows',shadows,[
  {center:[5,.007,4],right:[10,0,0],up:[0,0,-8],rows:[0,640]},
  {center:[1.32,1.0015,4],right:[0,0,1.61],up:[.672,0,0],rows:[672,1006]},
  {center:[.112,2.815,4],right:[0,0,-7.5],up:[0,.96,0]}
 ],.62);
 // 第三个面贴在讲台背墙。挂件中心随开间变化，阴影轮廓与挂件一样保持等比。
 // 与地面软影合批，其他两个水平面仍使用原图集。
 shade.onBeforeCompile=shader=>{
  const varying='varying vec3 mounting;\n';
  shader.vertexShader=varying+shader.vertexShader.replace('#include <begin_vertex>',`
   #include <begin_vertex>
   mounting=vec3(position.zy,normal.x>.9?length(instanceMatrix[2].xyz)/length(instanceMatrix[1].xyz):0.);
  `);
  shader.fragmentShader=varying+shader.fragmentShader.replace('#include <map_fragment>',`
   if(mounting.z>0.){
    float z=mounting.x,y=mounting.y,ratio=mounting.z;
    float dial=length(vec2((z-6.52)*ratio-.012,y-2.838));
    float dz=min(abs(z-.751),abs(z-7.249))*ratio;
    float cabinet=length(max(vec2(dz-.136,abs(y-2.742)-.225),vec2(0.)));
    float shade=.46*(1.-smoothstep(.205,.292,dial))+.35*(1.-smoothstep(.0,.135,cabinet));
    diffuseColor*=vec4(.025,.031,.038,shade);
   }else{
    #include <map_fragment>
   }
  `)
 }
}
