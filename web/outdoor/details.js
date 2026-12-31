// 柔和的底座接触影，保持其与模型同一投影
const baseAO=graphic(1024,1024,ctx=>{
 ctx.translate(455,319);ctx.scale(1.78,1.78);
 ctx.shadowColor='rgba(24,42,42,.28)';ctx.shadowBlur=34;ctx.fillStyle='rgba(29,51,52,.8)';
 ctx.beginPath();grounds.forEach(([x,z])=>ctx.lineTo(x,z));ctx.closePath();ctx.fill()
});
const shade=new T.Mesh(new T.PlaneGeometry(1024/1.78,1024/1.78).rotateX(-pi/2),new T.MeshBasicMaterial({map:baseAO,transparent:true,depthWrite:false}));
shade.position.set((512-455)/1.78,-5.974,(512-319)/1.78);scene.add(shade);
finishGeometry();
