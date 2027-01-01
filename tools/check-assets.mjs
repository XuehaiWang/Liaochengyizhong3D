// Read-only preflight. Nothing is fetched, copied, staged or published.
import { createHash } from 'node:crypto';
import { execFileSync } from 'node:child_process';
import { existsSync, readFileSync, readdirSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = fileURLToPath(new URL('../', import.meta.url));
const read = file => readFileSync(join(root, file), 'utf8');
const strict = process.argv.includes('--release');
const errors = [], pending = [], ids = new Set(), assetPaths = [];
const catalog = JSON.parse(read('docs/assets/catalog.json'));
const page = read('web/index.html');
const notices = read('THIRD_PARTY_NOTICES.md');
const requireThat = (ok, message) => { if (!ok) errors.push(message); };
const text = s => typeof s === 'string' && !!s.trim();
const safe = s => text(s) && !/[\\:]/.test(s) && !s.split('/').some(p => ['', '..', '.'].includes(p));
const kinds = ['authored', 'generated', 'dependency', 'derived', 'reference'];
const statuses = ['pending', 'review', 'local-only', 'documented'];
requireThat(catalog.version === 1, '清单版本不匹配');

for (const e of catalog.entries) {
  const { id, kind, status, paths = [], sources = [] } = e;
  requireThat(text(id) && !ids.has(id), '来源 ID 缺失或重复 ' + id);
  ids.add(id);
  requireThat(kinds.includes(kind) && statuses.includes(status) && text(e.title) && text(e.usage), id + ' 条目不完整');
  requireThat(kind === 'reference' ? paths.length === 0 : paths.length > 0 && status !== 'local-only', id + ' 分发范围不一致');
  if (['reference', 'derived', 'dependency'].includes(kind)) {
    requireThat(sources.length && sources.every(u => {
      try { return new URL(u).protocol === 'https:'; } catch { return false; }
    }), id + ' 缺少有效来源地址');
  }
  if (kind === 'generated') requireThat(text(e.build), id + ' 缺少生成命令');
  if (status === 'pending' || status === 'review') {
    requireThat(text(e.review), id + ' 未注明复核事项');
    pending.push(id + '　' + e.review);
  }
  if (status === 'documented') {
    requireThat(text(e.license) && text(e.attribution), id + ' 缺少许可或署名');
  }
  requireThat(new Set(paths).size === paths.length, id + ' 条目有重复路径');
  for (const p of paths) {
    if (!safe(p)) { errors.push(id + ' 路径不合法'); continue; }
    assetPaths.push(p);
    if (kind === 'dependency') {
      if (!existsSync(join(root,p))) { errors.push('缺少依赖 ' + p); continue; }
      const bytes = readFileSync(join(root, p));
      requireThat(createHash('sha256').update(bytes).digest('hex') === e.sha256?.[p], p + ' 与清单校验值不符');
    }
  }
}
for (const id of ['three-r160', 'osm-outline', 'esri-imagery', 'campus-code', 'teaching-models']) {
  requireThat(ids.has(id), '缺少来源 ' + id);
}
for (const s of ['© OpenStreetMap contributors', 'ODbL', 'Esri, Vantor, Earthstar Geographics, and the GIS User Community']) {
  requireThat(page.includes(s) && notices.includes(s), '检查网页与第三方说明中的署名 ' + s);
}
requireThat(notices.includes('web/vendor/THREE-LICENSE.txt'), '第三方说明缺少 Three.js 许可路径');
requireThat(read('build.mjs').includes('THREE-LICENSE.txt'), '检查单文件打包时的 Three.js 许可');
const offline = '聊城一中老校区漫游.html';
if (existsSync(join(root, offline))) {
  requireThat(read(offline).includes(read('web/vendor/THREE-LICENSE.txt').trim()), '离线版缺少 Three.js 许可全文，请重新构建');
}

// Git reports both tracked and untracked files that an ordinary add would pick up.
// Explicitly inspect web/ as well, because a static server can expose ignored files.
const git = existsSync(join(root, '.git'));
const selected = git ? new Set(execFileSync('git', ['ls-files', '-z', '--cached', '--others', '--exclude-standard'],
  { cwd: root, encoding: 'utf8' }).split('\0').filter(Boolean)) : new Set();
if (!git) console.warn('当前目录没有 Git 元数据，仅检查工作目录内的网页与清单。');
const privateFiles = [offline, '白模说明与影像索引.md', '室外复原执行清单.md'];
function list(dir) {
  return readdirSync(join(root, dir), {withFileTypes: true}).flatMap(entry => {
    const path = dir + '/' + entry.name;
    if (entry.isSymbolicLink()) { errors.push('检查网页目录中的符号链接 ' + path); return []; }
    return entry.isDirectory() ? list(path) : [path];
  });
}
const served = list('web');
function matches(f, pattern) {
  const path = f.split('/'), parts = pattern.split('/');
  return path.length === parts.length && parts.every((p, i) =>
    p.startsWith('*') ? path[i].endsWith(p.slice(1)) : p === path[i]);
}
for (const f of new Set([...selected, ...served])) {
  if (f.startsWith('images/') || privateFiles.includes(f.split('/').at(-1)) || /^(?:web\/)?(?:output|private|modeling\/build)\//.test(f)
      || /\.blend(?:\d+|@|~|\.tmp)$/i.test(f) || /(^|\/)\.env(?:\.(?!example$).*)?$/.test(f)) {
    errors.push('本地文件进入网页或 Git 范围 ' + f);
  }
  if (/\.(?:jpe?g|png|heic|avif|webp|tiff?|mp4|mov|webm|gif|pdf|glb|gltf|bin|npz|blend|fbx|obj|ktx2|mp3|wav|woff2?)$/i.test(f)
      || f.startsWith('web/vendor/') || f.startsWith('web/assets/')) {
    requireThat(assetPaths.some(p => matches(f, p)), '清单未登记 ' + f);
    if (git && served.includes(f)) requireThat(selected.has(f), '运行素材被 Git 忽略 ' + f);
  }
}
if (strict) {
  for (const e of catalog.entries) for (const p of e.paths ?? []) {
    requireThat([...selected, ...served].some(f => matches(f, p) && existsSync(join(root, f)))
      || (!git && existsSync(join(root,p))), '缺少发行文件 ' + p);
  }
  if (!git) errors.push('请在仓库根目录的 Git 工作副本中检查发布范围');
}
for (const item of pending) console.warn('待核　' + item);
for (const error of errors) console.error('错误　' + error);
console.log('素材清单共 ' + ids.size + ' 项，' + errors.length + ' 个错误，' + pending.length + ' 项待核。');
if (errors.length || (strict && pending.length)) process.exitCode = 1;
