/* 筑梦楼沿用其独立的双面走廊、楼梯和卫生间定义，按已有清单投影到平面图。
   同一楼层的目的地总是使用该层的碰撞表复核。 */
function indoorPlan(data){
 if(data.zones)return data;
 const [w,d]=data.size,[n,s]=data.hall;
 const kinds={classroom:['room','教室'],computerExam:['exam','机考'],men:['wash','男厕'],
  women:['wash','女厕'],unknown:['unknown','待核'],lobby:['lobby','南门厅'],stairs:['stairs','楼梯']};
 const zones=data.rooms.map(([i,a,c,row,type])=>{
  const [kind,label]=kinds[type];
  const name=kind==='stairs'?((a+c)/2<w/2?'西梯':'东梯'):label;
  return {kind,label:name,rect:row==='N'?[a,0,c,n]:[a,s,c,d],row,floors:[i]}
 });
 zones.push({kind:'hall',label:'东西走廊',rect:[.5,n,w-.5,s],floors:[0,1,2,3]});
 const mid=(n+s)/2;
 return {id:'zhumeng',size:data.size,zones,doors:[[0,mid,-Math.PI/2,.85],[w,mid,Math.PI/2,.85],[w/2,d,0,1.44]]}
}

function indoorZoneAt(plan,i,u,v){
 return plan.zones.find(({floors,rect:[a,b,c,d]})=>
   floors.includes(i)&&u>=a&&u<c&&v>=b&&v<d)
}
