// 柱子经历日晒、反复碰擦和近地水溅。漆面破损集中在少数小片内。
const columnWear=`
   vec2 centre=vec2(sign(p.x)*(abs(p.x)<6.82?5.36:8.28),-16.98+round((p.z+16.98)/3.20778)*3.20778);
   float pick=lot(floor(centre*8.));
   vec3 local=vec3(p.x-centre.x,p.y,p.z-centre.y);
   float mark=dot(local.xz,vec2(cos(pick*6.28),sin(pick*6.28)));
   float rub=smoothstep(.13,.87,belt*.95+.57*mark+.41*grain);
   float weather=texture2D(grains,vec2(p.x+p.z*.67,p.y)*vec2(1.27,.98)).b;
   float knocks=weather*.21+.49*grain+.19*split+.12*run+.071*grit;
   float baseWear=1.-smoothstep(.46,.82,p.y+.08*weather);
   float bare=knocks+.155*rub+.268*baseWear+.66*mark+.075*pick;
   float ragged=smoothstep(.374,.422,bare);
   float inner=smoothstep(.429,.461,bare);
   base*=.88+.12*weather-.16*baseWear-.13*ragged;
   base=mix(base,vec3(.415,.125,.055),rub*.32);
   base=mix(base,vec3(.066,.019,.009),ragged*.84);
   base=mix(base,vec3(.294,.157,.082)*(.93+.87*split+.37*grain),inner*.91);`;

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
   // 红漆先失光褪色，再于柱脚、扶手和顺纹开裂处露出木底。
   float belt=1.-smoothstep(.03,.37,abs(p.y-1.17+.12*grain));
   float split=texture2D(grains,q*vec2(4.8,.176)).g-.5;
   float loss=.71*grain+.53*cloud+.27*grit+.47*run+.32*split+.19*splash+.098*belt;
   float peeled=smoothstep(.23,.297,loss);
   float timber=smoothstep(.303,.351,loss);
   base*=.928+.128*split-.18*smoothstep(.51,.83,runOff+.22*cloud)-.24*splash;
   base=mix(base,vec3(.31,.089,.046),smoothstep(.02,.51,loss)*.29);
   base=mix(base,vec3(.064,.025,.013),.81*peeled);
   base=mix(base,vec3(.27,.146,.071)*(.71+.86*split+.24*grain),timber*.88);
   float ring=1.-smoothstep(.01,.15,abs(p.y-.485+.081*grain));
   base*=1.-.37*smoothstep(.16,.39,run+.35*grain)*splash-.34*ring;
   base*=.9+.13*run;
   base+=vec3(.06,.027,.012)*belt*max(.0,grit+.31);`,
 clay:`
   float stain=smoothstep(.13,.51,cloud+grain*.7+grit*.15);
   float dust=smoothstep(.1,.48,n.y*.35+grain*.5);
   base*=.821+.24*grain+.27*cloud+.18*grit;
   base=mix(base,vec3(.57,.345,.19),dust*.123);
   float growth=smoothstep(.17,.37,grain*.59+cloud*.5+grit*.17+.18*runOff);
   base=mix(base,vec3(.067,.074,.027),growth*.78);
   base+=vec3(.09,.079,.045)*n.y*n.y*smoothstep(.41,.56,.33*grit+.45*grain+.42*cloud);
   float grime=smoothstep(.34,.71,.36*runOff+.42*grain+cloud*.48+.28*grit);
   base=mix(base,base*vec3(.37,.475,.469),stain*.85);
   base*=.99-.35*grime-.15*(1.-smoothstep(-.75,.25,n.y));
   base*=.78+.22*smoothstep(.018,.105,abs(p.y-3.254));
   base=mix(base,base*vec3(.51,.59,.34),smoothstep(.43,.66,.32*grit+.4*grain+.42*cloud+.11*runOff));`,
};
