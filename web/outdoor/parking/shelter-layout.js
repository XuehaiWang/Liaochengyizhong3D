// 停车棚开间与布置。
function eastShelterLayout(){
 const {x,z,len,span,roadZ,roadWidth}=eastBay;
 const start=x-len/2,end=x+len/2,front=z+span/2,rear=z-span/2;
 const curb=roadZ+roadWidth/2;
 const steel=0x65757a,metal=0xb0b7b7,light=0xd5dcda,dark=0x48595e;
 const postZ=front-.65,backZ=rear+.48,bays=eastBay.bays,bay=len/bays;
 const slope=.045,high=3.18,height=t=>high-(front-t)*slope;
 const tiltRoof=new T.Quaternion().setFromAxisAngle(v(1,0,0),-Math.atan(slope));
 function inclined(X,t,w,h,d,offset,c){
  batch('box',X,height(t)-offset,t,w,h,Math.hypot(d,d*slope),c,0,true,tiltRoof)
 }
 return {x,z,len,span,roadZ,roadWidth,start,end,front,rear,curb,
  steel,metal,light,dark,postZ,backZ,bays,bay,high,height,inclined}
}
