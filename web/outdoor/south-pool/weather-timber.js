// 木构雨痕与瓦面积尘。
const poolTimberWeather={
 wood:`
   vec2 q=vec2(p.x-p.z,p.y);
   float run=texture2D(grains,q*vec2(2.1,.12)).g-.5;
   float splash=1.-smoothstep(.41,.96,p.y+.245*cloud+.29*grain);
   float fade=smoothstep(.27,.79,.46+cloud*.59+run*.3+grain*.3);
   base=mix(base,vec3(.41,.166,.084),.216*fade);
   float scuff=smoothstep(.445,.6,grain*.53+grit*.42+runOff*.36+.071*splash);
   base*=.894+.18*grain+.19*run+.187*grit-.326*splash;
   base=mix(base,vec3(.228,.136,.092),scuff*(.16+.65*splash));
   base*=1.-.24*smoothstep(.58,.87,runOff+.1*cloud)*(.19+splash);
   base*=1.-.225*(1.-smoothstep(.21,.77,abs(p.y-3.08)));
   float chip=smoothstep(.47,.58,.22*grit+.225*runOff+.35*grain+.21*cloud+.13*splash);
   base=mix(base,vec3(.237,.171,.114),chip*.73);
   base*=.88+.12*smoothstep(.4,.8,p.y);
   base=mix(base,vec3(.256,.196,.142),smoothstep(.36,.57,grain*.8+grit*.37)*splash*.7);`,
 clay:`
   float stain=smoothstep(.13,.51,cloud+grain*.7+grit*.15);
   float dust=smoothstep(.1,.48,n.y*.35+grain*.5);
   base*=.89+.21*grain+.21*cloud+.16*grit;
   base=mix(base,vec3(.758,.503,.321),dust*.157);
   float grime=smoothstep(.34,.71,.36*runOff+.42*grain+cloud*.48+.28*grit);
   base=mix(base,base*vec3(.37,.475,.469),stain*.85);
   base*=.99-.35*grime-.15*(1.-smoothstep(-.75,.25,n.y));
   base*=.78+.22*smoothstep(.018,.105,abs(p.y-3.254));
   base=mix(base,base*vec3(.51,.59,.34),smoothstep(.43,.66,.32*grit+.4*grain+.42*cloud+.11*runOff));`,
};
