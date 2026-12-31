// 廊下地砖、池边汀步与铺装分缝。
const poolPavingWeather={
 Paving:`
   vec2 grid=p.xz;
   vec2 d=abs(p.xz);
   if(d.y<5.94 || d.y>12.02)grid=mat2(.7071,.7071,-.7071,.7071)*grid;
   float joints=tilework(grid,vec2(.439),.004,0.,.084);
   if(d.y>8.96&&d.y<12.02){
    joints=tilework(grid,vec2(.586,.772),.005,0.,.136);
    base*=vec3(.88,.925,.998);
   }
   float rim=min(abs(d.x-4.8),length(max(d-vec2(2.02,8.9),0.)));
   float splash=(1.-smoothstep(.0,.54,rim+.29*cloud))*(.26-.23*grain);
   base*=joints*(1.-splash+.163*cloud+.175*grain+.24*grit);
   base*=1.-.17*dustPatch*(1.-smoothstep(.17,1.69,rim));
   base=mix(base,base*vec3(.56,.567,.48),smoothstep(.27,.48,.34*cloud+.27*grain+.23*grit));
   base*=mix(vec3(.75,.73,.64),vec3(1.),smoothstep(.23,.91,rim+.5+grain));
   base*=1.-.26*(1.-smoothstep(.0,.32,rim));`,
 Border:`
   vec2 grid=abs(p.x)>4.9?vec2(.37,.61):vec2(.668,1.02);
   base*=tilework(p.xz,grid,.006,.0,.112)*(.98+.205*grain+.22*grit);
   base*=.74+.26*smoothstep(.02,.6,abs(abs(abs(p.x)-6.82)-1.46));`,
};
