// 停车棚沿楼绿地。
function plantFacadeVerge({curb,light},{stop,outX}){
 // 红墙脚的绿带、路缘和几棵修剪过的落叶树。
 const grassX=(stop+outX)/2,grassW=stop-outX;
 pad(grassX,54.85,grassW,3.97,stone,.095);
 box(grassX,.114,curb+.079,grassW,.152,.158,0x999991);
 const stones=Math.round(grassW/1.1),lengthPerStone=grassW/stones;
 for(let k=0;k<stones;k++){
  box(outX+(k+.5)*lengthPerStone,.154,curb+.079,lengthPerStone-.012,.14,.166,light,0,false)
 }
 // 土面低于路缘。绿带前排退至石边内，避免枝叶穿进铺装。
 const turfStart=curb+.16,turfEnd=55.46;
 box(grassX,.132,(turfStart+turfEnd)/2,grassW,.102,turfEnd-turfStart,0x596b39);
 forbid(grassX,curb+.079,grassW,.166,false,.224);
 forbid(grassX,(turfStart+turfEnd)/2,grassW,turfEnd-turfStart,false,.183);
 for(let k=0;k<170;k++){
  const band=k%3,last=band===2?55:56;
  const X=outX+1.1+(grassW-2.2)*(Math.floor(k/3)+rnd(-.12,.12))/last;
  const t=turfStart+.735+band*.5+rnd(-.04,.04);
  batch('leaf'+k%4,X,.277,t,rnd(.47,.6),rnd(.105,.179),.39,
     band===0?0x667739:k%2?0x46602c:0x536c30,rnd(-.22,.22))
 }
 for(let i=0;i<9;i++){
  let X=103.1+4.65*i,t=54.58+rnd(-.32,.32),h=rnd(.83,1.13);
  const bark=0x655d52;
  beam([X,.17,t],[X,h,t],.071,bark,true);
  // 草带可以走到窗下，只在修剪树的主干处绕行。
  forbid(X,t,.142,.142,false,h);
  for(let j=0;j<7;j++){
   let a=j*tau/7,l=rnd(.15,.39),top=[X+Math.sin(a)*l,h+rnd(.25,.51),t+Math.cos(a)*l];
   beam([X,h-.124,t],top,.027,bark,true);
   for(let k=-1;k<=1;k++)beam(top,[top[0]+rnd(-.15,.15),top[1]+rnd(.16,.46),top[2]+k*.088],.011,bark,true)
  }
  ao(X,t,1.95,1.86,.246)
 }
}
