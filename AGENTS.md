# 双街老校区漫游开发入口

先看[文档索引](docs/README.md)、[漫游指南](docs/tour.md)和 [Blender 建模说明](modeling/README.md)。按地点查证据，依据不足的陈设、尺寸与牌文标为示意。贡献流程沿用 [CONTRIBUTING.md](CONTRIBUTING.md)。

- 独立任务可以按需并行，最多使用 **8 个子智能体**，实际并发不超过当前环境可用名额。按[分工说明](docs/parallel.md)划清文件范围，由主智能体合并成果并核验。
- 在本机用 `images/视频抽帧/索引.html` 按地点查找照片和视频。优先沿用已有定位、抽查连续镜头的代表帧，时间码只用于回溯。无法确认的地点保留为「待定位」，不逐帧调用模型。
- 默认完成修改和必要的自动检查后交由用户实测。仅在明确要求时制作 HTML 审阅页。用户说「提交 PR」时提供合并信息和操作步骤，由用户创建 PR。未经明确指示不合并或推送到 `main`。
- 先按[部件分工](docs/parallel.md#按部件找源码)，用 `node tools/modules.mjs 关键词` 查找网页与 Blender 源码。新增部件放到相应目录，网页脚本和样式分别按序登记到 `web/index.html` 和 `web/style.css`，用 `node --test tests/modules.mjs` 检查。多人改同一套模型时先合源码再统一导出。
- 网页用 Three.js，静态入口在 `web/`。用 `node tools/preview.mjs` 预览，`node build.mjs` 生成单文件。修改加载或机位时同步漫游指南。[视角控制](web/walk-view.js)维护步行人称与步行、飞行共用的鼠标锁定，[角色](web/cat.js)由 `node tools/model.mjs cat` 重建模型。默认旁观，按 V 切换到第三人称、第一人称，再回旁观。[跳跃](web/walk-view/jump.js)由三种视角共用，修改后核对台沿下落、二段跳和传送复位。锁定仅在用户操作后申请，切出网页时释放。用独立无头浏览器测试，不使用桌面键鼠。
- Blender 通过 `BLENDER_BIN` 指定。按[建模说明](modeling/README.md)单独重建受影响的建筑，同步对应的 GLB、清单、坐标与碰撞。先保留手工编辑的副本。
- 西门公开版从 [牌匾网格](modeling/westgate/plaques.npz) 还原 25 所高校题字与校徽。[本机对照流程](modeling/README.md#西门本机题字版) 用 `--local` 只读旧库。根目录 `images/` 仅存本机参考图。保留原件、本机工程和审阅页在发布目录外，更新网格时同步[来源清单](docs/assets/README.md)。
- 圆梦楼南侧的九龙池以 [池心](web/plan.js) 定位。用 `node tools/model.mjs south` 重建，变更时核对 [九龙池](modeling/README.md#南庭九龙池) 的简模、碰撞、反射和近景。本机审阅页及原图留在忽略目录，不打包。
- 前庭、地理园、东侧车棚及栋梁大道连廊按[北院定位](web/plan/north.js)对齐。用 `node tools/model.mjs north` 重建，核对[四处近景](docs/tour.md#北院四处近景)、屏后通道和两面反射。
- 操场、主席台、精英大道排水件、体育馆外部和篮架按[共用尺寸](web/plan/sports.js)对齐，重建用 `node tools/model.mjs stadium`。改动后核对[双侧登台、分道和近景](docs/tour.md#操场与主席台)及[球场通行、场馆玻璃反射](docs/tour.md#精英大道与体育馆)。
- 运行 `node --test tests/*.mjs` 和 `node tools/check-assets.mjs`。涉及模型压缩时，用 [发布说明](tools/deploy/README.md)中的 `campus.py pages`（正式站）或 `campus.py pack`（试玩站） 复核带子路径的发布目录。公开发布前核对 `node tools/check-assets.mjs --release` 的待核项。
- 原仓库 `dev` 推送后经 Actions 检查并自动更新[独立测试站](tools/deploy/README.md#dev-公开测试站)。PR 不触发自动检查。合并或推送到 `main` 后先检查再发布正式站。不要将服务器凭证放入仓库。
