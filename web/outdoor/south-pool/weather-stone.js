// 假山的潮湿带、驳岸和压顶石的风化。
const poolStoneWeather={
 Plinth:`
   float mark=1.-smoothstep(.28,.454,p.y+.087*grain);
   float algae=smoothstep(.38,.73,runOff+.37*cloud+.57*grain+.37*grit);
   base*=.85+.22*cloud+.26*grain+.29*grit-.27*mark;
   base*=mix(vec3(1.),vec3(.34,.387,.168),algae*(.23+.66*mark));`,
 Limestone:`
   float layer=texture2D(grains,vec2(p.x*.34+p.z*.24,p.y*1.9+.06*cloud)).g-.5;
   float veins=texture2D(grains,vec2((p.x-.78*p.z)*.91,p.y*.19+.042*grain)).g;
   float seep=smoothstep(.54,.81,veins+.44*cloud);
   vec2 cragUV=vec2(p.x+.55*p.z+.13*p.y,p.z-.57*p.x+1.22*p.y);
   float line=crack(2.48*cragUV+vec2(cloud*.53+.147*grain,.34*cloud+.065*grit));
   float cracks=line*smoothstep(.32,.71,.51+cloud+.4*grain);
   float flake=smoothstep(.047,.12,abs(micro.b-.34*grain-.55));
   base*=1.-.285*cracks-.102*(1.-flake)-.28*smoothstep(.68,.95,runOff+grain*.56);
   base*=vec3(1.,1.019,1.039);
   grain+=.38*layer+.29*grit-.33*cracks;
   base*=vec3(1.,.99,.985)*(.965+.33*cloud+.38*grain+.32*grit+.18*layer);
   base=mix(base,base*vec3(.74,.634,.536),seep*.78);
   base*=mix(vec3(.74,.64,.55),vec3(1.05),smoothstep(-.66,.65,n.y+grain*.55));
   float wet=1.-smoothstep(.385,.777,p.y+.26*cloud+.142*grain);
   base=mix(base,base*vec3(.27,.38,.225),wet);
   // 池水在 .369 米，水线向上留出深色湿带和断续的石灰白边。
   float reach=p.y+.16*grain+.13*cloud;
   float moss=(1.-smoothstep(.63,1.45,reach))*smoothstep(.18,.68,seep+.6*grain+.36*grit+.21);
   float chalk=1.-smoothstep(.012,.062,abs(reach-.51));
   base=mix(base,vec3(.047,.067,.017)*(.9+.5*grit),moss*.84);
   base+=vec3(.073,.059,.033)*chalk*(.21+.79*dustPatch);
   base*=.82+.22*smoothstep(.05,.71,n.y)-.18*cracks-.29*seep;
   base*=mix(vec3(1.),vec3(.36,.384,.255),smoothstep(.29,.49,.41*runOff+.41*grain+.23*grit+.43*cloud)*(.69-.34*n.y));`,
 Coping:`
   float edge=smoothstep(1.69,1.926,max(abs(p.x),abs(p.z)-6.9));
   float waterline=1.-smoothstep(.371,.439,p.y+.05*grain+.04*cloud);
   float rain=texture2D(grains,vec2((p.x+p.z)*1.4,p.y*.34)).g;
   float splash=1.-smoothstep(.11,.44,p.y+.19*grain);
   float drip=smoothstep(.59,.81,runOff+.27*cloud+.17*grain)*smoothstep(.028,.24,.57-p.y);
   base*=1.-.39*drip-.12*dustPatch-.13*(1.-smoothstep(.0,.1,abs(p.y-.423)));
   float damp=mix(waterline,splash,edge);
   base*=.97+.19*cloud+.24*grain+.28*grit;
   base=mix(base,base*vec3(.36,.36,.23),.19*rain+.67*damp);
   base=mix(base,base*vec3(.39,.58,.237),smoothstep(.41,.78,rain+.31*grain)*damp);
   base*=.64+.36*smoothstep(.396,.48,p.y);
   float offset=abs(p.z)-clamp(round((abs(p.z)-.06)/1.7),2.,4.)*1.7-.06;
   float below=max(abs(offset)-.316,abs(abs(p.x)-1.824)-.349);
   base*=.536+.464*smoothstep(-.013,.16,below);
   float joints=seam((abs(p.x)>1.59?p.z:p.x)/1.7,.012);
   float crust=smoothstep(.34,.74,rain+.53*grain+.29*grit+.17*cloud);
   float green=smoothstep(.55,.83,crust+.26*drip+.31*joints+.13*dustPatch);
   base*=.93-.17*smoothstep(.11,.34,grain*.47+cloud*.28+.18*grit)-.13*drip;
   base*=mix(vec3(1.),vec3(.34,.424,.163),green*(.26+.53*damp+.20*drip));
   base+=vec3(.091,.076,.049)*crust*(1.-smoothstep(.005,.045,abs(p.y-.398-.029*grain)));`,
};
