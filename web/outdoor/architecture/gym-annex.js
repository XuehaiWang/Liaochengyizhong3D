// 03:37 台阶旁能看到红色二层体块和外梯，背立面与占地待核。
function gymAnnex(){
 const [x,z,w,d]=dimension("annex"),edge=x-w/2,red=0xa64b40;
 const b=local(edge,z,westFace);
 box(x,3.86,z,w,7.72,d,red);forbid(x,z,w,d,true,7.96);
 forbid(x,z,w+.32,d+.32,false,7.88,7.7);
 box(x,7.79,z,w+.32,.18,d+.32,plaster);
 box(x,7.91,z,w,.1,d,roof);
 for(const s of [-1,1]){
  box(x+s*(w/2-.084),8,z,.17,.34,d,white);
  box(x,8,z+s*(d/2-.084),w-.34,.34,.17,white);
  forbid(x+s*(w/2-.084),z,.17,d,false,8.17,7.83);
  forbid(x,z+s*(d/2-.084),w-.34,.17,false,8.17,7.83)
 }
 for(let i=0;i<7;i++){
  if(i===4||i===5)continue;
  const u=-9.58+i*3.11,width=i===6?2.63:1.67;
  for(const y of [2.16,5.81]){
   if(y<3&&i>0&&i<4)continue;
   b(u,y,.069,width,2.16,.16,plaster);
   b(u,y,.163,width-.17,1.97,.055,0x495c5e,false);
   b(u,y+.59,.192,width-.14,.059,.052,plaster,false);
   b(u,y-1.06,.116,width+.17,.115,.27,white);
   for(const s of [-1,1])beam([edge-.052,y+1.06,z+u+s*(width/2+.12)],
     [edge-.052,y+1.46,z+u],.062,white)
  }
 }
 // 分层门框、挑台与其上的短檐。背面及门扇数量待核。
 const deck=3.87,door=4.4,len=5.94,depth=3.09,rail=0x596769,grade=.018;
 const start=door-len/2,end=door+len/2;
 for(const base of [grade,deck]){
  b(door,base+1.33,.076,4.21,2.66,.18,0x46595b);
  forbid(edge-.13,z+door,.26,4.21,false,base+2.66,base);
  for(let j=0;j<4;j++){
   const u=door+(j-1.5)*1.025;
   b(u,base+1.17,.18,.952,2.22,.05,0x495c5e,false);
   b(u,base+2.47,.18,.952,.27,.05,glass,false);
   if(j===1||j===2)b(door+(j-1.5)*.26,base+1.14,.227,.04,.63,.06,plaster)
  }
  for(let j=0;j<=4;j++)b(door+(j-2)*1.025,base+1.33,.198,.071,2.66,.079,trim);
  b(door,base+2.303,.194,4.19,.067,.067,trim);
 }
 b(door,deck-.13,depth/2,len,.26,depth,trim);
 b(door,6.72,depth/2,len,.26,depth,trim);
 b(door,deck-.18,depth,len,.32,.083,red);
 // 外梯中段留平段，末级与挑台共享边界和标高。红色实墙托住梯段。
 const count=21,run=.356,rise=(deck-grade)/count,rest=1.08;
 const foot=start-(count-1)*run-rest,stairWidth=2.86,railDepth=stairWidth-.075;
 const railX=edge-railDepth;
 // 两段踏步共用中间休息平台，长踏面的中段不再继续抬高脚底。
 const mid=edge-stairWidth/2,low=z+foot-run/2,pause=low+11*run,resume=pause+rest-run;
 gymFlights.push(
  {x:mid,width:stairWidth,start:low,end:resume,low:grade,high:grade+11*rise,flat:rest-run},
  {x:mid,width:stairWidth,start:resume,end:z+start,low:grade+11*rise,high:deck,flat:run/2}
 );
 // 西侧挑台可从一层走过。上层转身时由栏杆和真实的门扇约束。
 forbid(edge-depth/2,z+door,depth,len,false,deck,deck-.26);
 forbid(edge-depth/2,z+door,depth,len,false,6.85,6.59);
 forbid(edge-depth,z+door,.083,len,false,deck-.02,deck-.34);
 forbid(railX,z+door,.082,len,false,deck+.961,deck);
 forbid(edge-railDepth/2,z+end,railDepth,.082,false,deck+.961,deck);
 let cursor=foot;
 for(let j=0;j<count;j++){
  const l=j===10?rest:run,u=cursor+l/2,h=(j+1)*rise;
  b(u,grade+h/2,stairWidth/2,l,h,stairWidth,slate);
  b(u,grade+(h-.13)/2,stairWidth+.016,l,h-.13,.06,red);
  b(cursor,grade+h-.027,stairWidth/2,.051,.054,stairWidth,trim,false);
  const length=j<=10?.92:.92-rise,post=grade+h+length;
  b(cursor,grade+h+length/2,railDepth,.059,length,.059,rail);
  for(const offset of [0,-.39]){
   const next=j===10?post:post+rise;
   beam([railX,post+offset,z+cursor],[railX,next+offset,z+cursor+l],.041,rail)
  }
  forbid(railX,z+u,.082,l,false,post+.041);
  cursor+=l
 }
 for(const h of [.53,.92]){
  b(door,deck+h,railDepth,len,.082,.082,rail);
  b(end,deck+h,railDepth/2,.082,.082,railDepth,rail)
 }
 for(let j=0;j<=9;j++)b(start+j*len/9,deck+.46,railDepth,.058,.92,.063,rail);
 for(let j=1;j<=4;j++)b(end,deck+.46,railDepth*(1-j/4),.058,.92,.063,rail);
}
