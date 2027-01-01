// 西门内地下车库坡道与东侧停车棚分开装配。
approx(()=>{
 buildWestDrive(westGarage);
 buildWestCanopy(westGarage)
});
(function eastShelter(){
 const oldSeed=seed;
 const shelter=eastShelterLayout();
 paveEastShelter(shelter);
 const notice=eastShelterNotices(shelter);
 approx(()=>{
  buildEastShelterRoof(shelter);
  buildEastShelterSupports(shelter,notice);
  const facade=buildRedFacade(shelter);
  plantFacadeVerge(shelter,facade);
  eastShelterUtilities(shelter,facade);
  buildEastJunction(facade);
  eastWalk();
  plantEastPlaneTrees(shelter)
 });
 eastLinkGlazing();
 seed=oldSeed;
})();
