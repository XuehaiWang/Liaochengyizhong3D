// 田径场和球场装配。
(function sportsGround(){
 const marks=sportsMarkings();
 const outer=buildRunningTrack(marks);
 buildFootballPitch(marks);
 buildTrackFinish(marks,outer);
 buildGrandstand();
 buildTrackLights();
 buildBasketballCourts(marks);
 buildSmallCourts(marks);
 buildTrackFence(outer);
 faces(marks.paint,marks.line).castShadow=false
})();
