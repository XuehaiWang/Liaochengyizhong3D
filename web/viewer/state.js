// 镜头、地图和输入共用状态。
const coarse=matchMedia('(pointer:coarse)').matches,rad=pi/180;
// 小地图、点击反算和鸟瞰平移使用同一组底座范围。
const mapScale=Math.min(480/(siteBounds.max.x-siteBounds.min.x),384/(siteBounds.max.y-siteBounds.min.y));
const mapFrame={scale:mapScale,x:260-siteCenter.x*mapScale,y:212-siteCenter.y*mapScale};
let selectedSpot=[0,0];
// 车棚远景用较窄的视角对照视频截图。开始移动时平滑恢复步行视角。
const parkingShot=20;
let lens=0,leavingShot=false,study=null;
// 窗边座位没有室外地点编号。沿用定点取景的起步过渡和人称切换。
const deskLens=-2;
const groundLenses={[deskLens]:.535,0:.964,6:.644,11:.72,17:1.13,20:.243};
let mode='orbit',ow=0,oh=0,camYaw=1,camPitch=-.71,distance=530,focus=v(20,0,82),pos=v(),fov=34,
 changed=true,atHome=true,showPins=true,selected=-1,toastClock,animated=null,paused=false,elapsed=0;
const keys=new Set(),activePointers=new Map(),joy={x:0,z:0,lift:0};
