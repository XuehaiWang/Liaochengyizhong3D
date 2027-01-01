import test from 'node:test';
import assert from 'node:assert/strict';
import {mkdtempSync, mkdirSync, readFileSync, writeFileSync, rmSync, existsSync} from 'node:fs';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
import {fileURLToPath} from 'node:url';
import {polish} from '../tools/polish.mjs';

const root = fileURLToPath(new URL('../', import.meta.url));
const read = file => readFileSync(file, 'utf8');
const issue = {
  number: 27, title: '[勘误] 东侧花坛',
  body: '### 位置与观察方向\r\n\r\n东侧，向北\r\n\r\n### 模型现状\r\n\r\n缺一排花\r\n\r\n### 应有细节\r\n\r\n门外有两排花\r\n\r\n### 对应年份\r\n\r\n_No response_\r\n\r\n### 图片、视频或其他依据\r\n\r\n![图](https://example.org/photo.png)'
};
function fixture(t) {
  const dir = mkdtempSync(join(tmpdir(), 'lcyz-polish-'));
  t.after(() => rmSync(dir, {recursive: true, force: true}));
  const p = (...names) => join(dir, 'polish', ...names);
  for (const status of ['未修复', '已修复']) mkdirSync(p(status), {recursive: true});
  mkdirSync(join(dir, 'docs/assets'), {recursive: true});
  const catalog = join(dir, 'docs/assets/catalog.json');
  writeFileSync(catalog, '{"entries":[]}');
  writeFileSync(p('README.md'), '保留开头\n<!-- polish:start -->\n<!-- polish:end -->\n保留末尾\n');
  const run = (...args) => polish(dir, args, async url => {
    assert.equal(url, 'https://api.github.com/repos/XuehaiWang/Liaochengyizhong3D/issues/27');
    return {ok: true, json: async () => issue};
  });
  return {dir, p, run, catalog};
}

test('实际清单与两个状态目录同步，表单包含导入所需字段', async () => {
  await polish(root, ['check']);
  const form = read(join(root, '.github/ISSUE_TEMPLATE/correction.yml'));
  for (const field of ['位置与观察方向', '模型现状', '应有细节', '对应年份', '图片、视频或其他依据']) {
    assert.ok(form.includes('label: ' + field));
  }
});

test('Windows 换行的清单可直接检查，仍能检测过期内容', async t => {
  const {p, run} = fixture(t);
  await run('sync');
  const path = p('README.md');
  const text = read(path).replaceAll('\n', '\r\n');
  writeFileSync(path, text);
  await run('check');
  assert.equal(read(path), text);
  writeFileSync(path, text.replace('暂无记录。', '旧记录'));
  await assert.rejects(run('check'), /清单已过期/);
});

test('公开勘误按编号建档，附件引用保留为文字，重复导入不会覆盖', async t => {
  const {p, run} = fixture(t);
  await run('issue', '27');
  await run('check');
  const file = p('未修复', '东侧花坛', 'README.md');
  assert.match(read(file), /    门外有两排花/);
  assert.match(read(file), /\n    !\[图\]/);
  assert.doesNotMatch(read(file), /No response/);
  const index = read(p('README.md'));
  assert.match(index, /Issue #27/);
  assert.ok(index.startsWith('保留开头') && index.endsWith('保留末尾\n'));
  await assert.rejects(run('issue', '27', '另一标题'), /已登记/);
  assert.ok(!existsSync(p('未修复', '另一标题')));
});

test('归档和重新打开时文字、图片、视频与素材路径整体移动', async t => {
  const {p, run, catalog} = fixture(t);
  const name = '东侧花坛';
  await run('issue', '27');
  const record = p('未修复', name, 'README.md');
  await assert.rejects(run('done', name), /修复与复查/);
  writeFileSync(record, read(record) + '\n补上第二排，从东门向北核对。\n');
  for (const file of ['现场.jpg', '对照.mp4']) writeFileSync(p('未修复', name, '媒体', file), 'fixture');
  writeFileSync(catalog, JSON.stringify({entries: [{paths: ['polish/未修复/东侧花坛/媒体/现场.jpg']}]}));
  await assert.rejects(run('check'), /过期/);
  await run('sync');
  assert.match(read(p('README.md')), /2 个文件/);
  for (const [cmd, target, other] of [['done', '已修复', '未修复'], ['reopen', '未修复', '已修复']]) {
    await run(cmd, name);
    await run('check');
    assert.ok(!existsSync(p(other, name)));
    assert.match(read(p(target, name, 'README.md')), /补上第二排/);
    assert.ok(read(catalog).includes('polish/' + target + '/东侧花坛/媒体/现场.jpg'));
    for (const file of ['现场.jpg', '对照.mp4']) assert.equal(read(p(target, name, '媒体', file)), 'fixture');
  }
});

test('邮件登记生成空媒体目录，缺少文字和散落附件会被指出', async t => {
  const {p, run} = fixture(t);
  await run('new', '操场北侧', '邮件');
  assert.ok(existsSync(p('未修复', '操场北侧', '媒体', '.gitkeep')));
  assert.match(read(p('README.md')), /邮件/);
  await assert.rejects(run('check'), /位置与观察方向/);
  await assert.rejects(run('new', '操场北侧'), /已登记/);
  await assert.rejects(run('new', '../另存'), /问题名/);
  writeFileSync(p('未修复', '操场北侧', '现场.jpg'), 'fixture');
  await assert.rejects(run('check'), /媒体/);
});

test('读取失败或格式不全时不登记半条记录', async t => {
  const {dir, p} = fixture(t);
  const before = read(p('README.md'));
  await assert.rejects(polish(dir, ['issue', '27'], async () => ({ok: false, status: 404})), /HTTP 404/);
  await assert.rejects(polish(dir, ['issue', '27'], async () => ({ok: true, json: async () => ({...issue, body: '仅有标题'})})), /缺少位置/);
  assert.equal(read(p('README.md')), before);
  assert.ok(!existsSync(p('未修复', '东侧花坛')));
});
