# 校园漫游发布

## 原仓库的自动触发规则

| 事件 | 工作流 | 操作 |
| --- | --- | --- |
| 推送到 `dev` | [check.yml](../../.github/workflows/check.yml) | 检查、打包并上传腾讯云试玩站 |
| 合并到 `main` 或直接推送到 `main` | [pages.yml](../../.github/workflows/pages.yml) | 检查并发布 GitHub Pages |
| 新建、更新或重开 PR，推送其他分支 | 无 | 不单独运行检查或发布 |

PR 打开期间推送到 `dev` 仍会触发一次试玩站构建。合并检查发生在 `main` 已更新之后，失败会阻止本次发布，无法阻止合并。合并前可在 Actions 手动运行检查工作流，手动检查不会部署。

## 维护者直接合并

以下操作用于有正式发布权限且目标分支允许直接推送的维护者。普通贡献按[共创流程](../../CONTRIBUTING.md)提交。先用 `git remote -v` 核实 `upstream` 指向原仓库。工作目录要干净，试玩通过的提交应与最新 `upstream/dev` 一致。

```sh
git fetch upstream main dev
git status --short
git log --oneline upstream/main..upstream/dev
git merge-tree --write-tree upstream/main upstream/dev
```

最后一条命令只预演合并，不改分支或工作目录。若有冲突，先在集成分支解决并重新试玩。正式发布时，先让本地 `main` 追上远端，并确认两者指向同一提交。如有本机独有的提交，先停下核对。

```sh
git switch main
git merge --ff-only upstream/main
git rev-parse HEAD upstream/main
```

确认两个哈希一致，再执行合并。每条命令成功后再运行下一条。

```sh
git merge --no-ff --no-edit upstream/dev
node --test tests/*.mjs
node tools/check-assets.mjs
node build.mjs
git log --format=fuller upstream/main..HEAD
```

核实测试、署名及差异后，以下命令会触发正式站发布。

```sh
git push upstream main:main
git switch dev
```

遇到冲突时用 `git status` 找到冲突文件。文本逐处保留双方需要的修改，清除冲突标记，只对已处理的文件运行 `git add -- 文件路径`。模型冲突先合并源脚本，同一份手工工程的两个版本都要保留，再由模块负责人重新导出模型和配套清单。运行 `git diff --cached --check` 后用 `git merge --continue` 完成合并并重新测试。想撤销正在进行的合并可以用 `git merge --abort`。若推送被拒绝，先重新获取远端变更并核对分支规则，避免强推。

## 正式站

