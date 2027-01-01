// 依照网页脚本顺序生成室外场景，用网页的 move() 逐步行走。
// 只代替浏览器绘图、控件和计时器。保持室内模型在加载中，验证室外能独立使用。
import { readFileSync } from 'node:fs';
import { createContext, runInContext } from 'node:vm';

export function outdoorScene(release = new Map()) {
  const read = url => {
    const path = url.split('?')[0];
    return release.get(path) ?? readFileSync(new URL('../../web/' + path, import.meta.url), 'utf8');
  };
  const noop = () => {};
  const gradient = () => ({ addColorStop: noop });
  const canvas = new Proxy({ createLinearGradient: gradient, createRadialGradient: gradient },
    { get: (target, key) => target[key] ?? noop });
  const element = () => ({
    style: {setProperty: noop}, classList: {toggle: noop, contains: () => false},
    getContext: () => canvas, click() { this.onclick?.(); }, append: noop, setAttribute: noop, insertAdjacentHTML: noop,
    addEventListener: noop, getAttribute: () => null, dataset: {}
  });
  const nodes = new Map();
  const context = createContext({
    document: {
      body: element(), createElement: element, querySelectorAll: () => [],
      querySelector(key) {
        if (!nodes.has(key)) nodes.set(key, element());
        return nodes.get(key);
      }
    },
    window: {addEventListener: noop}, location: {hash: ''}, performance,
    innerWidth: 1280, innerHeight: 720, devicePixelRatio: 1,
    requestAnimationFrame: noop, setTimeout: noop, clearTimeout: noop,
    matchMedia: () => ({matches:false}), fetch: () => new Promise(noop)
  });
  for (const [,file] of read('index.html').matchAll(/<script src="([^"]+)"><\/script>/g)) {
    runInContext(read(file), context, {filename: file});
    if (file === 'vendor/three.min.js') {
      context.THREE.WebGLRenderer = class {
        shadowMap = {};
        capabilities = {maxTextureSize: 4096, getMaxAnisotropy: () => 1};
        setClearColor() {} setPixelRatio() {} setSize() {} setRenderTarget() {} render() {}
      };
    }
  }
  return runInContext('({landingRunout, campusClearance, retireProxy, uncertainty, highlight, finish, surfaceGLSL, surfaceOf, dressMaterial, openView, location, placeBook, points, pos, move, setWalk, allowed, routeFrame, filmViews, northPlan, eastBay, eastLane, buildLane, smallCourts, hoops, walkJump, liftWalkCamera, walkView, changeMode, stadiumPlan, stadiumHeightAt, oval, inner, laneCount, laneWidth, pitchCenter, eastLink, gymWestSteps, sitePlan, xingzhiRoof, inspectionView, direction, street, mapRoads, safeSpot, geographyPaths, gardenMouths, avenueBeds, gardenJoin, avenueEdge, bankWalk, shore, west, westRoad, westGarage, canalBridge, yuanSteps, yuanPath, scene, seasons, geo, trunks, grounds, styleUniforms, siteCenter, siteRadius, mapFrame, horizon, avenueCenter, avenueSpan, avenueLink, eastCourt, westShelter, westArbor, westBounds, westOutline, inside, campus, wetAreas, clipWater, cropReflection, T})', context);
}
