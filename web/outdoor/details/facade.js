// 墙面与立面装饰。
function facadeStrokes(){
 // 校名墙的灰砖由材质按米制勾缝
 for(let s of [-1,1]){
  const x=s<0?-37.1:westGarage.axis(westGarage.mouth)+westGarage.half+1.68;
  for(let j=-5;j<=5;j++)box(x+.176*j,.58,4.53*s,.074,1.08,.31,0xc4cdca);
  box(x,1.13,4.53*s,2.06,.081,.41,slate);forbid(x,4.53*s,2.06,.41,false,1.171)
 }
 // 街道树下的绿篱与路缘
 for(let s of [-1,1])for(let [a,b] of [[10,19],[24,33],[35,39],[48,52],[86,93],[117,126]]){
  for(let z=a;z<=b;z+=1.13){
   if(s<0&&a===86)continue;
   if(s>0&&z<29&&z>21)continue;
   const x=s*6.55,H=rnd(.34,.55),A=rnd(0,pi);
   // 仍消耗同一组随机数，不改变其他树位。避免绿篱伸入停车棚横路。
   if(s>0&&a===48)continue;
   if(s>0||z>45)batch('leaf1',x,.39,z,.65,H,.79,0x42652e,A)
  }
 }
 for(let z of [90,123]){
  for(let s of [-1,1]){box(5.21*s,.14,z, .22,.25,3.23,stone);box(5.21*s,.28,z,.27,.055,3.36,plaster)}
 }
 for(const station of [14,32,89,122]){
  for(let s of [-1,1]){
   // 园路北口的矮柱落在曲径边线上，沿原铺地向南挪到路侧。
   const z=station===14&&s<0?15.08:station;
   if(z===89&&s<0)continue;
   let x=s*7.84;forbid(x,z,.66,.73,false,1.15);
   box(x,.49,z,.58,.95,.64,0xb3c2bc);box(x,.89,z,.63,.22,.68,slate);box(x,1.07,z,.66,.16,.73,white)
  }
 }
 for(let x of [-70,-61,-51,-24,-15,9,22,35,56,62]){
  bench(x,146.92,0)
 }
 // 树干落在四段树池里，避开木架横梁和南庭各条东西支路，保留原来八棵树。
 for(const z of [102.66,104.86,109.72,113.86,119.47,123.54,129.04,132.44])
  tree(westArbor.treeX,z,rnd(5.14,7.18),2.21);
 // 追梦楼北侧给窗台留空，花池北缘与车道之间保留路缘。
 const rowZ=eastBay.roadZ+eastBay.roadWidth/2+1.35;
 for(let x of [25,39,55,69]){
  bed(x,rowZ,8,1.78,true);tree(x,rowZ,7.4,2.54)
 }
 // 北院折角处的花床移到同一排的西端。
 for(const x of [16,24,32,40,48,56,73.4])bed(x,-52,5,1.9,true);
 for(let x of [-35,-28,-20,-12,-5,3,12]){
  if(x<0&&x!==-12&&x!==-5)bed(x,-8.6,3.8,1.19,true)
 }
 // 西侧沿河步道
 for(let i=0;i<shore.length-1;i++){
  const [x,z]=shore[i],[X,Z]=shore[i+1];
  const n=Math.round(Math.hypot(X-x,Z-z)/9);
  row(x+6,z+3,X+6,Z-4,n,(a,b,j)=>{
   if(Math.abs(b)<7)return;
   pad(a,b,3.18,6.23,grass,.008,.32);
   tree(a,b,rnd(6.93,9.27),rnd(2.1,3.06),j%4===1?1:0);
   if(j%2===0)bench(a-2.4,b,westFace+.28)
  })
 }
 // 东边沿用原栏杆。影像不能确认有网面，先补齐立柱与横杆的连接。
 const x=110.2,a=149,b=230.61;
 for(let i=0;i<12;i++){
  const z=mix(a,b,i/11);
  cyl(x,1.81,z,.057,3.6,slate);forbid(x,z,.114,.114,false,3.632);
  cyl(x,.078,z,.137,.135,slate);
  cyl(x,3.61,z,.067,.044,trim);
  for(const y of [1.4,3.48])cyl(x,y,z,.074,.132,slate)
 }
 for(const y of [1.4,3.48]){
  strip(x,a,x,b,.065,.083,y,trim);
  forbid(x,(a+b)/2,.065,b-a,false,y+.0415,y-.0415)
 }
}
facadeStrokes();
