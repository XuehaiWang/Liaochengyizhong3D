// 各楼独立写入自己的工程、GLB 与清单。--parallel 可并行构建多栋楼。
import { existsSync } from 'node:fs';
import { spawn } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const root = fileURLToPath(new URL('../', import.meta.url));
const mac = '/Applications/Blender.app/Contents/MacOS/Blender';
const app = process.env.BLENDER_BIN || (existsSync(mac) ? mac : 'blender');
const buildings = ['zhumeng','zhuimeng','yuanmeng'];
const args = process.argv.slice(2);
const parallel = args.includes('--parallel');
const selected = [...new Set(args.filter(arg => arg !== '--parallel'))];
const targets = selected.length ? selected : buildings;
// 先校验整批参数，避免输错最后一项时先改写前面的工程。
for (const id of targets) if (!buildings.includes(id)) throw Error('未知建筑 '+id);

function build(id) {
  const script = id === 'zhumeng' ? 'build.py' : 'wing_build.py';
  const child = spawn(app, ['--background', '--factory-startup',
    '--python-exit-code', '1', '--python', 'modeling/'+script, '--', id],
    {cwd:root, stdio:'inherit'});
  return new Promise(resolve => {
    child.once('error', error => {
      console.error(id, 'Blender 未能启动，请设置 BLENDER_BIN 指向 Blender 可执行文件', error.message);
    });
    child.once('close', (code, signal) => {
      if (code !== 0) console.error(id, '构建失败', signal ?? code);
      resolve(code === 0 ? 0 : code > 0 ? code : 1);
    });
  });
}

if (parallel) {
  const results = await Promise.all(targets.map(build));
  process.exitCode = results.find(code => code !== 0) ?? 0;
} else {
  for (const id of targets) {
    const code = await build(id);
    if (code) { process.exitCode = code; break; }
  }
}
