// 从公开 Issue 或本地文字建立记录。只修改工作区，不上传附件、不提交或关闭 Issue。
import {existsSync, lstatSync, mkdirSync, readFileSync, readdirSync, renameSync, writeFileSync} from 'node:fs';
import {join, resolve} from 'node:path';
import {fileURLToPath} from 'node:url';

const states = ['未修复', '已修复'];
const questions = ['位置与观察方向', '模型现状', '应有细节', '对应年份', '图片、视频或其他依据', '修复与复查'];
const repo = 'XuehaiWang/Liaochengyizhong3D';
const start = '<!-- polish:start -->', end = '<!-- polish:end -->';
const read = file => readFileSync(file, 'utf8');
const visible = name => !['.DS_Store', 'Thumbs.db'].includes(name) && !name.startsWith('._');
const requireOk = (ok, reason) => { if (!ok) throw Error(reason); };

function validateName(name) {
  requireOk(typeof name === 'string' && /^[\p{L}\p{N}（）()·、_-]{1,70}$/u.test(name),
    '问题名用地点加细节，限 1–70 个字。请去掉空格、路径符号和特殊标点。');
}

function section(text, title, level = '##') {
  const lines = text.replaceAll('\r', '').split('\n');
  const first = lines.indexOf(level + ' ' + title);
  if (first < 0) return '';
  const next = lines.findIndex((line, i) => i > first && line.startsWith(level + ' '));
  return lines.slice(first + 1, next < 0 ? undefined : next).join('\n').trim();
}

async function fromIssue(number, customName, request) {
  requireOk(/^[1-9]\d*$/.test(number), '请输入数字 Issue 编号。');
  const response = await request('https://api.github.com/repos/' + repo + '/issues/' + number);
  requireOk(response.ok, '读取公开 Issue 失败，HTTP ' + response.status + '。也可用 new 手工登记。');
  const item = await response.json();
  requireOk(!item.pull_request && String(item.number) === number, '请提供本仓库的勘误 Issue 编号。');
  const name = customName || item.title.replace(/^\[勘误\]\s*/, '').replace(/\s+/g, '-');
  const answers = questions.slice(0, 5).map(title => {
    const body = section(item.body || '', title, '###');
    if (!body || body === '_No response_') return '';
    // 原文作为缩进文本展示，外部图片、HTML 和链接均不自动嵌入。
    return body.split('\n').map(line => '    ' + line).join('\n');
  });
  requireOk(answers.slice(0, 3).every(Boolean), '缺少位置、现状或应有细节。请先补充 Issue，或用 new 手工整理。');
  const source = '[Issue #' + number + '](https://github.com/' + repo + '/issues/' + number + ')';
  return {name, source, answers};
}

