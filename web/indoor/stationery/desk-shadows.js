// 将桌板上方的真实表面向下投影。以 240 px/m 画出小到笔帽、大到书立的轮廓。
// 书斗里的练习册不投到桌面。同一个 Blender 原型只烘焙一次，窗侧在 +Z。
const deskContactMaps=new WeakMap();
function deskContact(paper,personal){
 // 书写材料、个人物品各占一个通道，切换上课场景不需要重新画阴影。
 if(!deskContactMaps.has(paper))deskContactMaps.set(paper,new WeakMap());
 const pair=deskContactMaps.get(paper);
 if(pair.has(personal))return pair.get(personal);
 const map=graphic(1536,1440,c=>{
  c.fillStyle='black';c.fillRect(0,0,1536,1440);
  c.translate(-1600,0);c.shadowOffsetX=1600;c.lineJoin='round';
  c.globalCompositeOperation='lighter';
  for(const [geometry,color] of [[paper,'255,0,0'],[personal,'0,255,0']])
   drawDeskShade(c,geometry,color)
 });
 map.colorSpace=T.NoColorSpace;
 pair.set(personal,map);
 return map
}

function drawDeskShade(c,geometry,color){
  const p=geometry.attributes.position,ids=geometry.index.array;
  const contact=new Path2D(),raised=new Path2D(),side=new Path2D();
  function project(path,a,b,d,k){
   const x=i=>(p.getX(i)-2.2+k*(p.getY(i)-.7655))*240;
   const y=i=>(p.getZ(i)-.95-1.35*k*(p.getY(i)-.7655))*240;
   if((x(b)-x(a))*(y(d)-y(a))>=(x(d)-x(a))*(y(b)-y(a)))return;
   path.moveTo(x(a),y(a));path.lineTo(x(b),y(b));path.lineTo(x(d),y(d));path.closePath()
  }
  for(let i=0;i<ids.length;i+=3){
   const a=ids[i],b=ids[i+1],d=ids[i+2];
   const h=Math.max(p.getY(a),p.getY(b),p.getY(d));
   if(h<.7675||p.getX(a)<2.3)continue;
   project(contact,a,b,d,0);
   if(h>.782)project(raised,a,b,d,0);
   project(side,a,b,d,.28)
  }
  function cast(path,blur,opacity,spread=0){
   c.shadowBlur=blur;c.shadowColor='rgba('+color+','+opacity+')';
   if(spread){c.lineWidth=spread;c.stroke(path)}else c.fill(path)
  }
  cast(side,8,.23);cast(raised,17,.36);
  cast(contact,4,.41);cast(contact,1.8,.39,1.35)
}

function shadeDeskTops(shader,map,daily){
 shader.uniforms.deskShade={value:map};
 shader.uniforms.daily=daily;
 shader.fragmentShader='uniform sampler2D deskShade; uniform float daily;\n'+shader.fragmentShader
  .replace('#include <color_fragment>',`
   #include <color_fragment>
   if(abs(roomP.y-.7655)<.002 && roomP.x>2.33 && roomP.x<8.22){
    vec2 coord=(roomP.xz-vec2(2.2,.95))/vec2(6.4,6.);
    vec2 shade=texture2D(deskShade,vec2(coord.x,1.-coord.y)).rg;
    diffuseColor.rgb*=1.-.78*min(shade.r+shade.g*daily,1.);
   }
   // 书斗内部与金属挂袋靠近桌沿时的遮蔽。
   if(roomP.y<.729&&roomP.x>2.33&&roomP.x<8.22&&roomP.z>.92&&roomP.z<6.94){
    float dx=abs(mod(roomP.x-2.76+.4125,.825)-.4125);
    diffuseColor.rgb*=1.-.32*(1.-smoothstep(.16,.28,dx))*smoothstep(.35,.69,roomP.y);
   }
   if(abs(roomP.x-1.658)<.0002 && abs(roomP.y-.565)<.317 && abs(roomP.z-4.)<.602){
    vec2 q=roomP.zy/vec2(.042,.045);
    float edge=max(fwidth(q.x),fwidth(q.y));
    float dotMask=1.-smoothstep(.055,.085+edge*.35,length(fract(q)-.5));
    diffuseColor.rgb*=1.-.83*dotMask*(1.-smoothstep(.13,.57,edge));
   }
  `)
}
