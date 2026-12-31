# 双街老校区并行分工

**缩短等待时间的办法**　室内楼栋按各自的建筑编号导出。室外分区直接使用已有模型做步行回归。出入口、地图与总图有改动时，最后用同一版坐标核查一次。

| 可以同时进行的任务 | 工作文件 | 交付时核查 |
| --- | --- | --- |
| 追梦楼与圆梦楼的楼内衔接 | [分区](../modeling/wings/layout.py)和[构件](../modeling/wings/shapes.py) | 两个门厅均能进出，分层地图、门洞和碰撞吻合 |
| 行知楼与折廊 | [影像记录](evidence/xingzhi.md)、[南廊](../web/indoor/south-corridors.js) | 先对照屋面转折、廊板和窗框。室内连通楼层、楼梯和教室数量待核 |
| 东翼场馆 | [场馆主体和红楼](../web/outdoor/architecture.js) | 对照 03:37 与 05:09 两个航拍机位，另从地面检查平台、外梯与栏杆 |
| 停车棚 | [车棚及沿街面](../web/outdoor/parking.js) | 对照 02:02 远景，分别从两处柱间进出，检查檐口、支架、红墙和绿带 |
| 运动区与园景 | [球场](../web/outdoor/sports.js)、[园景](../web/outdoor/gardens.js)、[种植](../web/outdoor/planting.js) | 八道分别双向绕圈，地理园可绕行，双廊可穿至池畔，检查树冠与构件 |
| 漫游与测试 | [室外检查](../tests/outdoor.mjs)、[室内检查](../tests/wings.mjs) | 同时覆盖简模和三栋楼都已载入的离线版，分别试宽屏和窄屏 |

## 各自调试

外部贡献沿用[共创流程](../CONTRIBUTING.md)。维护组共同调试尚未正式发布的改动时，以约定的同一个 `dev` 提交为起点。先用 `git remote -v` 核对原仓库的别名。下例用 `upstream` 指向原仓库，`origin` 指向个人 fork。

1. 每人用自己的工作目录与本地任务分支。先在本地调试，未完成的改动留在自己的分支。两个人直接往同一个 `dev` 推送会轮流替换共享站的版本。
2. 需要同时在一台机器上调试两个模块时，可用 Git 工作树为不同分支各开一个目录。下例在仓库根目录执行，目录名和本地分支名须尚未占用。两条预览命令分别在两个终端运行。不同电脑可以用相同端口。
3. 只合入验证过的模块。集成者先更新本地 `dev`，合入一个模块并完成[联合检查](#合到同一版)，再推送到 `upstream/dev`。正式发布另见[维护者合并与冲突处理](../tools/deploy/README.md#维护者直接合并)。

```sh
git fetch upstream dev
git worktree add -b local/pond ../campus-pond upstream/dev
git worktree add -b local/gate ../campus-gate upstream/dev
```

```sh
node ../campus-pond/tools/preview.mjs --port=4191
```

```sh
node ../campus-gate/tools/preview.mjs --port=4192
```

[九龙池](http://127.0.0.1:4191/#poolcourt)和[西门](http://127.0.0.1:4192/#plaques)各自读取对应工作目录的文件。仅在同一个目录开两个端口会读到同一份修改。个人调试不需要向远端新建分支，也不需要新增 Actions 工作流。

## 以九龙池为例划分模块

| 谁改 | 维护范围 | 单独检查 |
| --- | --- | --- |
| 九龙池 | [Blender 源码](../modeling/south_build.py)、[导出目录](../web/assets/south/)、[区域脚本](../web/outdoor/south-pool.js) | `node --test tests/south.mjs` |
| 西门 | [建模目录](../modeling/westgate/)、[导出目录](../web/assets/westgate/)、[精模加载](../web/outdoor/west-gate.js) | `node --test tests/westgate.mjs` |
| 共用场景 | [总图](../web/plan.js)、[场景](../web/scene.js)、[导航和相机](../web/viewer.js)、[水面](../web/outdoor/landscape.js) | `node --test tests/outdoor.mjs` |
| 输入与启动 | [步行视角](../web/walk-view.js)、[加载界面](../web/arrival.js)、[模型读取](../web/indoor/model.js) | `node --test tests/walk-view.mjs tests/arrival.mjs tests/brotli.mjs` |

九龙池只对外提供 `JiulongPool`。建模者改池石、廊柱或做旧时，在本区脚本和源模型内调整。修改 Blender 源码后用 `node tools/model.mjs south` 重建本区，模型与清单一起提交。

- `build()` 创建远景、碰撞和水面，退出时恢复共享随机数与简模分组。
- `heightAt(x,z)` 只报告本区地面高度。区外返回 `null`，继续由其他地形处理。
- `load()` 读取本区模型。用 `update(eye)` 根据相机位置切换远近景，并在离开时恢复阴影范围。

共享入口、光照和池心坐标仍会影响其他区域。修改边界前先约定连接点与高度，改完联合测试两侧。其他区域可按同样方式逐步迁移。

## 并行导出

修改 Python 建模源码才需要运行 Blender。先另存手工编辑过的同名工程，脚本会改写所选楼栋的工程、网页模型和清单。首次试验可用项目副本。

```sh
node tools/model.mjs --parallel
```

只重建追梦楼和圆梦楼时使用 `node tools/model.mjs --parallel zhuimeng yuanmeng`。筑梦楼的编号是 `zhumeng`。每栋楼用一个独立的 Blender 进程，重复的名字会合并，参数校验通过后才启动。内存紧张时省略 `--parallel` 即可依次导出。不同会话避免同时写同一栋楼。

## 合到同一版

室外先用 `node --test tests/outdoor.mjs` 单独检查。改变整个楼的位置时，统一查看[总图](../web/plan.js)的边界、入口、树池和路面，坐标以米估算，X 向东、Z 向南。共用教室构件改动要复测三栋楼。由一处从最新源码生成离线页。

```sh
node --test tests/*.mjs
node tools/check-assets.mjs
node build.mjs
```

在打包后的网页先进入一栋教学楼，再回到地面，检查新改的路线。按 M 检查晴天、夕照和白模，按 T 检查树冠遮挡。观察方向和距离保持一致，便于比较局部改动。
