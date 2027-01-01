// 仅更新文档插图时使用，需要 Chrome、Playwright 和 Sharp。
// 先用 node build.mjs 生成离线页。只更新教室照片时运行 node tools/readme-media.mjs classroom desk。
import {mkdir, writeFile} from 'node:fs/promises';
import {createRequire} from 'node:module';

const require = createRequire(import.meta.url);
const {chromium} = require('playwright');
const sharp = require('sharp');
const tour = new URL('../聊城一中老校区漫游.html', import.meta.url);
const output = new URL('../docs/assets/preview/', import.meta.url);
const photos = [
  ['campus', ''], ['garage', 'garage'], ['garden', 'globe'], ['bridge', 'entries'], ['buildings', 'yards'],
  ['courtyard', 'yuancourt'], ['chasecorridor', 'chasecorridor'], ['stairs', 'stairs'],
  ['classroom', 'classroom'], ['desk', 'desk'],
  ['pool', 'pool'], ['track', 'trackrail', 1], ['gate', 'gate', 1]
];
const requested = new Set(process.argv.slice(2));
for (const name of requested) {
  if (!photos.some(([id]) => id === name)) throw Error('没有这个静帧机位 ' + name);
}
const shots = [
  ['gate', '西门校名墙', 18], ['avenue', '栋梁大道', 18],
  ['chasecorridor', '追梦楼 · 南廊', 16], ['chaseclass', '追梦楼 · 二层教室', 18],
  ['aerial', '田径场', 18, 1], ['pool', '九龙池', 17, 1]
];

// 在离线页中用原有机位、光照和室内陈设渲染。每次从初始姿态取样，避免帧率影响路径。
function frame({key, light, caption, index, count, t}) {
  home();
  if (seasonLight !== light) chooseLighting(light);
  history.replaceState(null, '', '#' + key);
  openView();
  if (caption) {
    const u = t * .4 + .6 * t * t * (3 - 2 * t), s = u - .5;
    switch (key) {
      case 'gate':
        pos.x += 1.56 * s - .64; pos.z += 1.9 * s;
        camYaw += .025 - .032 * s; camPitch -= .014;
        break;
      case 'avenue':
        pos.z += 6.5 * u; pos.x += .48 * s; camPitch += .018 * s;
        break;
      case 'chasecorridor':
        pos.x += 2.46 * u; camYaw += .045 * s; camPitch += .018;
        break;
      case 'chaseclass':
        pos.x += .74 * u; camYaw += .192 * s; camPitch -= .036 - .044 * s;
        break;
      case 'aerial':
        camYaw += .154 * s; camPitch += .025 * s;
        distance = distance * 1.27 + 13 * s; focus.z -= 3;
        break;
      case 'pool':
        pos.z -= 2.02 * u; pos.y += .23 * s; camPitch += .024 * s;
        break;
    }
  }
  render();
  const out = document.createElement('canvas');
  out.width = canvas.width; out.height = canvas.height;
  const ctx = out.getContext('2d', {alpha: false});
  ctx.scale(out.width / 800, out.height / 450);
  const bg = ctx.createLinearGradient(0, 0, 0, 450);
  bg.addColorStop(0, '#bdd9e1'); bg.addColorStop(.53, '#ebefec'); bg.addColorStop(1, '#eaedea');
  ctx.fillStyle = bg; ctx.fillRect(0, 0, 800, 450);
  ctx.drawImage(canvas, 0, 0, 800, 450);
  if (caption) {
    const shade = ctx.createLinearGradient(0, 330, 0, 450);
    shade.addColorStop(0, '#06191b00'); shade.addColorStop(.72, '#06191b7a'); shade.addColorStop(1, '#06191bad');
    ctx.fillStyle = shade; ctx.fillRect(0, 330, 800, 120);
    ctx.fillStyle = '#ffda84'; ctx.fillRect(28, 396, 4, 23);
    ctx.font = '600 22px "PingFang SC","Microsoft YaHei",sans-serif';
    ctx.textBaseline = 'middle'; ctx.fillStyle = 'white';
    ctx.shadowColor = '#0007'; ctx.shadowBlur = 4; ctx.shadowOffsetY = 1;
    ctx.fillText(caption, 45, 408); ctx.shadowColor = 'transparent';
    for (let j = 0; j < count; j++) {
      ctx.fillStyle = j === index ? '#ffda84' : '#ffffffa6';
      ctx.fillRect(773 - count * 21 + j * 21, 407, 16, 3);
    }
  }
  return out.toDataURL('image/png').split(',')[1];
}

const browser = await chromium.launch({channel: 'chrome', headless: true, chromiumSandbox: true});
try {
  const page = await browser.newPage({viewport: {width: 800, height: 450}, deviceScaleFactor: 2, offline: true});
  const errors = [];
  page.on('pageerror', error => errors.push(error));
  await page.goto(tour.href);
  await page.waitForFunction(() => Zhu.ready, null, {timeout: 60000});
  await page.evaluate(() => document.fonts.ready.then(() => true));
  async function capture(options) {
    const png = await page.evaluate(frame, options);
    if (errors.length) throw errors[0];
    return sharp(Buffer.from(png, 'base64'));
  }
  const files = new Map();
  for (const [name, key, light = 0] of photos) {
    if (requested.size && !requested.has(name)) continue;
    const image = await capture({key, light});
    files.set(name + '.jpg', await image.jpeg({quality: 88, mozjpeg: true}).toBuffer());
  }
  if (!requested.size) {
    const width = 704, pageHeight = 396, delay = [], pixels = [];
    for (const [index, [key, caption, frames, light = 0]] of shots.entries()) {
      for (let i = 0; i < frames; i++) {
        const image = await capture({key, light, caption, index, count: shots.length, t: i / (frames - 1)});
        pixels.push(await image.resize(width, pageHeight).removeAlpha().raw().toBuffer());
        delay.push(i === frames - 1 ? 220 : 100);
      }
    }
    const raw = {width, pageHeight, height: pageHeight * pixels.length, channels: 3};
    files.set('campus.gif', await sharp(Buffer.concat(pixels), {raw}).gif({
      loop: 0, delay, colours: 128, dither: .08, effort: 6, interFrameMaxError: 17, interPaletteMaxError: 1
    }).toBuffer());
  }
  await mkdir(output, {recursive: true});
  for (const [name, bytes] of files) {
    await writeFile(new URL(name, output), bytes);
    console.log(name, bytes.length);
  }
} finally {
  await browser.close();
}