function inspect(root, strict) {
  const names = new Set(), issues = new Set();
  return states.map(state => {
    const rows = [];
    const base = join(root, 'polish', state);
    requireOk(lstatSync(base).isDirectory(), state + ' 应为目录');
    for (const name of readdirSync(base).filter(visible).sort()) {
      if (name === '.gitkeep') continue;
      validateName(name);
      requireOk(!names.has(name), '重复登记：' + name);
      names.add(name);
      const dir = join(base, name), doc = join(dir, 'README.md'), media = join(dir, '媒体');
      requireOk(lstatSync(dir).isDirectory() && lstatSync(doc).isFile() && lstatSync(media).isDirectory(), '检查条目结构：' + name);
      requireOk(readdirSync(dir).filter(visible).every(f => f === 'README.md' || f === '媒体'), name + ' 的图片和视频请放入 媒体/。');
      const files = readdirSync(media, {withFileTypes: true}).filter(f => visible(f.name));
      requireOk(files.every(f => f.isFile() && (f.name === '.gitkeep' ||
        /\.(jpe?g|png|webp|avif|gif|heic|mp4|mov|webm)$/i.test(f.name))), name + ' 的媒体目录只能存放图片或视频。');
      const text = read(doc);
      const issue = text.match(/^来源　(\[Issue #(\d+)\]\(https:\/\/github\.com\/XuehaiWang\/Liaochengyizhong3D\/issues\/\2\))$/m);
      if (issue) {
        requireOk(!issues.has(issue[2]), '同一 Issue 重复登记：#' + issue[2]);
        issues.add(issue[2]);
      }
      if (strict) {
        const needed = questions.slice(0, 3);
        if (state === '已修复') needed.push('修复与复查');
        for (const title of needed) requireOk(section(text, title), name + ' 缺少「' + title + '」');
      }
      const path = state + '/' + name.replaceAll('(', '%28').replaceAll(')', '%29') + '/';
      const count = files.filter(f => f.name !== '.gitkeep').length;
      const source = issue?.[1] || (text.includes('来源　邮件') ? '邮件' : '项目记录');
      rows.push('| [' + name + '](' + path + ') | ' + source + ' | ' + (count ? '[' + count + ' 个文件](' + path + '媒体/)' : '仅文字') + ' |');
    }
    return '## ' + state + '\n\n' + (rows.length ? '| 地点与细节 | 来源 | 图片与视频 |\n| --- | --- | --- |\n' + rows.join('\n') : '暂无记录。');
  }).join('\n\n');
}

export async function polish(root, args, request = fetch) {
  const [command, value, extra] = args;
  const folder = join(root, 'polish'), index = join(folder, 'README.md');
  // Windows 检出时可能使用 CRLF，生成的清单以 LF 分行。
  const original = read(index).replaceAll('\r\n', '\n');
  const a = original.indexOf(start), b = original.indexOf(end);
  requireOk(a >= 0 && b > a, '清单缺少起止标记。');
  const current = inspect(root, command === 'check');
  if (command === 'new' || command === 'issue') {
    const {name, source, answers} = command === 'issue' ? await fromIssue(value, extra, request)
      : {name: value, source: extra || '项目记录', answers: []};
    validateName(name);
    if (command === 'new') requireOk(['项目记录', '邮件'].includes(source), '来源可以是 邮件 或 项目记录。');
    requireOk(!states.some(s => existsSync(join(folder, s, name))), '已登记：' + name);
    if (command === 'issue') requireOk(!current.includes('[Issue #' + value + ']'), '该 Issue 已登记。');
    const dir = join(folder, states[0], name);
    mkdirSync(dir); mkdirSync(join(dir, '媒体'));
    writeFileSync(join(dir, '媒体', '.gitkeep'), '');
    const body = questions.map((q, i) => '## ' + q + (answers[i] ? '\n\n' + answers[i] : '')).join('\n\n');
    writeFileSync(join(dir, 'README.md'), '# ' + name + '\n\n来源　' + source + '\n\n' + body.trimEnd() + '\n');
  } else if (command === 'done' || command === 'reopen') {
    validateName(value);
    const [from, to] = command === 'done' ? states : [...states].reverse();
    const src = join(folder, from, value), dest = join(folder, to, value);
    requireOk(existsSync(src) && !existsSync(dest), '检查原目录与目标目录，无法移动：' + value);
    if (command === 'done') {
      const text = read(join(src, 'README.md'));
      for (const title of [...questions.slice(0, 3), '修复与复查']) requireOk(section(text, title), '请先填写「' + title + '」');
      requireOk(!/^待核|^待修复|^尚未修复/.test(section(text, '修复与复查')), '请先记录实际修复与复查结果。');
    }
    const catalog = join(root, 'docs/assets/catalog.json'), before = read(catalog);
    const after = before.replaceAll('"polish/' + from + '/' + value + '/', '"polish/' + to + '/' + value + '/');
    JSON.parse(after);
    renameSync(src, dest);
    if (after !== before) writeFileSync(catalog, after);
  } else requireOk(command === 'sync' || command === 'check', '用法见 polish/README.md。支持 new、issue、done、reopen、sync、check。');
  const table = command === 'check' ? current : inspect(root, false);
  const updated = original.slice(0, a + start.length) + '\n\n' + table + '\n\n' + original.slice(b);
  if (command === 'check') requireOk(original === updated, '修复清单已过期，请运行 node tools/polish.mjs sync');
  else if (updated !== original) writeFileSync(index, updated);
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  polish(fileURLToPath(new URL('../', import.meta.url)), process.argv.slice(2))
    .then(() => console.log('修复清单已核对。'))
    .catch(error => { console.error(error.message); process.exitCode = 1; });
}
