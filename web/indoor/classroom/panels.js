// 每个表面都用教室局部坐标描述。right 和 up 是屏幕上看向右、向上的完整边向量。
// 同一张画布上的面合成一次实例绘制，南北朝向和开间缩放由教室统一处理。
function classroomPanels(panels,{width,height},name){
 const vertices=[],colors=[],uv=[],indices=[],fit=[];
 for(const {center,right,up,rows=[0,height],light=1} of panels){
  const start=vertices.length/3;
  for(const [u,v] of [[0,0],[1,0],[1,1],[0,1]]){
   for(let k=0;k<3;k++)vertices.push(center[k]+(u-.5)*right[k]+(v-.5)*up[k]);
   colors.push(light,light,light);
   if(name==='boards'||name==='screens'){
    // 三维面板与画布选区的宽高比之商。两块黑板使用图集内各自的行数。
    const ratio=Math.abs(right[2]/up[1])*(rows[1]-rows[0])/width;
    fit.push(center[2],center[1],ratio,name==='screens'?1:0)
   }
   uv.push(u,1-rows[1-v]/height)
  }
  indices.push(start,start+1,start+2,start+2,start+3,start)
 }
 const geometry=new T.BufferGeometry();
 geometry.setAttribute('position',new T.Float32BufferAttribute(vertices,3));
 geometry.setAttribute('color',new T.Float32BufferAttribute(colors,3));
 geometry.setAttribute('uv',new T.Float32BufferAttribute(uv,2));
 if(fit.length)geometry.setAttribute('panelFit',new T.Float32BufferAttribute(fit,4));
 geometry.setIndex(indices);
 geometry.computeVertexNormals();
 return geometry
}

// 房间沿 Z 与 Y 的缩放通常不同。同一批实例里也可能有两种开间。
// 黑板只收拢板书的顶点，图集采样范围不变。显示屏保持贴满边框，借助
// ClampToEdge 延伸课件四边的纯底色。画布边缘应留白，不在边缘安排文字。
function fitLessonArtwork(shader){
 shader.vertexShader='attribute vec4 panelFit;\n'+shader.vertexShader.replace('#include <begin_vertex>',`
  #include <begin_vertex>
  float aspect=panelFit.z*length(instanceMatrix[2].xyz)/length(instanceMatrix[1].xyz);
  vec2 excess=max(vec2(aspect,1./aspect),vec2(1.));
  if(panelFit.w>.5){
   vMapUv=(vMapUv-.5)*excess+.5;
  }else{
   transformed.zy=panelFit.xy+(transformed.zy-panelFit.xy)/excess;
  }
 `)
}
