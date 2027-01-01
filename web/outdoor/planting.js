/* 校方林荫道照片可见地理园一侧的粉色地被、修剪绿篱、浅色路缘和树下花池。 */
(function planting(){
 const R=motifSeed(46202),petals=[],blades=[];
 approx(()=>{for(const [s,a,b] of avenueBeds)avenueEdging(s,a,b)});
 const clear=groundcoverClearance();
 const fill=motifSeed(27142);
 const spread=groundcoverScatter(R,petals,blades,clear);
 plantAvenueBeds(spread,R,fill);
 plantGardenBeds(spread,R);
 plantGateBeds(spread);
 plantBankGrass(blades);
 addGroundcoverPatches(blades,petals,groundcoverInstances(R))
})();
