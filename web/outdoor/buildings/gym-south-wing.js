// 东翼场馆南侧配楼。
function gymSouthWing(){
 const [x,z,w,d]=dimension('gymLow');
 const [l,r,n,s]=sitePlan.gymLow;
 academicBlock('gymLow',{gutter:true});
 metalGable('gymLow',.82,0x39688b,.29);
 // 旧位置东南角的窗台和雨水管会碰到斜向校墙。保留墙线，沿两侧补齐铺地。
 // 窗台、线脚分别按立面登记，不把楼角延伸到整条夹道里。
 const north=sitePlan.gym[3],lane=n-north;
 pad(x,(north+n)/2,w+3.6,lane,stone,.039);
 pad(x,s-.645,w+3.6,4.31,stone,.039);
 for(const side of [-1,1]){
  const border=side<0?n:s;
  pad(x,border+side*.285,w+.74,.57,trim,.053);
  pad(x,border+side*.612,w+.75,.095,0x707b7a,.049);
 }
 pad(l-.62,z,1.3,d+.18,stone,.032);
 pad(r+.62,z,1.3,d+.18,stone,.032)
}
