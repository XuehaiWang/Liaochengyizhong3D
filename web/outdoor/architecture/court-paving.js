// 横廊两边的明沟与南棚接水口。以原铺装面为高度基准，不改变台阶和通行净宽。
function courtPaving({left,right,z,posts,shelter:p}){
 const mid=(left+right)*.5,span=right-left;
 const seam=(x,y,b,w,d,c)=>box(x,y,b,w,.005,d,c,0,false);
 const drain=(x,b,l,y,turned)=>{
  const part=(u,v,w,d,h,color)=>turned?seam(x+v,y+h,b+u,d,w,color):seam(x+u,y+h,b+v,w,d,color);
  part(0,0,l,.182,.001,0x4e514b);
  for(const s of [-1,1]){
   part(0,s*.108,l,.037,.004,0x928d80);
   part(0,s*.079,l,.015,.006,0x74766c)
  }
  // 石槽分板、中央槽缝、间歇可拆的铸铁箅子。细条不进入阴影和碰撞清单。
  const n=Math.ceil(l/.98),pitch=l/n;
  for(let i=0;i<n;i++){
   const u=-l/2+(i+.5)*pitch;
   if(i%6===2||i===n-2){
    for(let k=0;k<15;k++)part(u+((k+.5)/15-.5)*pitch,0,.033,.15,.005,0x797972);
    part(u,0,pitch-.005,.016,.006,0x696e68)
   }else for(const side of [-1,1])part(u,side*.045,pitch-.009,.058,.005,i%3===0?0x99958a:0xa8a59c)
  }
 };
 for(const s of [-1,1]){
  drain(mid,z+s*2.24,span-.08,.104,false);
  const x=p.x+s*(p.paving/2-.126);
  drain(x,(z+2.37+p.end)/2,p.end-z-2.37,.139,true);
  for(const a of posts){
   const line=z+s*1.88;
   box(a,.145,line,.49,.079,.49,0x918980);
   box(a,.202,line,.454,.036,.455,0x78776b);
   box(a,.485,line,.444,.029,.444,0xa69f93);
   box(a,3.768,line,.392,.084,.382,0xbab4a6);
   for(const v of [-1,1])box(a+v*.171,2.176,line,.014,3.14,.316,0xc7c4b5,0,false)
  }
 }
 // 梁间伸缩缝断开收口，避开石阶、园路和侧沟。
 for(let j=1;j<posts.length;j++){
  const a=(posts[j-1]+posts[j])*.5;
  seam(a,.104,z,.028,4.22,0x676456);
  seam(a-.022,.105,z,.009,4.22,0xc4c1b2);
  box(a,4.156,z,.028,.014,3.43,0x9a958a,0,false)
 }
 for(let j=1;j<5;j++)seam(p.x,.139,p.end-j*2.114,p.paving-.5,.025,0x6c685d);
 for(const s of [-1,1]){
  const a=s<0?p.columns[0]:p.columns[1];
  for(const b of p.rows)disc(a,.142,b,.273,.004,0x8b867a,.253);
  // 雨棚投水线以内石板的压边与伸缩条。
  seam(p.x+s*3.1,.14,91.67,.079,11.48,0xa69f93)
 }
}
