/* 北向及临街两面共用转角门厅。室外台阶由 cornerStepHeight 接管。
   只在四种开放分区内走动，天井仍走原有的室外碰撞。 */
class WingWalk extends BuildingWalk{
 constructor(data){
  super(data);
  // 固定玻璃外挑 .428，外平台按室外 .20 的半径衔接。两端石脚另有实体。
  this.entry={center:3.69,half:.75,reach:1.55,sideExit:.428+.20};
  this.zones=this.floors.map((_,i)=>data.zones.filter(r=>r.floors.includes(i)));
  this.open=new Set(['room','lobby','hall','link'])
 }
 zone(x,z,i){
  return this.zones[i].find(({rect:[a,b,c,d]})=>x>=a&&x<c&&z>=b&&z<d)
 }
 // 两栋转角门厅的外平台已与首层等高，改按进门深度过渡。门洞边沿允许
 // 侧向离开平台，渐变范围也随之收窄，避免斜着出门时亮度突然跳变。
 entranceMix(x,z,h){
  if(!h)return 0;
  const u=this.data.id==='zhuimeng'?x:this.data.size[0]-x;
  const depth=Math.min(u,z);
  if(depth>=0)return 1;
  const {center,half,reach,sideExit}=this.entry;
  const edge=half-Math.abs(Math.max(u,z)-center);
  const run=sideExit+(reach-sideExit)*entranceEase(edge/.25);
  return entranceEase(1+depth/run)
 }
 height(x,z,h,kit){
  const {size:[w,d],base,id}=this.data;
  const u=id==='zhuimeng'?x:w-x;
  const i=this.floor(h);
  if(z<0||z>=d||x<0||x>=w){
   if(i)return -1;
   const {center,half,reach,sideExit}=this.entry;
   if((Math.abs(u-center)<half&&z>=-reach&&z<0)||
      (Math.abs(z-center)<half&&u>=-reach&&u<=0))return base;
   if(h>0&&Math.min(u,z)>-sideExit)return -1;
   return null
  }
  const r=this.zone(x,z,i);
  if(!h)return r?.kind==='court'?null:-1;
  if(!this.open.has(r?.kind)||Math.abs(h-this.floors[i])>.28)return -1;
  return this.passable(x,z,i,kit)
 }
}
