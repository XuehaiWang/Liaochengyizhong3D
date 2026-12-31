// 跑道与草坪分层。用弯道圆心的距离记录第几道，雨水槽沿同一圆弧延伸。
function trackSurface(mesh,kind,color){
 const mat=new T.MeshStandardMaterial({color,side:T.DoubleSide,roughness:.91});
 const field=`
  vec2 d=p.xz-vec2(${fx},${fz});
  float arc=abs(d.x)-${straight.toFixed(2)};
  float radius=length(vec2(max(arc,0.),d.y));
  float lane=(radius-${inner})/${laneWidth};
 `;
 const styles={
  apron:`
   vec2 u=abs(q-vec2(${stadiumPlan.x},${stadiumPlan.z}));
   float outside=step(q.y,${stadiumPlan.z});
   float stripWidth=step(${stadiumPlan.foot},u.x)*step(u.x,${stadiumPlan.wing});
   float front=u.x<${stadiumPlan.wing}?${stadiumPlan.front}:${stadiumPlan.front+.29};
   float depth=front+u.y*(outside*2.-1.);
   float gap=mix(max(0.,depth),u.y*outside,stripWidth);
   if(q.y>${stadiumPlan.z+stadiumPlan.back})gap=u.y-${stadiumPlan.back};
   float shadow=exp(-7.*gap)+.16*exp(-2.*gap);
   float stain=smoothstep(.17,.44,grain+.38*cloud+.27*grit);
   base*=tilework(q+vec2(.065,.036),vec2(.62,.425),.005,.5,.149);
   base*=.959+.37*grit+.33*grain+.18*cloud-.19*stain;
   base*=1.-.55*shadow;
  `,
  track:`
   float heel=1.-smoothstep(.08,.39,abs(fract(lane)-.455+.089*grain));
   float useBand=heel*(1.-.51*smoothstep(1.,6.,lane))*step(.0,lane);
   base=mix(base,vec3(.36,.564,.587),useBand*(.18+.107*cloud+.093*grain));
   float wearMask=smoothstep(.16,.45,grain+.56*cloud+.22*grit);
   base*=.959+.252*cloud+.245*grain+.59*grit-.052*seam(lane,.02)-.13*wearMask;
   base*=1.-.085*seam((abs(d.y)+max(arc,0.))*.235,.005);
  `,
  clay:`
   vec2 pit=abs(q-vec2(${stadiumPlan.sand.join(',')}))-vec2(${stadiumPlan.sandWidth/2},${stadiumPlan.sandLength/2});
   float spread=1.-smoothstep(.09,.74,length(max(pit,vec2(0.)))+.38*grain+.33*grit);
   base=mix(base,vec3(.525,.372,.223),spread*(.49+.36*grain+.62*grit));
   base*=.989+.274*cloud+.189*grain+.497*grit;
   base+=vec3(.054,.056,.043)*smoothstep(.17,.47,grain+cloud*.6);
  `,
  turf:`
   float path=abs(abs(d.x)-47.17);
   float goal=(1.-smoothstep(.4,5.3,path))*(1.-smoothstep(2.,7.3,abs(d.y)));
   float stripes=mod(floor((d.x+48.)/6.),2.);
   base=mix(base,base*vec3(1.36,1.25,1.22),stripes);
   base=mix(base,vec3(.25,.237,.073),goal*(.36+.34*grain+.31*cloud));
   base*=.943+.47*grain+.305*cloud+.372*grit+.63*(coarse.a-.5)+.24*(fine.a-.5);
  `,
  drain:`
   float u=arc<=0.?d.x:sign(d.x)*(48.+35.22*atan(arc,abs(d.y)));
   float slot=seam(u/.332,.312)*seam((radius-35.22)*3.,.071);
   float grate=1.-.5*seam(u/.996,.006)-.12*seam((radius-35.22)*9.34,.042);
   base*=grate*(.956+.34*grit+.12*grain);
   base=mix(base,vec3(.013,.022,.026),.93*slot);
  `,
  paint:`
   float fleck=smoothstep(.056,.38,grain+.48*grit+.374*cloud);
   base*=1.-.677*fleck+.163*grain+.326*grit;
  `
 };
 mesh.material=exteriorFinish(kind,mat,field+styles[kind],kind==='turf'?'.56':'.314');
 mesh.castShadow=false;
 return mesh
}
