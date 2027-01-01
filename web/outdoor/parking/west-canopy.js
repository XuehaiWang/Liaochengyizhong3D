// 地理园西边的浅色长顶。弧度、半透明顶板、骨架和地下库门细部为示意。
function buildWestCanopy({line,axis,level,half,wall,cover,lintel,end}){
 const width=half+wall+.15,metal=0x52696b,edge=0xa4b6b4;
 const roof=(z,u)=>[axis(z)+u,2.47+.62*(1-(u/width)**2),z];
 const panels=[],count=12,step=2*width/count;
 const stations=line.filter(([z])=>z>=cover);
 for(let i=0;i<stations.length;i++){
  const [z,x]=stations[i];
  for(let s of [-1,1]){
   const u=s*(half+wall/2),post=x+u;
   box(post,1.508,z,.134,1.748,.137,metal);
   box(post,.697,z,.205,.095,.217,slate);
   beam([post,1.858,z],[post-.616*s,2.592,z],.047,metal);
   forbid(post,z,.175,.151,false,2.55);
   if(i){
    const [a,X]=stations[i-1];
    strip(X+u,a,post,z,.172,.162,2.403,metal);
    strip(X+s*width,a,x+s*width,z,.126,.115,2.45,edge);
    strip(X+u,a,post,z,.106,.103,2.295,0x384d4f)
   }
  }
  for(let j=0;j<count;j++){
   const u=j*step-width,a=roof(z,u),b=roof(z,u+step);
   beam(a,b,.062,edge);
   if(!i)continue;
   const t=stations[i-1][0],c=roof(t,u),d=roof(t,u+step);
   panels.push(...c,...a,...b,...c,...b,...d);
   if(j&&j%2===0)beam(c,a,.034,metal);
   // 沿顶板每半米取净高，拱脚与拱顶分别限高。
   const low=Math.min(a[1],b[1])-.065;
   flatRail(c[0]+step/2,t,a[0]+step/2,z,step,Math.max(a[1],b[1])+.062,low)
  }
 }
 const canopy=faces(panels,0x91b8bf);
 canopy.name='west-garage-canopy';
 canopy.material.transparent=true;canopy.material.opacity=.82;
 canopy.material.depthWrite=false;
 // 末段过梁下进入暗部，卷帘封到地面。仅坡道开放。
 const x=axis(lintel),base=level(end),top=base+2.68,back=axis(end);
 box(x,(top+.66)/2,lintel,half*2+.06,.66-top,.29,0x96988c);
 box(x,top+.146,lintel-.155,half*2,.26,.034,0x303b3c);
 for(let i=-9;i<=9;i++){
  batch('box',x+i*.346,top+.146,lintel-.178,.132,.218,.022,laneYellow,0,false,
   new T.Quaternion().setFromAxisAngle(v(0,0,1),-.45))
 }
 const soffit=[[x-half,lintel],[back-half,end],[back+half,end],[x+half,lintel]];
 slab(soffit,.16,.16-top,0x777e78);
 for(const s of [-1,1]){
  box(x+s*(half-.11),base+1.34,lintel,.23,2.68,.34,0x495456);
  forbid(x+s*(half-.11),lintel,.23,.34,false,.66);
  for(let j=0;j<6;j++)box(x+s*(half-.11),base+.24+j*.36,lintel-.18,.231,.164,.031,laneYellow);
  box(axis(end-3)+s*1.45,top-.046,end-3,1.22,.092,.21,0xeeeacf)
 }
 forbid(x,lintel,half*2,.29,false,.66,top);
 // 横截面保持平行于过梁，沿用棚顶的分条宽度，避免斜向碰撞盒越过入口两角。
 for(let j=0;j<count;j++){
  const u=((j+.5)/count*2-1)*half;
  flatRail(x+u,lintel,back+u,end,2*half/count,.16,top)
 }
 box(back,(base+.62)/2,end,2*(half+wall),.62-base,.29,0x293538);
 box(back,.644,end,2*(half+wall)+.06,.079,.397,0xbab4a6);
 for(let j=0;j<22;j++)box(back,base+.063+j*.119,end-.16,half*2-.23,.112,.089,0x455153,0,false);
 forbid(back,end,2*(half+wall),.43,false,.684)
}
