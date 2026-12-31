// 街道行道树。
for(let i=0;i<street.length-1;i++){
 let [x,z]=street[i],[X,Z]=street[i+1];
 row(x-9,z,X-9,Z-4,Math.ceil((Z-z)/8),(a,b)=>{if(Math.abs(b)>7)tree(a,b,rnd(9,14),rnd(3.2,4.6))});
 row(x+7,z,X+7,Z-4,Math.ceil((Z-z)/9),(a,b)=>{if(Math.abs(b)>10)tree(a,b,rnd(7,10),rnd(2.5,3.5))});
}
