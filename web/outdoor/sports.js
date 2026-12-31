// 田径场和球场装配。
(function sportsGround(){
 const marks=sportsMarkings();
 const outer=buildRunningTrack(marks);
 buildFootballPitch(marks);
 buildTrackFinish(marks,outer);
 trackSurface(faces(marks.paint,marks.line),'paint',0xf4f1df);
 marks.paint.length=0;
 buildGrandstand();
 buildTrackLights();
 buildBasketballCourts(marks);
 buildSmallCourts(marks);
 buildTrackFence(outer);
 trackSurface(faces(marks.paint,marks.line),'paint',0xf9f2de)
})();
