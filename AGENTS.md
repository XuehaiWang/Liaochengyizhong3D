# 双街老校区漫游开发入口

先看[文档索引](docs/README.md)、[漫游指南](docs/tour.md)和 [Blender 建模说明](modeling/README.md)。按地点查证据，依据不足的陈设、尺寸与牌文标为示意。贡献流程沿用 [CONTRIBUTING.md](CONTRIBUTING.md)。

- 网页用 Three.js，静态入口在 `web/`。用 `node tools/preview.mjs` 预览，`node build.mjs` 生成单文件。修改加载或机位时同步漫游指南。[视角控制](web/walk-view.js)维护步行人称与步行、飞行共用的鼠标锁定，[角色](web/cat.js)由 `node tools/model.mjs cat` 重建模型。默认第一人称。锁定仅在用户操作后申请，切出网页时释放。用独立无头浏览器测试，不使用桌面键鼠。
- Blender 通过 `BLENDER_BIN` 指定。按[建模说明](modeling/README.md)单独重建受影响的建筑，同步对应的 GLB、清单、坐标与碰撞。先保留手工编辑的副本。
- 西门公开版从 [牌匾网格](modeling/westgate/plaques.npz) 还原 25 所高校题字与校徽。[本机对照流程](modeling/README.md#西门本机题字版) 用 `--local` 只读旧库。根目录 `images/` 仅存本机参考图。保留原件、本机工程和审阅页在发布目录外，更新网格时同步[来源清单](docs/assets/README.md)。
- 运行 `node --test tests/*.mjs` 和 `node tools/check-assets.mjs`。涉及模型压缩时，用 [双站发布说明](tools/deploy/README.md)中的 `campus.py pack` 复核带子路径的发布目录。公开发布前核对 `node tools/check-assets.mjs --release` 的待核项。
- 原仓库 `dev` 推送后经 Actions 检查并自动更新[独立测试站](tools/deploy/README.md#dev-公开测试站)。PR 不触发自动检查。合并或推送到 `main` 后先检查再发布正式站。不要将服务器凭证放入仓库。
