# 聊城一中 · 双街老校区漫游

一个可以步行、鸟瞰和自由飞行的三维校园。时间范围以 2019 年改造后的记忆为主，结合 2020、2021 年影像与 2025 年校方示意图。不同年份的场景会有出入。项目由校友发起，尺寸未经实测。

## 打开校园

在项目根目录启动本地预览。已有预览运行时直接打开下方链接即可。网页所需的 Three.js 和模型已经放在仓库中，无需安装 npm 依赖。

```sh
node tools/preview.mjs
```

打开[全校鸟瞰](http://127.0.0.1:4178/)。拖动看向四周，用 WASD、方向键或触屏摇杆移动。按 H 回全景，M 切换晴日、夕照和白模，T 切换树冠，P 保存画面。

| 从这里出发 | 可以看什么 |
| --- | --- |
| [栋梁大道双门厅](http://127.0.0.1:4178/#entries) | 向南看，左边是[追梦楼西北角](http://127.0.0.1:4178/#chase)，右边是[圆梦楼东北角](http://127.0.0.1:4178/#yuan)。两栋门厅均有朝北和朝街的玻璃门。 |
| [追梦楼西北门厅](http://127.0.0.1:4178/#chaseinside) · [南走廊](http://127.0.0.1:4178/#chasecorridor) · [教室](http://127.0.0.1:4178/#chaseclass) | 每层开放中段五间。沿南廊向东，左手边依次是教室、电梯、卫生间。 |
| [圆梦楼东北门厅](http://127.0.0.1:4178/#yuaninside) · [北翼](http://127.0.0.1:4178/#yuannorth) · [南翼](http://127.0.0.1:4178/#yuansouth) | 一层沿北翼南廊向西，绕过[天井](http://127.0.0.1:4178/#yuancourt)，由西侧到南翼。每层开放北翼两间、南翼四间[教室](http://127.0.0.1:4178/#yuanclass)。 |
| [筑梦楼东门](http://127.0.0.1:4178/#east) | 沿台阶向西，穿过[东西走廊](http://127.0.0.1:4178/#corridor)可以走出西门。走廊两侧都有房间。 |
| [楼梯间](http://127.0.0.1:4178/#stairs) | 面向楼梯时走右手一段，到半层后向左折返。也可用 1F 至 4F 快速到达该层走廊。 |
| [教室](http://127.0.0.1:4178/#classroom) · [卫生间](http://127.0.0.1:4178/#washroom) | 这两个机位会打开陈设示意。关闭后只保留建筑结构和固定构件。 |
| [行知楼南廊](http://127.0.0.1:4178/#xingzhihall) · [追梦楼南廊](http://127.0.0.1:4178/#chasehall) · [圆梦楼南廊](http://127.0.0.1:4178/#yuanhall) | 可看南侧外廊和北侧教室门窗。行知楼目前仅开放室外。 |
| [东侧停车棚](http://127.0.0.1:4178/#parking) · [教学区俯视](http://127.0.0.1:4178/#courts) · [操场](http://127.0.0.1:4178/#aerial) | 地点导航中的视频机位对应相关画面，可继续自由移动。 |

**分层漫游**　三栋教学楼可点 1F 至 4F 换层。展开左上角的「本层平面」可点选教室或走廊，筑梦楼可定位楼梯口，追梦楼和圆梦楼可定位电梯、卫生间门前。金色箭头代表位置和朝向。门厅与通道的具体走法为示意。走进楼内默认隐藏家具，教室机位会开启「陈设示意」。

**离线使用**　用 Node.js 在根目录运行 `node build.mjs`，双击生成的 `聊城一中老校区漫游.html`。它包含模型、代码和依赖许可。直接通过文件管理器打开 `web/index.html` 时，浏览器可能拦截相对路径的模型请求。

## 复原到哪一步了

- [大道门厅](docs/evidence/avenue.md)的方位来自校方相册、入口近照与视频反向对照。可核对转角和台阶，外挑距离、柱距与徽章图案采用示意。
- [追梦楼](docs/evidence/zhuimeng.md)与[圆梦楼](docs/evidence/yuanmeng.md)交叉核对 2025 年两版考场图、[视频及校方照片](docs/evidence/indoor-media.md)。44 间考场按普通教室呈现。门位、尺寸和具体陈设为示意，暂不开放楼梯、跨楼连廊、轿厢与卫生间内部。
- [筑梦楼东门](docs/evidence/east-entry.md)与长廊方向来自校友回忆。匾额留空，等待同向近照。西门“创培学院”和南门“筑梦楼”有分开的参考图。
- [楼梯与盥洗区](docs/evidence/hall.md)及[教室排布](docs/evidence/classroom.md)参考两版考场图。图能说明三、四层的相对位置。低层隔墙、每间尺寸、楼梯走法和设施布置有推定成分。未确认用途的房间不分配班级。办公室只作为 Blender 里的独立样件。

## 改一处细节

| 内容 | 入口文件 |
| --- | --- |
| 校园总图、入口与外墙 | [平面](web/plan.js) · [转角门厅](web/corner-entries.js) · [教学楼](web/buildings.js) · [南廊](web/indoor/south-corridors.js) |
| 筑梦楼 Blender 源码 | [建模说明](modeling/README.md) · [整楼装配](modeling/build.py) · [构件](modeling/zhumeng/) |
| 追梦楼与圆梦楼 | [装配](modeling/wing_build.py) · [分区](modeling/wings/layout.py) · [构件](modeling/wings/shapes.py) · [室内地图](web/indoor/wing-map.js) · [导览牌](web/indoor/wing-signs.js) |
| 加载、碰撞、机位 | [模型导入](web/indoor/model.js) · [步行](web/indoor/walk.js) · [分层漫游](web/indoor/tour.js) · [校园导航](web/viewer.js) |
| 核查资料与素材 | [证据记录](docs/evidence/) · [素材登记](docs/assets/README.md) · [第三方说明](THIRD_PARTY_NOTICES.md) |

用 Node.js 运行 `node --test tests/*.mjs` 校验文件和路径，再执行 `node tools/check-assets.mjs` 核对素材。修改模型时先运行 `node tools/model.mjs`。推荐 Node.js 22 或更高版本，Blender 5.3.1 已验证。

## 共创与公开准备

发现某扇门开错方向，也欢迎只提供一段文字或一张手绘图。见[共创指南](CONTRIBUTING.md)。参考照片、视频截图、本机工程、旧版和私人笔记分别留在被忽略的目录中。静态站只需提供 `web/`。

代码和模型许可仍待维护者选定。公开分发前执行 `node tools/check-assets.mjs --release`，逐项处理[素材清单](docs/assets/catalog.json)中的待核记录。
