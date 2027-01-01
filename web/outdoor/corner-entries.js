// 转角门厅与台阶。
function cornerEntry(x,z,side,name){
 const outward=side===1?westFace:east;
 const b=(u,y,l,w,h,d,c,cast=true)=>box(x+side*u,y,z+l,w,h,d,c,0,cast);
 const granite=0x987663,board=0xf3f1e9,aluminium=0xbfbeb7;
 const left=-2.43,top=-3.24,right=8.36,back=7.32,w=right-left,d=back-top;
 entrySteps.push({x,z,side,left,top,right,back});
 // 同一块台基向北和向街侧退台，转角处没有交叠的两组楼梯。
 for(let i=0;i<3;i++){
  const a=left-.32*(2-i),v=top-.32*(2-i);
  b((right+a)/2,.135+.151*i,(back+v)/2,right-a,.154,back-v,granite);
  b((right+a)/2,.205+.151*i,(back+v)/2,right-a+.046,.036,back-v+.046,0xddc6a8)
 }
 // 门罩只包住门外两条边，保留厅内吊顶和二层地面。
 for(const [u,l,span,run] of [[(left+right)/2,top/2,w,-top],[left/2,back/2,-left,back]]){
  b(u,3.94,l,span,.91,run,board);
  b(u,3.482,l,span-.012,.058,run-.012,0xdedacf);
  forbid(x+side*u,z+l,span,run,false,4.395,3.453)
 }
 // 朝北一侧的金属栏，以及圆梦楼门边的红柜。柜内物品看不清。
 for(const y of [1.003,1.49])b(right-.097,y,top/2,.052,.052,-top,0x3d4440);
 for(let i=0;i<=14;i++)b(right-.097,1.16,top*i/14,.028,.657,.028,0x3d4440);
 // 栏顶低于雨篷，可从北侧越过。立柱与红柜各有独立边界。
 forbid(x+side*(right-.097),z+top/2,.052,-top,false,1.516);
 if(side<0){
  const u=7.266;
  b(u,1.125,-.778,.9,1.2,.488,0x82292a);
  b(u,1.742,-.778,.942,.052,.513,0xb03630);
  for(let k of [-1,1]){
   const a=u+k*.216;
   b(a,1.142,-1.03,.397,1.12,.03,0xa33131);
   b(a,1.159,-1.049,.301,.95,.017,0x3d2e2e);
   b(a,1.113,-1.063,.24,.046,.017,0x813732);
   b(u+k*.049,1.17,-1.087,.024,.188,.045,aluminium)
  }
  forbid(x+side*u,z-.778,.942,.513,false,1.768)
 }
 for(let k=0;k<8;k++){
  const u=left+.75+1.33*k,l=top+.65+1.32*k;
  forbid(x+side*u,z+top+1.64,.168,.166,false,3.456,3.432);
  forbid(x+side*(left+1.3),z+l,.168,.166,false,3.456,3.432);
  b(u,3.444,top+1.64,.168,.024,.166,k%2?0x88847f:0xfff7d7,false);
  b(left+1.3,3.444,l,.168,.024,.166,k%2?0xfff7d7:0x88847f,false)
 }
 for(let [u,l] of [[left+.46,top+.47],[3.36,top+.47],[right-.43,top+.47]]){
  b(u,1.998,l,.51,3,.5,cladding);
  b(u,.673,l,.568,.32,.55,0x474746);
  for(let s of [-1,1])b(u+s*.201,2.158,l-.26,.051,2.65,.034,0x443e3c);
  if(name==='圆梦楼'&&u<7){
   b(u,2.14,l-.273,.36,2.61,.045,0x993b32);
   // 另一根柱子下半行较模糊，留待清晰图像核实。
   if(u<0)[...'立大志展宏图圆理想之梦'].forEach((letter,k)=>
    plaque(letter,x+side*u,3.285-k*.226,z+l-.30,.202,.221,pi,'#ffead1'))
  }
  forbid(x+side*u,z+l,.51,.5,false,3.498);
  forbid(x+side*u,z+l,.568,.55,false,.833)
 }
 // 在原窗格外重新包覆一层浅色石材，两面的门框分别退入柱后。
 for(const angle of [pi,outward]){
  const north=angle===pi,sign=north?-side:side;
  const panel=local(x,z,angle);
  const p=(u,y,l,W,H,D,c)=>panel(sign*u,y,l,W,H,D,c,false);
  showProxy=side===1?'zhuimeng':'yuanmeng';
  p(3.69,2,.39,8.45,3.08,.24,faceTile);
  p(3.67,1.91,.526,5.76,2.79,.071,0x2f464a);
  for(let i=0;i<6;i++){
   let u=1.29+i*.95;
   p(u,1.74,.582,.89,2.33,.049,[0x718384,0x4d6062,0x394b4b,0x394b4b,0x4d6062,0x718384][i]);
   p(u-.466,1.944,.626,.057,2.75,.076,aluminium);
   p(u,1.56,.62,.89,.039,.018,0xe8c658);
   p(u+(i%2?-.366:.366),1.58,.676,.027,.81,.035,aluminium)
  }
  for(let y of [.566,2.924,3.29])p(3.683,y,.628,5.79,.069,.087,aluminium);
  p(6.55,1.938,.632,.071,2.72,.068,aluminium);
  showProxy=false;
  for(let j of [-1,1])for(let k=-2;k<=2;k++)
   p((north?2.96:2.05)+j*3.94,3.94+k*.059,(north?-top:-left)+.016,1.72,.022,.018,0xc2c3c0)
 }
 b(0,1.998,0,1.39,3,1.39,faceTile);forbid(x,z,1.39,1.39,false,3.498);
 b(0,2.04,-.702,.77,.38,.028,0xf3eeea);
 b(0,2.254,-.713,.77,.11,.022,0x983427);
 plaque(side===1?'高二教学楼':'高三教学楼',x,2.049,z-.724,.688,.158,pi,'#434542');
 // 校方照片的圆形徽章只保留外圈与色块，等校方标识可用范围明确后再换。
 const disk=graphic(192,192,(c,W,H)=>{
  c.translate(W*.5,H*.5);c.fillStyle='#e6e4da';c.strokeStyle='#9d4842';
  c.lineWidth=4;c.beginPath();c.arc(0,0,89,0,tau);c.fill();c.stroke();
  c.beginPath();c.arc(0,0,68,0,tau);c.stroke();
  c.fillStyle='#a64440';c.beginPath();c.arc(0,-22,13,0,tau);c.fill();
  for(const s of [-1,1]){c.beginPath();c.moveTo(0,37);c.lineTo(48*s,-18);c.lineTo(0,9);c.fill()}
 });
 const badge=new T.Mesh(new T.PlaneGeometry(.723,.723),new T.MeshBasicMaterial({map:disk,transparent:true}));
 badge.rotation.y=pi;badge.position.set(x+side*3+1.54,3.94,z+top-.032);scene.add(badge);
 plaque(name,x+side*3,4.032,z+top-.022,2.14,.494,pi,'#a22725');
 plaque(side===1?'ZHUIMENGLOU':'YUANMENGLOU',x+side*3,3.69,z+top-.023,2.03,.148,pi,'#982e29');
 if(side<0)plaque('美好未来在这里起航',x+side*(left-.023),3.94,z+1.89,5.95,.59,outward,'#a42728');
 // 追梦楼街侧题字末尾有遮挡，待有清晰照片再刻字。
 ao(x+side*2,z+1.5,14,14,.534);
 // 简模的面板比精模外挑，加载后撤下多出的两层，避免门前横走被旧玻璃挡住。
 const panels=proxyPosts[side===1?'zhuimeng':'yuanmeng'];
 const mark=blocks.length;
 forbid(x+side*3.69,z-.255,8.45,.51,false,3.54);
 forbid(x-.255*side,z+3.69,.51,8.45,false,3.54);
 forbid(x+side*3.67,z-.589,5.83,.21,false,3.325);
 forbid(x-.589*side,z+3.67,.21,5.83,false,3.325);
 for(const p of blocks.slice(mark))panels.add(p)
}
