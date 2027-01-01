// 停车棚标牌。
function eastShelterNotices({steel,metal,light}){
 // 蓝底竖牌垂直于檐线。使用画面里可读的字，模糊处只保留通用标题。
 const notices=new Map();
 function notice(xx,t,index){
  const lines=[['安全才是真理','速度不是第一'],['高高兴兴骑小车'],['晨携清风来'],[]][index];
  const w=.5,h=1.1,y=1.36;
  for(let s of [-1,1]){
   cyl(xx,1.032,t+s*w/2,.022,1.937,metal);
   cyl(xx,.103,t+s*w/2,.057,.052,steel)
  }
  // 近牌上方可见三角支撑。窄边框与檐管相连，不在柱间另加落地支柱。
  box(xx,1.961,t,.046,.045,w+.056,metal);
  box(xx,2.164,t-w/2,.044,.433,.044,metal);
  beam([xx,2.24,t-w/2],[xx,1.964,t-.061],.02,metal);
  box(xx,y,t,.047,h+.036,w+.036,light);
  if(!notices.has(index)){
   const tex=graphic(288,608,(ctx,W,H)=>{
    ctx.fillStyle='#163d78';ctx.fillRect(0,0,W,H);
    ctx.strokeStyle='#efe6d1';ctx.lineWidth=5;ctx.strokeRect(3,3,W-6,H-6);
    ctx.fillStyle='#fff6da';ctx.textAlign='center';ctx.textBaseline='middle';
    const columns=[...lines,'温馨提示'];
    columns.forEach((line,i)=>{
     const step=Math.min(86,533/line.length);
     ctx.font='bold '+(line==='温馨提示'?62:Math.floor(step*.91))+'px "PingFang SC","Microsoft YaHei",sans-serif';
     [...line].forEach((c,j)=>ctx.fillText(c,(1-(i+.5)/columns.length)*(W-18)+9,H/2+(j-(line.length-1)/2)*step,86))
    })
   });
   notices.set(index,new T.MeshBasicMaterial({map:tex,polygonOffset:true,polygonOffsetFactor:-1,polygonOffsetUnits:-1}))
  }
  for(let s of [-1,1]){
   const label=new T.Mesh(new T.PlaneGeometry(w,h),notices.get(index));
   label.rotation.y=s*pi/2;label.position.set(xx+s*.033,y,t);scene.add(label)
  }
  forbid(xx,t,.047,w+.036,false,1.984,.792);
  for(const s of [-1,1])forbidRound(xx,t+s*w/2,.022,s<0?2.38:2);
  shelterBeamSpace([xx,2.24,t-w/2],[xx,1.964,t-.061],.04)
 }
 return notice
}
