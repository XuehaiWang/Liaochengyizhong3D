// 小球场与拦网。
function buildSmallCourts({pitch,outline}){
 // B 04:15 中红色边带与篮球场相接。三处小场共用网面和场线，网绳随上沿下垂。
 approx(()=>{
  const {centers,pads,length,width,post}=smallCourts;
  const positions=[],uv=[],indices=[];
  const panels=18,netHalf=post-.146,drop=.945,top=2.283;
  for(const [l,r,n,s] of pads)pad((l+r)/2,(n+s)/2,r-l,s-n,0xb58271,.063);
  for(const [x,z,across] of centers){
   const [w,d]=across?[length,width]:[width,length];
   pad(x,z,w,d,0x81a591,.076);
   const mark=.073;
   outline(x,z,w-mark,d-mark,.093,mark);
   for(const v of [-length/6,0,length/6]){
    if(across)pitch(x+v,z,mark,d-2*mark,.093);
    else pitch(x,z+v,w-2*mark,mark,.093)
   }
   // u 始终沿网长，v 沿场地长边。立柱、底盘与步行阻挡共用同一对端点。
   const pt=(u,y,v=0)=>across?[x-v,y,z+u]:[x+u,y,z+v];
   const bar=(u,y,v,w,h,d,c,cast=true)=>box(...pt(u,y,v),w,h,d,c,across?-pi/2:0,cast);
   const postColor=0x346160,iron=0x444d4a,tape=0xeee8db;
   const span=post*2;
   forbid(x,z,across?.045:span,across?span:.045,false,top+.035,top-drop-.1);
   for(const s of [-1,1]){
    const u=s*post;
    forbid(x+(across?0:u),z+(across?u:0),.23,.23,false,2.45);
    const cylinder=(y,r,h,c)=>cyl(...pt(u,y),r,h,c);
    cylinder(.085,.115,.044,iron);
    cylinder(.159,.087,.116,slate);
    cylinder(1.307,.053,2.204,postColor);
    cylinder(2.412,.062,.048,iron);
    cylinder(2.441,.051,.018,trim);
    const ties=[top,top-drop];
    for(const y of ties){
     cylinder(y,.067,.064,trim);
     bar(s*(netHalf+post-.06)/2,y,0,post-netHalf-.06,.022,.022,iron)
    }
    for(let i=1;i<=3;i++)bar(s*(netHalf+post-.05)/2,top-i*drop/4,0,post-netHalf-.045,.009,.011,iron,false);
    bar(s*netHalf,top-drop/2,0,.046,drop+.028,.024,tape);
    // 收线器沿球柱外侧贴装。
    bar(u+s*.069,1.71,0,.07,.166,.098,iron);
    bar(u+s*.086,1.726,0,.056,.06,.125,trim);
    bar(u+s*.073,1.976,0,.009,.39,.011,iron,false)
   }
   const height=t=>top-.081*(1-(2*t-1)**2);
   for(let j=0;j<=panels;j++){
    const t=j/panels,u=(2*t-1)*netHalf,y=height(t);
    const i=positions.length/3;
    positions.push(...pt(u,y),...pt(u,y-drop));
    uv.push(t,1,t,0);
    if(!j)continue;
    indices.push(i-2,i-1,i,i,i-1,i+1);
    // 上下包边跟随同一条弧线。只把窄带和立柱投进阴影图。
    for(const [offset,h,b] of [[0,.069,.029],[drop,.029,.021]]){
     const a=v(...pt(u-2*netHalf/panels,height((j-1)/panels)-offset));
     const delta=v(...pt(u,y-offset)).sub(a),mid=a.addScaledVector(delta,.5);
     batch('box',mid.x,mid.y,mid.z,delta.length()+.0001,h,b,tape,0,true,
      new T.Quaternion().setFromUnitVectors(v(1,0,0),delta.normalize()))
    }
   }
  }
  sportsCourtMesh('small-court-nets',positions,uv,indices,0x263635,87,9)
 });
}
