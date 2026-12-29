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
