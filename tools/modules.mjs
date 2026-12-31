// 本机、模型导出、测试和打包共用 web/index.html 的执行顺序。
import {readFileSync, readdirSync} from 'node:fs';
import {fileURLToPath} from 'node:url';
import {resolve} from 'node:path';
import {Script} from 'node:vm';

const root = new URL('../web/', import.meta.url);
const source = file => readFileSync(new URL(file, root), 'utf8');
export const html = source('index.html');
export const tags = /<script src="([\w./-]+\.js)"><\/script>/g;
export const scripts = [...html.matchAll(tags)].map(m => m[1]);
const imports = /@import "([\w./-]+\.css)";/g;
const base = source('style.css');
export const styles = [...base.matchAll(imports)].map(m => m[1]);

// 一个入口和它的同名目录为一组。组内入口可在前（定义常量）或在后（装配）。
export function members(entry) {
  const dir = entry.slice(0, -3) + '/';
  return scripts.filter(file => file === entry || file.startsWith(dir));
}

export function combine(names) {
  return names.map(file => '// web/' + file + '\n' + source(file)).join('\n;\n');
}

export function stylesheet() {
  return base.replace(imports, (_, file) => '/* web/' + file + ' */\n' + source(file));
}

export function readScript(name) {
  if (name === 'style.css') return stylesheet();
  if (!name.endsWith('.js')) return source(name);
  const group = members(name);
  return group.length > 1 ? combine(group) : source(name);
}

export function readBytes(name) {
  if (/\.(js|css)$/.test(name)) return Buffer.from(readScript(name));
  return readFileSync(new URL(name, root));
}

// 后台解压由 Worker 按需引入，第三方解码器不作为普通脚本执行。
export function validateModules() {
  const files = new Set([...scripts, ...styles, 'style.css']);
  if (files.size !== scripts.length + styles.length + 1) throw Error('重复引用脚本或样式');
  const disk = readdirSync(root, {recursive:true}).map(f => f.replaceAll('\\','/'))
    .filter(f => /\.(js|css)$/.test(f) && f !== 'indoor/brotli.js' && !f.startsWith('vendor/brotli/'));
  for (const name of disk) if (!files.has(name)) throw Error('未登记的模块 ' + name);
  for (const name of files) if (!disk.includes(name)) throw Error('找不到模块 ' + name);
  const functions = new Map();
  for (const name of scripts) {
    const code = source(name);
    new Script(code, {filename:name});
    // 经典脚本允许同名函数静默覆盖，编辑不同部件时尤其难发现。
    for (const [,key] of code.matchAll(/^(?:async )?function\*?\s+([\w$]+)\s*\(/gm)) {
      if (functions.has(key)) throw Error(key + ' 重名于 ' + functions.get(key) + ' 和 ' + name);
      functions.set(key,name);
    }
    const group = members(name);
    if (scripts.indexOf(group.at(-1)) - scripts.indexOf(group[0]) + 1 !== group.length)
      throw Error('入口与部件应连续排列 ' + name);
  }
  if (/@import\b/.test(stylesheet())) throw Error('请在 style.css 逐行登记样式，不使用嵌套导入');
}

// 按文件名、地点、构件名或函数名查找可编辑的源文件。
if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  validateModules();
  const query = process.argv.slice(2).join(' ').toLowerCase();
  const areas = {
    guardhouse:'西门保安亭门卫室', westgate:'西门', 'west-gate':'西门',
    south:'圆梦楼南庭九龙池', 'south-pool':'圆梦楼南庭九龙池',
    zhumeng:'筑梦楼', yuanmeng:'圆梦楼', zhuimeng:'追梦楼',
    wings:'追梦楼圆梦楼', tabby:'橘白猫', cat:'橘白猫',
    classroom:'教室', parking:'停车棚', sports:'运动区', viewer:'漫游控制', 'walk-view':'视角切换'
  };
  function show(file, body) {
    const area = file.split('/').map(part=>areas[part.split('.')[0]] || '').join(' ');
    if (query && !(file + '\n' + area + '\n' + body).toLowerCase().includes(query)) return;
    const title = body.split('\n',1)[0].replace(/^(?:\/[/*]|"""|#)\s*|\s*(?:\*\/|""")$/g,'');
    console.log(file + '  ' + title.trim().slice(0,60));
  }
  for (const file of [...scripts, 'indoor/brotli.js', ...styles]) {
    if (!file.startsWith('vendor/')) show('web/' + file, source(file));
  }
  function list(folder) {
    for (const entry of readdirSync(new URL(folder,import.meta.url), {withFileTypes:true})) {
      if (entry.isDirectory() && !['build','__pycache__'].includes(entry.name)) list(folder + entry.name + '/');
      if (entry.isFile() && entry.name.endsWith('.py')) {
        const name = folder + entry.name;
        show(name.slice(3),readFileSync(new URL(name,import.meta.url),'utf8'));
      }
    }
  }
  list('../modeling/');
}
