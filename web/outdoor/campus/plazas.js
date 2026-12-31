// 广场铺装。
function tilePlaza(x,z,w,d,s=3){
 pad(x,z,w,d,stone,.018);
 for(let i=s;i<w;i+=s)pad(x-w/2+i,z,.038,d,trim,.027);
 for(let i=s;i<d;i+=s)pad(x,z-d/2+i,w,.038,trim,.027);
}
tilePlaza(38,-11,36,31);tilePlaza(151,147,60,76);tilePlaza(-39,118,39,36);
tilePlaza(-19,24,32,41,2.4);