推送到 `main` 后，[发布工作流](../../.github/workflows/pages.yml) 检查路线和素材，构建并部署到 [GitHub Pages](https://xuehaiwang.github.io/Liaochengyizhong3D/)。同分支有较新的发布时，Actions 会取消旧运行，保留历史记录。

正式站只提供网页、模型和 `pages-version.json`。旧国内站依赖的 `version.json` 与 `campus-<提交>.zip` 不再发布，工作流也不再访问旧站。旧服务器的配置及仓库里的兼容脚本保留原样。若其定时任务仍在运行，访问旧清单可能返回 404，不影响 Pages 或试玩站。

## 网页模块打包

[打包脚本](campus.py) 在生成站点时调用 [脚本合并工具](scripts.mjs)。本机 [预览](../preview.mjs) 保留每个源文件。发布时按 [页面](../../web/index.html) 的相同顺序加载预取脚本 `startup.js`、原版 Three.js 和场景脚本 `campus.js`，样式合并为一份。两个自有脚本和样式按各自内容附加版本参数。后台解压器和模型独立按需请求。发布脚本将人物模型摘要前 16 位写入预取脚本，人物清单和原始 GLB 回退请求都附带 `?v=` 并重新校验。压缩文件沿用带内容摘要的文件名。第一人称手臂网格、骨骼和烘焙数据由 `walk-view/forearms.bin` 按内容摘要独立更新。

两个分支共用脚本合并和模型压缩。`main` 使用 `campus.py pages` 直接输出静态目录，`dev` 仍用 `campus.py pack` 额外生成上传包。无需在服务器上安装 Node 或另配模块路径。不要把输出复制回源码目录。离线版由 [build.mjs](../../build.mjs) 按顺序内嵌脚本、合并样式并写入模型。

## 模型压缩

[打包脚本](campus.py)在 Actions 的临时站点调用 [Brotli 构建](brotli.mjs)，仅需 Node.js 22 当前维护版与 Python 3。三栋楼、北院、九龙池、操场和猫使用质量 5，西门的两个包使用质量 10。各包保留 GLB，同时生成带内容摘要的 `.br.bin`。构建时检查源模型摘要、排除带有 `localArtwork` 标记的本机对照产物，并用随站点提供的解码器逐字节比对。只改发布副本的清单。试玩站的上传包仍按解压后 128 MiB 校验。

三栋教学楼各五份 GLB，按子目录独立压缩。打包时把各组描述合并进楼栋清单，浏览器一次读取楼层和分组信息，再并行取各分组模型。单独改桌椅只使家具包的内容版本变化。原始 GLB 和分组清单保留作回退与核验。试玩站接收器使用递归检查以覆盖子目录，构建时也会逐包校验。

[西门拆包](westgate.mjs)只处理打包目录中已核对摘要的完整 GLB。按 Blender 节点名和局部坐标拆出屋脊背后的瓦件、牌匾浮雕侧面，写入 `assets/westdetail/`。主包 `westgate` 保留全部图片，补充包按相同材质序号复用。两份清单以 `detail` 和 `base` 互相核对版本，混用时保留已显示的正面。改瓦顶尺寸、材质或导出节点后，用 `node --test tests/west-stream.mjs` 检查拆分并复核近景。回环预览源码和单文件版仍读取完整 GLB。

浏览器从清单读取相对地址。解码器的 WASM 文件按内容摘要附加版本参数，允许浏览器复用本地副本。一个短期 [Worker](../../web/indoor/brotli.js) 在后台用站内 WebAssembly 分块解压并检查长度和 CRC32。文件按二进制数据请求，无需为 Brotli 设置服务器响应头。加载、启动或校验失败时，[模型加载器](../../web/indoor/model/)按模型回退到原始 GLB。无压缩字段的源站和离线包沿用原有入口。清单和压缩包只随发布生成，勿手工提交副本。

默认入口先运行 [首屏加载](../../web/arrival.js)，在 Three.js 与场景脚本执行前发出西门请求。清单确认压缩包后就启动解码器。进度环按阶段加权，前 78% 为实际读取的文件字节，接下来按解压字节推进至 91%，校验后按已就绪的贴图数量推进至 98%。98% 时等待首屏材质，直达近景还等待补充包。装配完成后显示 99%，首帧绘制后才到 100%。改用原始 GLB 时按新文件长度重新计数。离线包直接从内嵌数据装配。

HTTPS 上按站点路径和模型目录用 Cache Storage 保存已解码校验的压缩字节。每次访问仍核对模型清单。文件名未变时直接读本机缓存，当前版本写入成功后清理同一模型的旧包。缓存异常时重试网络，存储被禁用或容量不足时依然可以漫游。清除浏览器数据后需要重新下载。

在仓库根目录复现发布构建，输出目录必须尚不存在。把生成的目录作为静态网站根目录提供。浏览器网络面板应出现带摘要的 `.br.bin` 和站内解码器。正常加载没有同模型的 `.glb` 请求。

```sh
python -I tools/deploy/campus.py pages output/pages-preview "$(git rev-parse HEAD)" 1
python -m http.server 4190 --bind 127.0.0.1 --directory output/pages-preview
```

## dev 公开测试站

原仓库的 `dev` 发布到 [lcyz.jiahaomax.com](https://lcyz.jiahaomax.com/#schoolwall)。[检查工作流](../../.github/workflows/check.yml) 在 push 后跑路线测试、Brotli 打包和素材检查，随后只将静态 ZIP 传给独立发布任务。该任务不检出代码，使用 GitHub OIDC 短期身份，凭证绑定本次 ZIP 摘要。PR、fork、手动检查和 `main` 都不能走这个发布入口。无需把 SSH 私钥写入 GitHub，无需轮询分支。

连续推送时，新一轮构建会取消尚未完成的旧 `dev` 构建，已开始的上传可完成。手动检查和正式发布使用独立的并发组。取消的运行仍保留历史记录。

[接收程序](dev_receiver.py) 只接受指定仓库、工作流和分支签发的身份，校验包摘要、文件路径和模型清单。它在独立目录写入新版本，验证通过后整体切换 `current` 并保留 `previous`。旧任务不能覆盖新版本。核对[测试站版本](https://lcyz.jiahaomax.com/version.json)的 `commit` 与本次提交。上传遇到临时故障时可重跑该次 push 的失败任务；要回退已发布的内容，请在 dev 提交还原改动。

- 静态服务器对带内容摘要的 `.br.bin` 发送一年不可变缓存，保留上一版压缩模型供切换中的浏览器读取。网页与清单每次核对缓存，未改变的文件沿用原修改时间。增量粒度为单个模型或文件。单个 GLB 变动后需重新获取它的整个压缩包。
- 接收端由独立低权限账户运行，使用 Gunicorn 单同步进程和 PyJWT 的 crypto 扩展，环境变量 `LCYZ_PREVIEW_ROOT` 指向专用发布目录。HTTPS 反向代理只转发 `PUT /__deploy/dev`，其他路径只提供 `current` 下的静态文件。只在收到上传时按需获取 GitHub 公钥。修改接收程序、代理或证书时单独在服务器更新，上传包中不包含服务端代码。服务名为 `lcyz-dev.service`。
- 测试通过后，由维护者合并到 `main` 触发 GitHub Pages 发布。

## 在 fork 预览

在自己的公开 fork 开启 Actions，在 Settings → Pages 选择 GitHub Actions。已经登记发布工作流时，可在 Actions 里手动选择预览分支。

这版发布工作流只在推送 `main` 时自动运行，已停用 `PAGES_PREVIEW_BRANCH`。如需手动预览，先确认 fork 默认分支和目标分支都包含支持手动触发的 `pages.yml`，并确认 `web/` 中只有公开材料。

预览会替换该 fork 现有的 Pages 站点。若给 `github-pages` 环境设置了分支限制，需要允许对应分支。原仓库仍只从 `main` 发布。

## 核对上线结果

比较本次提交与[正式站版本](https://xuehaiwang.github.io/Liaochengyizhong3D/pages-version.json)或[试玩站版本](https://lcyz.jiahaomax.com/version.json)中的 `commit`。正式站需要重新发布时，在 Actions 里对 `main` 选择 **Run workflow**。
