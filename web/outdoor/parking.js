// 东侧停车棚及周边道路装配。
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
