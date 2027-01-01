/* 双街老校区 · 学习用品示意。印刷面 UV 来自 modeling/zhumeng/stationery.py。
   在同一张图集上画笔记、练习卷、书封、书脊和书口，三栋楼共用，不加载照片。 */
function studyAtlas(){
 if(classroomMaps.print)return classroomMaps.print;
 const texture=graphic(2048,1536,c=>{
  // 前两行每格 512 × 384。第三行排八张书封，最后一行左侧是书脊和纸边。
  const titles=['数学','语文','英语','物理','历史','生物学','地理','化学'];
  const palette=['#287D70','#B65338','#22759A','#385FA1','#B08337','#618453','#74528A','#B0444B'];
  const rnd=motifSeed(7951);
  function tile(x,y,w,h,paint){
   c.save();c.translate(x,y);c.beginPath();c.rect(0,0,w,h);c.clip();paint();c.restore()
  }
  function line(x,y,X,Y,color,width=1){
   c.strokeStyle=color;c.lineWidth=width;c.beginPath();c.moveTo(x,y);c.lineTo(X,Y);c.stroke()
  }
  function label(s,x,y,size,color,style='',font='"Songti SC","SimSun",serif'){
   c.fillStyle=color;c.font=style+' '+size+'px '+font;c.fillText(s,x,y)
  }
  function curve(x,y,w,h,ink,phase=0){
   line(x-8,y,x+w+7,y,'#758697');line(x,y-h-8,x,y+h+9,'#758697');
   c.beginPath();c.strokeStyle=ink;c.lineWidth=1.9;
   for(let i=0;i<=w;i++){
    const t=i/w*Math.PI*2;
    c.lineTo(x+i,y-h*Math.sin(t+phase))
   }
   c.stroke();
   for(let j=1;j<=4;j++){
    const u=x+w*j/4;c.fillStyle=ink;
    c.beginPath();c.arc(u,y-h*Math.sin(phase+j*Math.PI/2),2.3,0,Math.PI*2);c.fill()
   }
  }
  function ruleBook(i){
   const ink=['#314772','#344960','#344463','#254877','#30446A','#374B58'][i];
   const red='#BC4C40',blue='#305A86',green='#387765';
   const titles=['三角函数 · 图象与性质','错题整理  /  数学','物理笔记　直线运动',
                 '数学　函数的性质','课堂练习　平面向量','错题整理  /  物理'];
   const notes=[
    [['1.  描点法作图','x    0    π/2    π    3π/2    2π','y    0     1     0     −1      0'],
     ['2.  正弦函数','y = sin x    ( x ∈ R )','值域  [ −1, 1 ]','最大值 1，最小值 −1','最小正周期 T = 2π']],
    [['例  01   求值域   x ∈ [0, π]','y = 2 sin x + 1','−1 ≤ sin x ≤ 1','−2 ≤ 2 sin x ≤ 2','∴   −1 ≤ y ≤ 3'],
     ['订正   先看自变量范围','x ∈ [ 0, π ] 时','0 ≤ sin x ≤ 1','1 ≤ 2 sin x + 1 ≤ 3','值域为 [ 1, 3 ]']],
    [['一、匀变速直线运动','初速度  v₀     加速度  a','速度   v = v₀ + at','位移   x = v₀t + at²/2','v² − v₀² = 2ax'],
     ['二、自由落体','初速度为零','方向竖直向下','取向下为正方向','v = gt     h = gt²/2']],
    [['一、函数的奇偶性','f (−x) = −f (x)    奇函数','f (−x) = f (x)      偶函数'],
     ['二、关于原点对称','sin (−x) = −sin x','关于 y 轴对称','cos (−x) = cos x']],
    [['一、向量的坐标','a = ( 2, 1 )   b = ( 1, 3 )','a + b = ( 3, 4 )','a − b = ( 1, −2 )'],
     ['二、数量积','a · b = |a| |b| cos θ','= 2 × 1 + 1 × 3 = 5','|a| = √5    |b| = √10','cos θ = √2 / 2']],
    [['例  03   功和能','W = F x cos θ','θ 为力与位移的夹角','动能   Eₖ = mv² / 2'],
     ['订正   注意方向','若滑动摩擦力与位移反向','W = − f x','合力做功等于动能变化','W合 = Eₖ₂ − Eₖ₁']]
   ][i];
   c.fillStyle=i===1||i===5?'#FFFCF3':'#F8F5E9';c.fillRect(0,0,512,384);
   const paper='"Kaiti SC",STKaiti,KaiTi,"Songti SC",serif';
   for(const side of [0,1]){
    const u=side*256;
    for(let j=0;j<15;j++)line(u+15,55+21*j,u+241,55+21*j,j?'#BFCCD0':'#9BAEBB',j?.77:1.25);
    if(i===4)for(let j=1;j<22;j++)line(u+15+j*10.5,55,u+15+j*10.5,349,'#D1DDDA',.72);
    line(u+28,55,u+28,350,'#D9AAA0',.8);
    label(side?'巩固与反思':titles[i],u+25,39,16,ink,'bold',paper);
    label(String(36+i*2+side),u+123,371,10,'#859397');
    c.save();c.translate(u+38,73);c.rotate((rnd()-.5)*.026);
    notes[side].forEach((s,j)=>{
     if(j===2||j===4&&side===1){
      c.fillStyle=side?'#F9D88199':'#96D8C680';c.fillRect(0,j*21-11,Math.min(186,8+s.length*8),13)
     }
     label(s,rnd()*4,j*21,14,j===0&&side&&i%2?red:ink,'',paper)
    });
    c.restore()
   }
   if(i===0||i===1||i===3){
    curve(45,221,166,44,blue);
    label('0',36,233,10,ink);label('π',122,234,11,ink);label('2π',202,234,11,ink);
    label('y',31,168,13,ink,'italic');label('x',218,217,13,ink,'italic');
    if(i===1){
     line(34,150,162,153,red,1.6);
     label('仅取前半段',76,300,14,red,'',paper);
     line(45,236,128,236,red,1.2)
    }else if(i===3)curve(303,224,169,42,green,Math.PI/2)
   }else if(i===2){
    line(49,252,210,252,ink);line(49,252,49,176,ink);
    line(49,252,183,192,blue,2);
    line(183,192,183,252,'#AEC1C1');
    label('v',33,185,13,ink,'italic');label('t',214,253,13,ink,'italic');
    label('斜率表示加速度',55,282,14,green,'',paper)
   }else if(i===4){
    line(49,282,211,282,ink);line(49,282,49,154,ink);
    line(49,282,105,254,blue,2);line(49,282,77,198,blue,2);
    line(77,198,133,170,'#8097AC');line(105,254,133,170,'#8097AC');
    line(49,282,133,170,red,1.5);
    label('a',111,259,13,ink,'italic');label('b',65,192,13,ink,'italic');
    label('a + b',140,168,13,red,'italic')
   }else{
    line(49,250,203,250,ink);line(49,250,138,165,blue,2);
    c.strokeStyle=red;c.beginPath();c.arc(49,250,47,-.762,0);c.stroke();
    label('θ',101,236,13,red,'italic');label('F',143,170,13,ink,'italic');
    label('x',208,256,13,ink,'italic');label('注意力的方向',55,282,14,green,'',paper)
   }
   // 在页边留一道勾划和一条随手写的批注。
   line(449,165,456,173,red,2.6);line(456,173,476,143,red,2.2);
   const remark=['五个关键点！','定义域有限制','画出速度图象','先看定义域','夹角为 45°','判断正负功'][i];
   c.save();c.translate(310,302);c.rotate(-.046);
   label(remark,0,0,16,red,'',paper);line(-4,4,126,5,red,1.4);c.restore();
   const fold=c.createLinearGradient(0,0,512,0);
   for(const [pos,col] of [[0,'#80685426'],[.065,'#ffffff20'],[.39,'#ffffff00'],[.482,'#AB967930'],
     [.501,'#51453980'],[.517,'#69574034'],[.58,'#ffffff00'],[.93,'#ffffff19'],[1,'#917F5C24']])fold.addColorStop(pos,col);
   c.fillStyle=fold;c.fillRect(0,0,512,384)
  }
  function worksheet(i){
   const ink='#35404B',red='#B94335';
   c.fillStyle='#F6F6F2';c.fillRect(0,0,512,384);
   line(255,17,255,365,'#C3C6BF',.7);
   const tasks=i?[
    '计算   sin (π/6) + cos (π/3)  的值。','写出正弦函数的最小正周期。','求函数   y = 2 sin x − 1  的值域。',
    '已知向量 a = (1, 2)，求 |a|。','若  a = (1, 0)，b = (0, 1)，求 a · b。','写出一个周期为 π 的三角函数。'
   ]:[
    '用五点法作出函数 y = sin x 的图象。','观察图象，写出函数的值域。','函数在区间 [0, π] 上何处取得最大值？',
    '写出图象与横轴的交点坐标。','求 y = sin x + 1 的最小值。','比较函数 y = sin x 和 y = cos x 的周期。'
   ];
   for(const j of [0,1]){
    const u=256*j+17;
    label(j?'二、巩固练习':i?'数学 · 周练（四）':'数学  /  三角函数练习',u+12,36,14,ink,'bold');
    line(u,47,u+220,47,ink);
    for(let k=0;k<3;k++){
     const n=3*j+k,y=70+k*97;
     label((n+1)+'.  '+tasks[n],u,y,9.8,ink);
     if(!i&&!n)curve(u+24,y+37,154,25,'#42658D');
     else if(n<4)label((i?['1','2π','[−3, 1]','√5']:['','[ −1, 1 ]','x = π/2','( kπ, 0 )   k ∈ Z'])[n],
       u+28,y+35,14,'#304D70','italic');
     if(n<3){
      line(u+162,y+42,u+169,y+50,red,2);line(u+169,y+50,u+184,y+25,red,1.6)
     }
    }
    line(u,354,u+219,354,'#96A1AB');
    label('第 '+(j+1)+' 页',u+90,370,9,'#647482')
   }
  }
  for(let i=0;i<8;i++){
   tile(i%4*512,Math.floor(i/4)*384,512,384,()=>i<6?ruleBook(i):worksheet(i-6));
   const color=palette[i],title=titles[i];
   tile(i*256,768,256,384,()=>{
    c.fillStyle=['#DFE9D7','#F1E5CF','#DBEBE8','#DFE6EF','#F2E7CF','#E2EAD7','#E9E3ED','#EFDDD8'][i];
    c.fillRect(0,0,256,384);c.fillStyle=color;c.fillRect(0,0,21,384);c.fillRect(0,306,256,78);
    label(i%2?'课 堂 练 习 册':'高 中 学 习 笔 记',40,47,14,color);
    label(title,36,111,44,color,'bold');
    label(i%2?'同步训练  /  上册':'知识梳理  /  第一册',40,142,14,'#41535A');
    for(let j=0;j<13;j++){
     c.beginPath();c.strokeStyle=color;c.lineWidth=j===12?3:1.65;c.globalAlpha=.16+.058*j;
     c.moveTo(19,236+j*6);
     c.bezierCurveTo(100,285-j*7,132-i*3,114+j*10,266,242+j*3);c.stroke()
    }
    c.globalAlpha=1;
    label('学 习   ·   记 录',41,350,14,'#FFFDF1');
    line(26,0,26,384,'#45413342',2)
   });
   tile(0,1152+i*48,512,48,()=>{
    c.fillStyle=color;c.fillRect(0,0,512,48);
    c.fillStyle='#F2EFE2';c.fillRect(16,0,10,48);c.fillRect(385,0,89,48);
    label(title,49,34,27,'#FFFEF5','bold');
    label(i%2?'同步训练':'课堂笔记',202,32,19,'#FAF5DA');
    label('上  册',400,32,18,color,'bold');
    line(0,43,512,43,'#17232050',5);line(0,5,512,5,'#FFFFFF44',4)
   })
  }
  // 两册薄练习本。封面留出空栏，图样与标题均重新绘制。
  for(const i of [0,1])tile(1024+i*256,1152,256,384,()=>{
   c.fillStyle=i?'#94CABC':'#F2CB55';c.fillRect(0,0,256,384);
   const ink=i?'#245B57':'#8E4728';
   line(12,0,12,384,ink,3);
   label(i?'练 习 本':'错 题 本',57,108,28,ink,'bold');
   label(i?'课 堂 练 习':'整 理 与 订 正',78,142,13,ink);
   for(let j=0;j<3;j++){
    label(['学 科','班 级','姓 名'][j],51,238+32*j,15,ink);
    line(99,240+j*32,213,240+j*32,ink)
   }
  });
  for(let i=0;i<12;i++)tile(1536+i%4*64,1152+Math.floor(i/4)*64,64,64,()=>{
   c.fillStyle='#F9F4E7';c.fillRect(0,0,64,64);
   c.textAlign='center';label(String(i+1),32,51,52,'#272328','','Arial,sans-serif')
  });
  // 红边卡只借用外形，格内为虚构课表。右下角剩余空间印一把直尺的外露部分。
  tile(1824,1152,224,164,()=>{
   c.fillStyle='#FFFDF5';c.fillRect(0,0,224,164);
   c.fillStyle='#DDE7E4';c.fillRect(12,23,200,15);
   c.textAlign='center';
   label('本 周 课 表',112,18,13,'#9F5146','bold');
   const week=['一二三四五','语数英语数','数英数物语','英物化数英','物语语英化',
    '化生体化物','生体物生语','数语数体生','习习习习习'];
   for(let j=0;j<week.length;j++){
    const y=23+j*15;
    line(12,y,212,y,'#A1B1B3');
    for(let k=0;k<5;k++)label(week[j][k],32+40*k,y+11,11,j?'#3D5464':'#9F5146')
   }
   line(12,158,212,158,'#A1B1B3');
   for(let k=0;k<6;k++)line(12+40*k,23,12+40*k,158,'#A1B1B3');
   line(12,98,212,98,'#9F5146',1.75)
  });
  tile(1824,1320,40,216,()=>{
   c.fillStyle='#E3CD9F';c.fillRect(0,0,40,216);
   for(let i=0;i<=100;i++){
    const y=8+i*2;
    line(0,y,i%10?i%5?6:10:14,y,'#6D5944');
    if(i%10===0)label(String(i/10),17,y+4,10,'#4E4435','','Arial')
   }
  });
  tile(1536,1344,288,192,()=>{
   c.fillStyle='#DA3327';c.fillRect(0,0,288,192);c.scale(9.6,9.6);
   c.fillStyle='#FFDE40';
   for(const [x,y] of [[5,5],[10,2],[12,4],[12,7],[10,9]]){
    const angle=x===5?-Math.PI/2:Math.atan2(5-y,5-x);
    c.beginPath();
    for(let i=0;i<10;i++){
     const r=(i%2?.381966:1)*(x===5?3:1),a=angle+Math.PI*i/5;
     c.lineTo(x+r*Math.cos(a),y+r*Math.sin(a))
    }
    c.closePath();c.fill()
   }
  });
  tile(512,1152,512,80,()=>{
   c.fillStyle='#E1DCCB';c.fillRect(0,0,512,80);
   for(let j=0;j<32;j++){
    const y=rnd()*80;line(0,y,512,y+rnd()*1.7,'#74695933')
   }
   line(0,7,512,7,'#938D7B',7);line(0,74,512,74,'#77685E',6);
   line(0,12,512,12,'#FFFDE9',2)
  })
 });
 texture.flipY=false;
 return classroomMaps.print=texture
}

