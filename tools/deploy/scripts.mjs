// 发布时只合并同一阶段的普通脚本。首屏先取西门，Three.js 和解压 Worker 保持独立。
import {createHash} from 'node:crypto';
import {readFileSync, writeFileSync} from 'node:fs';
import {join, resolve} from 'node:path';
import {fileURLToPath} from 'node:url';
import {Script} from 'node:vm';
import {combine, html, scripts, styles, stylesheet, tags, validateModules} from '../modules.mjs';

export function releaseFiles() {
  validateModules();
  const vendor = scripts.indexOf('vendor/three.min.js');
  if (vendor < 1 || scripts[vendor-1] !== 'arrival.js' || scripts.at(-1) !== 'viewer.js')
    throw Error('检查西门预取、Three.js 和漫游启动顺序');
  const files = new Map();
  function add(name, body) {
    files.set(name, body);
    return name + '?v=' + createHash('sha256').update(body).digest('hex').slice(0,16);
  }
  function script(name, names) {
    let code = combine(names);
    // GLB 加载器随西门预取脚本启动，手臂网格归场景脚本。
    if (names.includes('indoor/model/glb.js')) {
      const manifest = new URL('../../web/assets/person/manifest.json', import.meta.url);
      const revision = JSON.parse(readFileSync(manifest, 'utf8')).sha256.slice(0,16);
      code = code.replace('const PERSON_REVISION=null;', 'const PERSON_REVISION=' + JSON.stringify(revision) + ';');
    }
    if (names.includes('walk-view/hands.js')) {
      const hands = readFileSync(new URL('../../web/walk-view/forearms.bin', import.meta.url));
      const revision = createHash('sha256').update(hands).digest('hex').slice(0,16);
      code = code.replace("'walk-view/forearms.bin'", "'walk-view/forearms.bin?v=" + revision + "'");
    }
    new Script(code, {filename:name});
    return '<script src="' + add(name,code) + '"></script>';
  }
  const boot = script('startup.js', scripts.slice(0,vendor));
  const scene = script('campus.js', scripts.slice(vendor+1));
  const css = add('style.css', stylesheet());
  const index = html.replace('href="style.css"', 'href="'+css+'"')
    .replace(tags, (tag, file) => {
      if (file === scripts[0]) return boot;
      if (file === scripts[vendor]) return tag;
      if (file === scripts[vendor+1]) return scene;
      return '';
    });
  // 保留正文中的注释，仅清理替换后留下的空分组。
  files.set('index.html', index.replace(/^<!-- [\w/-]+ -->\s*$/gm,'').replace(/\n{3,}/g,'\n\n'));
  return files;
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  for (const [name, body] of releaseFiles()) {
    writeFileSync(join(process.argv[2], name), body, {flag:'wx'});
  }
  // 只向 campus.py 返回已被打包的源文件。模型和授权文件沿用原复制流程。
  console.log(JSON.stringify(['index.html', 'style.css', ...styles,
    ...scripts.filter(name => name !== 'vendor/three.min.js')]));
}
