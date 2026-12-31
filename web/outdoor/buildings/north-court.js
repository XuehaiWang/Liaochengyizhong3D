// 北院
{
 const {office,yifu,blue,northEnd}=sitePlan;
 const officeX=.3,officeWidth=10.6,yifuZ=-.4,yifuWidth=11;
 // 门厅位置和楼名沿用原模型，立面留出雨篷压边。
 academicBlock('office',{entry:{side:'s',center:officeX,width:officeWidth+.65}});
 approx(()=>officePortico(officeX,office[3],officeWidth));
 academicBlock('yifu',{entry:{side:'w',center:yifuZ,width:yifuWidth+.65}});
 approx(()=>yifuPortico(yifu[0],yifuZ,yifuWidth));
 approx(()=>{
  // 卫星图中蓝顶与逸夫楼、北侧附楼相邻，暂按共墙处理，窗台避开相邻挑檐。
  academicBlock('blue',{southWindowEnd:yifu[0]-.34,northWindowEnd:northEnd[0]-.34});
  academicBlock('north',{southWindowEnd:northEnd[0]-.34});
  academicBlock('northEnd');academicBlock('westLow')
 });
 // 保留原来的六棵树和生成次序，为 X=41 的南北车道留出 7 米路面。
 for(const x of [25,30.1,35.2,46.8,50.7,54.6]){
  bed(x,-20.65,3.2,1.6);tree(x,-20.65,4.4,1.54)
 }
 bed(-19.5,-13,8.2,6);bed(-6.1,-13,6,6);bed(5.4,-13,5.28,6);
 pad(officeX,-15.7,4.09,18,0xe3ddce,.061);
 bed(15,-13,10,6);bed(36,8.6,31,3,true);
 for(const x of [-22,-17,5,17])tree(x,-14,8,2.48,1);

 metalGable('blue',1.35,0x6595ac);
}