// 各教室轮换书页和科目，封面与书脊用相同步长。公开课统一衔接黑板上的三角函数。
function printStudyMaterials(shader,daily){
 shader.uniforms.daily=daily;
 shader.vertexShader='uniform float daily;\n'+shader.vertexShader.replace('#include <uv_vertex>',`
  #include <uv_vertex>
  if(vMapUv.x>0.){
   // 筑梦楼三层窗边所在教室的局部原点为 (25.5, 8.54, 11.3)，此间以正弦课为主。
   float offset=dot(floor(instanceMatrix[3].xyz),vec3(1.))-44.;
   if(vMapUv.y<.5){
    float tile=floor(4.*vMapUv.x)+4.*floor(4.*vMapUv.y);
    float next=tile<6.?mod(tile+offset,6.):6.+mod(tile+offset,2.);
    if(daily<.5&&tile<6.)next=mod(tile,3.)==2.?3.:mod(tile,3.);
    vMapUv=(fract(4.*vMapUv)+vec2(mod(next,4.),floor(next/4.)))*.25;
   }else if(vMapUv.y<.75){
    float title=floor(vMapUv.x*8.);
    vMapUv.x+=.125*(daily*mod(title+offset,8.)-title);
   }else if(vMapUv.x<.25){
    float title=floor((vMapUv.y-.75)*32.);
    vMapUv.y+=(daily*mod(title+offset,8.)-title)/32.;
   }
  }
 `);
 // 非印刷面使用顶点色。白模隐藏字迹，沿用网格自身的色阶。
 shader.fragmentShader=shader.fragmentShader.replace('#include <map_fragment>','')
  .replace('#include <color_fragment>',`
   #include <color_fragment>
   vec3 printed=texture2D(map,vMapUv).rgb;
   if(vMapUv.x>0.)diffuseColor.rgb=mix(printed,diffuseColor.rgb,study);
  `)
}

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
