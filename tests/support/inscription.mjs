import assert from 'node:assert/strict';

// 两种模型共用同一套实物笔画取样。取样坐标对应西门九字近照的两段，原图不随项目分发。
// 从校外向东投射一条射线，同时检查金字和字腔。排版比例来自照片估计，非测量值。
export function checkInscription(T, mesh) {
  const ray = new T.Raycaster(new T.Vector3(), new T.Vector3(1, 0, 0));
  function sample(left) {
    return (label, ink, ...points) => {
      for (const [x,y] of points) {
        const dx = x + left - 1780;
        const perspective = 1 + .000309 * dx;
        const height = 1.5696 + .0046284 * (276 - .0335 * dx - y) / perspective;
        const south = 5.4582 + .0064752 * dx / perspective;
        ray.ray.origin.set(-49, height, south);
        const hit = ray.intersectObject(mesh, false).length > 0;
        assert.equal(hit, ink, label + ' (' + x + ', ' + y + ')');
      }
    };
  }
  const first = sample(1660), last = sample(2750);
  first('山的三竖', true, [225,288], [259,251], [288,266]);
  first('山比東矮，两竖间留白', false, [259,208], [240,276]);
  first('東的中竖穿日，下有撇捺', true, [415,182], [406,310], [381,316], [442,314]);
  first('東的上横和日部', true, [396,207], [379,253], [433,234]);
  first('省上方为少，下方为目', true, [575,185], [538,219], [533,307], [573,296], [606,293]);
  first('目部三个字腔', false, [591,254], [590,278], [591,308]);
  first('聊的耳旁与卯的长竖', true, [731,234], [731,260], [782,246], [821,291]);
  first('卯的右钩不能画成双耳旁', true, [836,182], [838,210], [848,240]);
  first('右钩里和下方都留白', false, [828,214], [842,271], [846,305]);
  first('城的提土旁', true, [943,196], [919,253], [919,273]);
  first('土旁与长撇分开', false, [955,253], [939,281]);
  first('成的长撇、内钩、斜钩和右点', true, [958,275], [994,267], [1019,265], [1060,183]);
  last('第的竹头和下方折钩', true, [93,162], [158,135], [172,155], [155,281], [125,336]);
  last('第的弓内留白', false, [138,212], [144,240], [157,266]);
  last('一的起笔和收笔', true, [295,251], [493,210]);
  last('中的口框、长竖和悬针', true, [620,191], [685,136], [680,250], [685,327], [751,149]);
  last('中部两个字腔', false, [657,182], [706,167]);
  last('學的左右臼部和交叉笔画', true, [993,140], [1087,114], [1050,134], [1043,161]);
  last('學的覆顶和子部', true, [872,268], [1116,197], [1046,254], [1063,306], [1032,345]);
  last('學的下部留白', false, [1037,327], [1096,267]);
}
