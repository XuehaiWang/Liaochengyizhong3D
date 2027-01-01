// 东翼场馆的门窗、台阶和通行边界。
function gymEntrances(x,z,w,d,{steel,accent,concrete}){
 // 两个朝向分别以外墙为零点。门窗分格和拉手仅示意外观，不开放室内。
 function glazing(b,u,y,width,height,n,m){
  const front=.18;
  const dx=width/n,dy=height/m;
  b(u,y,.13,width,height,.31,steel);
  for(let i=0;i<n;i++){
   for(let j=0;j<m;j++){
    const X=u-width/2+dx*(i+.5),Y=y-height/2+dy*(j+.5);
    b(X,Y,front+.115,dx-.13,dy-.15,.056,[0x538077,0x48716d,0x59807c][(i+j*2)%3],false);
    for(let k of [-1,1])b(X+dx*k/6,Y,front+.169,.057,dy,.059,trim,false);
    b(X,Y+.2*dy,front+.167,dx,.077,.072,plaster,false)
   }
  }
  for(let i=0;i<=n;i++)b(u-width/2+dx*i,y,front+.222,.16,height+.21,.18,white);
  for(let j=0;j<=m;j++){
   const level=y-height/2+dy*j;
   b(u,level,front+.23,width+.24,.171,.19,white);
   b(u,level-.091,front+.216,width+.23,.042,.194,steel,false);
   b(u,level+.079,front+.258,width+.28,.059,.253,trim)
  }
 }
 function doors(b,y0,width,count){
  const step=width/count;
  b(0,y0+1.68,.14,width,3.36,.31,steel);
  b(0,y0+.019,.507,width-.01,.041,.325,slate);
  for(let j=0;j<count;j++){
   const u=(j+.5-count/2)*step;
   b(u,y0+2.88,.31,step-.1,.79,.058,0x538077,false);
   for(const s of [-1,1]){
    const X=u+s*step/4;
    b(X,y0+1.22,.318,step/2-.1,2.31,.057,0x48716d,false);
    b(X,y0+.15,.354,step/2-.09,.17,.047,trim,false);
    b(X,y0+1.34,.352,step/2-.144,.061,.009,0xb7d2c1,false);
    b(u+s*.136,y0+1.15,.421,.035,.84,.049,plaster);
    for(const h of [.77,1.53])b(u+s*.136,y0+h,.379,.048,.05,.085,plaster)
   }
   b(u,y0+1.21,.35,.074,2.42,.067,trim)
  }
  for(let i=0;i<=count;i++)b(i*step-width/2,y0+1.68,.36,.109,3.36,.14,white);
  for(const h of [.035,2.43,3.34])b(0,y0+h,.36,width+.1,.092,.14,white)
 }
 const {grade}=gymWestSteps;
 // 饰面厚度相同，让每一级都使用铺石材质。底座只填补踏步下方的体积。
 function stoneStep(b,l,width,run,h){
  const cap=Math.min(h,.135);
  if(h>cap)b(0,grade+(h-cap)/2,l,width,h-cap,run,0xaca398);
  b(0,grade+h-cap/2,l,width,cap,run,stone);
  b(0,grade+h-.021,l+run/2+.014,width,.042,.028,0xa49b8e,false);
  for(const inset of [.042,.076])b(0,grade+h+.002,l+run/2-inset,width-.16,.004,.014,0x766f64,false)
 }
 for(const dir of [westFace,pi]){
  const front=dir===pi,reach=(front?d:w)/2;
  const [wallX,wallZ]=at(x,z,dir,0,reach),b=local(wallX,wallZ,dir);
  registerGymGlass(wallX,wallZ,dir,front?39.6:27.2);
  for(let j=0;j<5;j++){
   const u=(j%3-1+(j>=3?.5:0))*1.41;
   const [a,c]=at(wallX,wallZ,dir,u,.112+(j%2)*.075);
   const ring=draw(new T.TorusGeometry(.76,.068,5,40),[0x45708a,0x434942,0xab6255,0xc29f55,0x557862][j]);
   ring.position.set(a,j<3?18.7:17.94,c);ring.rotation.y=dir;
   b(u,ring.position.y+.76,.082,.078,.088,.18,steel)
  }
  if(front){
   const {height:floor,landing,count:steps,tread:run,width}=gymNorthSteps;
   const rise=(floor-grade)/steps,foot=landing+steps*run;
   // 03:37 侧窗上方的浅红腰线横贯北面，正中留玻璃门和挑檐。
   glazing(b,0,13.3,31.5,1.87,15,1);
   glazing(b,0,9.5,10.5,3.59,5,1);
   doors(b,floor,10.5,5);
   b(0,11.86,.28,32.11,1.06,.39,accent);
   b(0,15.23,.58,41.99,1.70,1.24,concrete);
   b(0,16.16,.63,42.58,.20,1.40,slate);
   b(0,10.92,1.96,14.32,.53,4,plaster);
   b(0,11.23,2.04,14.36,.13,4.03,slate);
   b(0,11.36,3.99,14.43,.28,.18,white);
   // 北门主挑板、滴水边及精模 GymCanopy 的七根下挂肋，均只占各自标高。
   forbid(x,wallZ-1.96,14.32,4,false,11.185,10.655);
   forbid(x,wallZ-2.04,14.36,4.03,false,11.295,11.165);
   forbid(x,wallZ-3.99,14.43,.18,false,11.5,11.22);
   forbid(x,wallZ-3.901,14.18,.114,false,10.664,10.462);
   for(let j=-3;j<=3;j++)forbid(x+j*2,wallZ-2.2,.166,3.341,false,10.6585,10.4835);
   forbid(x,wallZ-.28,32.11,.39,false,12.39,11.33);
   forbid(x,wallZ-.58,41.99,1.24,false,16.08,14.38);
   forbid(x,wallZ-.63,42.58,1.40,false,16.26,16.06);
   // 平台东端收在附楼前，不穿入红墙。
   const eastEnd=Math.min(23.5,sitePlan.annex[0]-x-.25),westEnd=23.5;
   const mid=(westEnd-eastEnd)/2,span=westEnd+eastEnd;
   b(mid,3.7,landing/2,span,.72,landing,accent);
   b(mid,floor-.115,landing/2,span,.23,landing,white);
   // 只封挑台板和门窗本身。两端悬挑部分底下净高 3.34 米，允许从下层穿过。
   forbid(x-mid,wallZ-landing/2,span,landing,false,floor,3.34);
   // 首层为内退墙脚，玻璃窗仅占左右各三跨。上层门扇不能封到挑台下。
   forbid(x,wallZ-.1075,39.6,.215,false,4.075);
   forbid(x,wallZ-.235,10.5,.47,false,floor+3.36,floor);
   // 两层均能近看平台前沿。板缝、滴水槽和局部旧色参考西侧踏面。
   b(mid,3.411,landing+.017,span,.035,.036,0x817269,false);
   b(mid,floor-.212,landing+.014,span,.026,.038,0x94877b,false);
   const slabs=Math.round(span/1.4);
   for(let j=1;j<slabs;j++){
    const u=mid+span*(j/slabs-.5);
    b(u,floor+.002,landing/2,.013,.004,landing-.02,0x998e84,false);
    b(u,floor-.11,landing+.003,.012,.20,.01,0xb3a79a,false)
   }
   for(const s of [-1,1]){
    glazing(b,s*10.5,8.07,10.5,6.5,5,2);
    for(let j=0;j<3;j++)b((16.05+j*1.75)*s,9.35,.48,.83,10.15,.98,white);
    b(s*6.2,7.47,2.6,.87,6.39,.78,white);
    b(s*6.2,floor+.34,2.6,.97,.68,.89,stone);
    forbid(x-s*6.2,wallZ-2.6,.97,.89,false,10.67,floor);
    for(let j=0;j<3;j++)forbid(x-s*(16.05+j*1.75),wallZ-.48,.83,.98,false,14.43,floor);
    b(s*7.05,11.36,1.96,.26,.28,4,white);
    forbid(x-s*7.05,wallZ-1.96,.26,4,false,11.5,11.22);
    const end=(s>0?westEnd:eastEnd)-.12,start=width/2+.16;
    const count=Math.ceil((end-start)/1.14);
    forbid(x-s*(start+end)/2,wallZ-landing+.11,end-start,.083,false,floor+.982,floor);
    forbid(x-s*end,wallZ-landing/2,.078,landing,false,floor+.98,floor);
    for(const h of [.49,.94])b(s*(start+end)/2,floor+h,landing-.11,end-start,.083,.083,slate);
    for(let i=0;i<=count;i++)b(s*mix(start,end,i/count),floor+.47,landing-.11,.062,.94,.062,slate);
    b(s*end,floor+.94,landing/2,.078,.078,landing,slate);
    for(const r of [.28,1.59])b(s*end,floor+.47,r,.062,.94,.062,slate);
    for(const u of [10,14,18]){
     glazing(b,s*u,2.09,3.31,1.64,2,1);
     forbid(x-s*u,wallZ-.235,3.59,.47,false,3.04,1.14)
    }
   }
   // 地面、23 级踏步、上平台连续衔接，分流扶手及边栏按每级实际高度分段。
   gymFlights.push({x,width,start:wallZ-foot-run/2,end:wallZ-landing,low:grade,high:floor,flat:run/2});
   for(let j=0;j<steps;j++)stoneStep(b,foot-(j+.5)*run,width,run,(j+1)*rise);
   for(const side of [-1,1]){
    const X=x+side*(width/2+.16),Z=wallZ-foot,top=wallZ-landing;
    const edge=new T.Shape([new T.Vector2(Z,grade),new T.Vector2(top,grade),
     new T.Vector2(top,floor+.86),new T.Vector2(Z,grade+.86)]);
    const cheek=new T.ExtrudeGeometry(edge,{depth:.32,bevelEnabled:false});
    draw(cheek.rotateY(-pi/2).translate(X+.16,0,0),white);
    // 外侧拆成斜压顶、伸缩缝与深色墙脚。接缝跟随梯段，低处不悬空。
    const outer=X+side*.161;
    box(outer,grade+.106,(Z+top)/2,.024,.212,top-Z,0x847a72,0,false);
    beam([outer,grade+.75,Z],[outer,floor+.75,top],.033,0x9c948b);
    for(let j=1;j<6;j++){
     const t=j/6,h=mix(grade,floor,t)+.733;
     box(outer,(grade+h)/2,mix(Z,top,t),.018,h-grade,.017,0xb5aca3,0,false)
    }
    beam([X,grade+.89,Z],[X,floor+.89,top+.11],.066,slate);
    // 近景模型下载期间先显示两根分流扶手，避免只有碰撞而看不到栏杆。
    const divider=x+side*2.29,saved=showProxy;
    showProxy='stadium';
    for(let j=0;j<steps;j+=3)
     cyl(divider,grade+rise*(j+1)+.48,Z+(j+.5)*run,.032,.96,steel);
    for(const lift of [.44,.962]){
     beam([divider,grade+rise+lift,Z+.5*run],[divider,floor+lift,top-.5*run],.038,steel);
     box(divider,floor+lift,top+.21-run*.25,.076,.076,.42+run*.5,steel)
    }
    showProxy=saved;
    for(let j=0;j<steps;j++){
     const y=grade+(j+1)*rise,t=Z+(j+.5)*run;
     forbid(X,t,.32,run,false,y+.923);
     forbid(divider,t,.105,run,false,y+1)
    }
    forbid(divider,top+.21,.105,.42,false,floor+1,floor)
   }
  }else{
   const {height:floor,landing,count:steps,tread:run,width}=gymWestSteps;
   glazing(b,0,9.82,27.04,10.07,9,4);
   for(const s of [-1,1])glazing(b,9.46*s,2,8.12,3.51,4,2);
   doors(b,floor,10.8,5);
   b(0,4.16,1.49,40.42,.54,3.1,white);
   // 05:09 可见红色横幅，字样未核实。
   b(0,4.18,3.08,40.43,.95,.16,0xa53338);
   for(const h of [3.69,4.67])b(0,h,3.09,40.5,.058,.19,plaster);
   b(0,(floor-.135)/2,landing/2,width,floor-.135,landing,0xaca398);
   b(0,floor-.0675,landing/2,width,.135,landing,stone);
   for(let j=0;j<steps;j++)stoneStep(b,landing+(steps-j-.5)*run,width,run,(floor-grade)*(j+1)/steps);
   // 扶手按 gym.py 的实际标高和内缩位置分段，腾出两侧可跳越的净空。
   for(const sign of [-1,1]){
    const t=wallZ+sign*(width/2-.093),saved=showProxy;
    showProxy='stadium';
    const low=wallX-landing-steps*run+.11,high=wallX-landing+.05;
    for(const [u,y] of [[low,grade+.143],[high,floor],[wallX-.56,floor]])
     cyl(u,y+.465,t,.031,.93,concrete);
    for(const lift of [.48,.94]){
     beam([low,grade+.143+lift,t],[high,floor+lift,t],.034,concrete);
     box((wallX+high-.56)/2,floor+lift,t,wallX-high-.56,.068,.068,concrete)
    }
    showProxy=saved;
    forbid(wallX-(landing+.56)/2,t,landing-.56,.075,false,floor+.974);
    for(let j=0;j<steps;j++)
     forbid(wallX-landing-(steps-j-.5)*run,t,run,.075,false,grade+(floor-grade)*(j+1)/steps+.974)
   }
   // 西门檐口的横幅低于板底，梁间仍可跳得更高。条灯与模型共用 2.95 米的分隔。
   forbid(wallX-1.49,wallZ,3.1,40.42,false,4.43,3.89);
   forbid(wallX-3.09,wallZ,.19,40.5,false,4.699,3.661);
   forbid(wallX-2.95,wallZ,.121,40.14,false,3.8905,3.8055);
   for(let j=-6;j<=6;j++){
    const t=wallZ+j*2.95;
    forbid(wallX-1.65,t,2.84,.117,false,3.904,3.804);
    if(Math.abs(j)<=2)forbid(wallX-1.64,t+.3,1.242,.204,false,3.896,3.753)
   }
   forbid(gymWestSteps.x-.2,gymWestSteps.z,.4,27.3,false,3.865)
  }
 }
}
