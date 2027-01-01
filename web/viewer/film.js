// 影像对照机位、焦距与切换。
// 对照原片的机位草图，方位与焦距由人工对画面估计。
// 上空视角用地面目标、方位、下俯角、视距、垂直视场角描述，可继续平移缩放。
const filmViews={
 poolcourt:{name:'九龙池双廊',label:'全景',aspect:4/3,shot:[-43.588,3.381,115.479,177.673,25.888,22.229,55.64]},
 pondswan:{name:'石雕与睡莲',label:'近景',aspect:4/3,shot:[-39.982,.774,112.719,-159.342,35.119,12.226,35.25]},
 gate:{name:'校名墙',t:'00:27',point:'westgate',pose:[-56.21,16.6,-45,3.46,9.91]},
 garden:{name:'地理园俯瞰',t:'00:30',shot:[-18.61,0,31.8,113,88.1,52.6,38]},
 link:{name:'廊下回望',t:'00:39',point:'underlink'},
 parking:{name:'棚外小路',t:'02:02',point:'eastbay'},
 gym:{name:'体育馆',t:'03:37',shot:[149,18,147,139,20,90,35]},
 yards:{name:'楼群与双廊',t:'03:44',shot:[-8.6,6,85,-34,32.9,119,42]},
 gardens:{name:'南庭与操场',t:'03:58',shot:[-25,1,149,81,45.5,123,42]},
 courts:{name:'教学区正俯视',t:'04:15',shot:[-16.4,0,79,0,89.9,232,32]},
 aerial:{name:'田径场航拍',t:'05:09',shot:[-10.56,0,175.22,56.8,31.36,128.12,42.4]}
};
function showFilm(key){
 Zhu.reset();
 const view=filmViews[key];if(!view)return;
 treeCover(key==='parking');
 if(!view.shot){
  jump(view.point,true,view.pose);
  if(!$('#radar').classList.contains('mini'))$('#minimap').click();
  return
 }
 stopInput();closeMenus();animated=null;mode='orbit';atHome=false;selected=-1;study=view;
 const [x,y,z,yaw,pitch,d]=view.shot;
 focus.set(x,y,z);distance=d;camYaw=yaw*rad;camPitch=-pitch*rad;
 ui()
}
function releaseLens(){
 if(!lens||leavingShot)return;
 leavingShot=true;
 if(matchMedia('(prefers-reduced-motion:reduce)').matches)lens=0;
 ui()
}
