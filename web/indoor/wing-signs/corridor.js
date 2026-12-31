// 纸质班牌与电子屏挂在已确认的教室，保留开关净空。楼层号以红字印在可换纸片上。
// 当年的班号和课表没有证据，电子屏仅展示年级。饮水牌跟随 Blender 饮水柜安装点。
function corridorSigns(data){
 const signs=[...(data.signs||[])];
 const grade={yuanmeng:'高三',zhuimeng:'高二'}[data.id]||'高一';
 for(const [a,b,c,side,sx=1,,sz=1] of data.parts.desks.at){
  const floor=1+Math.round((b-data.base)/data.level);
  const mount={x:a+side*2.43*sx,z:c-side*.112*sz,angle:side>0?Math.PI:0,floor};
  if(!data.signs)signs.push({...mount,kind:'room',label:'教室',y:b+1.934});
  signs.push({...mount,kind:'screen',label:grade,y:b+1.552})
 }
 for(const [x,h,z] of data.parts.drinking?.at||[]){
  signs.push({kind:'water',label:'免费饮水处',x,y:h+1.389,z:z+.274})
 }
 return {...data,signs}
}
