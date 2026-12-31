// 盒、柱、球与梁的实例登记。
function batch(type,x,y,z,w,h,d,c,ang=0,cast=true,rot,kind=''){
 if(showProxy&&kind!=='soft')kind=showProxy;
 const key=[type,cast?1:0,provisional?1:0,kind].join('/');
 if(!batches.has(key)) batches.set(key,{type,cast,provisional,kind,trans:[],col:[],surfaces:[]});
 const b=batches.get(key);
 dummy.position.set(x,y,z);dummy.scale.set(w,h,d);
 if(rot)dummy.quaternion.copy(rot);else dummy.rotation.set(0,ang,0);
 dummy.updateMatrix();
 const instance=dummy.matrix.clone();
 b.trans.push(instance);b.col.push(colorFor(c));b.surfaces.push(surfaceOf(c,type,w,h,d));
 return instance
}
const box=(x,y,z,w,h,d,c=white,ang=0,cast=true)=>batch('box',x,y,z,w,h,d,c,ang,cast);
const cyl=(x,y,z,r,h,c=white,radZ=r,ang=0)=>batch('cyl',x,y,z,r,h,radZ,c,ang);
const disc=(x,y,z,r,h,c,rz=r,ang=0)=>batch('round',x,y,z,r,h,rz,c,ang,false);
const ball=(x,y,z,r,c,h=r,d=r)=>batch('orb',x,y,z,r,h,d,c);
function beam(a,b,r,c=white,taper=false){
 const q=v(...b).sub(v(...a)),len=q.length();
 batch(taper?'branch':r<.085?'rod':'cyl',(a[0]+b[0])/2,(a[1]+b[1])/2,(a[2]+b[2])/2,r,len,r,c,0,true,new T.Quaternion().setFromUnitVectors(up,q.normalize()));
}
