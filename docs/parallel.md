# 双街老校区并行分工

**缩短等待时间的办法**　室内楼栋按各自的建筑编号导出。室外分区直接使用已有模型做步行回归。出入口、地图与总图有改动时，最后用同一版坐标核查一次。

[教学区近景](tour.md#教学区的步行近景)按部件分工。南棚和排水铺面分别见 [court-shelter](../web/outdoor/architecture/court-shelter.js) 和 [court-paving](../web/outdoor/architecture/court-paving.js)，共用 `eastCourt.shelter`。北院两门厅见 [north-porticos](../web/outdoor/buildings/north-porticos.js)，行知楼屋面与管线见 [xingzhi-weather](../web/outdoor/architecture/xingzhi-weather.js)。

筑梦楼走廊无窗，保留实墙和开口。追梦楼、圆梦楼一至四层外廊均为白瓷砖矮墙和圆管护栏，圆梦楼东侧首层穿堂留空。教室一侧的窗、门扇和家具单独维护。重建三栋楼后，用 `#corridor`、`#chasecorridor`、`#chaseupper`、`#yuansouth`、`#yuannorth`、`#yuancourt` 检查栏墙、门窗和天井通道，三间教室分别检查陈设开关与行走净宽。西门与九龙池的风化效果按原材质限定范围，避免污染题字、校徽和水面。

精英大道与东翼运动区共用[场地坐标](../web/plan/sports.js)。道路标线与雨水口参考本机照片 19，体育馆西窗和场地颜色参考照片 23，场馆北面沿用航拍。近景篮架、排水件和场馆构件随操场模型一起导出。验收时从精英大道进入球场，检查六场十二架的位置、篮圈方向、底座碰撞和西阶通行。排水件和金属构件细节为推定，体育馆内部暂不开放。

| 可以同时进行的任务 | 工作文件 | 交付时核查 |
| --- | --- | --- |
| 追梦楼与圆梦楼的楼内衔接 | [分区](../modeling/wings/layout.py)和[构件](../modeling/wings/components/) | 两个门厅均能进出，分层地图、门洞和碰撞吻合 |
| 行知楼与折廊 | [影像记录](evidence/xingzhi.md)、[南廊](../web/indoor/south-corridors.js) | 先对照屋面转折、廊板和窗框。室内连通楼层、楼梯和教室数量待核 |
| 东翼场馆 | [场馆主体](../web/outdoor/architecture/gymnasium.js)和[南翼](../web/outdoor/buildings/gym-south-wing.js) | 对照 03:37 与 05:09 两个航拍机位，另从地面检查平台、外梯与栏杆 |
| 西门车库 | [车道断面](../web/plan/west-garage.js)、[坡道](../web/outdoor/parking/west-drive.js)和[棚架](../web/outdoor/parking/west-canopy.js) | 从西门右转，双向走到库门，检查地形开孔、负标高与限高 |
| 停车棚 | [车棚及沿街面](../web/outdoor/parking/) | 对照 02:02 远景，分别从两处柱间进出，检查檐口、支架、红墙和绿带 |
| 运动区与园景 | [球场](../web/outdoor/sports/)、[园景](../web/outdoor/gardens/)、[种植](../web/outdoor/planting/) | 八道分别双向绕圈，地理园可绕行，双廊可穿至池畔，检查树冠与构件 |
| 漫游与测试 | [室外检查](../tests/outdoor.mjs)、[室内检查](../tests/wings.mjs) | 同时覆盖简模和三栋楼都已载入的离线版，分别试宽屏和窄屏 |

## 首屏和后台装配

- [首屏](../web/arrival.js)在下载时并行启动[材质准备](../web/viewer/warmup.js)。Three.js r160 的 `compileAsync` 在支持时使用并行着色器编译。主窗口与倒影的输出色彩空间不同，分开准备。镜面未就绪时临时保留天空反光。WebGL 2 通过零超时轮询等待已提交的 GPU 工作，再读取新程序的材质参数。对比程序数量时应分开统计两种输出。
- 后台建筑先在独立组中装配，再按每批最多 8 个子节点准备程序、纹理和包围球，完成后接替简模。共享调度器以每帧约 2.5 ms 为让出时机，单次驱动调用无法强制中断。[教室画布](../web/indoor/model/art-worker.js)优先用后台线程绘制课桌阴影、黑板和门牌。设备不支持时沿用原画布。
- [西门拆包和版本](../tools/deploy/README.md#模型压缩)只作用于发布副本。[近景触发范围](../web/outdoor/west-gate/relief.js)以门面为准，默认视点只取正面，直达牌匾等近景等待补齐原网格。验收用 `node --test tests/warmup.mjs tests/west-stream.mjs` 并在发布包上分别核对全新缓存、回访、近景直达与移动中的帧间隔。

## 按部件找源码

从要改的部件开始。用中文、路径片段或函数名查找网页和 Blender 源文件。省略关键词会列出全部条目。命令只读本机源码。

```sh
node tools/modules.mjs 双廊
node tools/modules.mjs 保安亭
node tools/modules.mjs weather
```

| 想调整的部件 | 可以分给不同人的文件 | 需要一起确认的边界 |
| --- | --- | --- |
| 西门保安亭 | [窗](../modeling/westgate/guardhouse/windows.py)、[值班室](../modeling/westgate/guardhouse/duty.py)、[柱](../modeling/westgate/guardhouse/columns.py)、[高校牌匾](../modeling/westgate/plaques.py) | 窗洞和墙体、入口与行走范围 |
| 九龙池 | [湖石](../modeling/south/rockery.py)、[天鹅](../modeling/south/swan.py)、[廊柱](../modeling/south/arcade.py)、[瓦面](../modeling/south/tiles.py)、[石材做旧](../web/outdoor/south-pool/weather-stone.js) | 共用水位、柱脚高度和池心 |
| 操场 | [两翼](../modeling/stadium/wings.py)、[台体](../modeling/stadium/stage.py)、[外梯](../modeling/stadium/stairs.py)、[器械](../modeling/stadium/grounds.py)、[碰撞](../web/outdoor/sports/grandstand.js)、[布景](../web/outdoor/sports/stand-art.js) | [总图](../web/plan/sports.js)与[重建命令](../modeling/README.md#操场与主席台) |
| 教学楼 | [圆梦楼平面](../modeling/wings/yuanmeng.py)、[追梦楼平面](../modeling/wings/zhuimeng.py)、[筑梦楼楼梯](../modeling/zhumeng/services/stairs.py)、[课桌](../modeling/zhumeng/interiors/desks.py) | 教室模板共用，改宽度要检查三栋楼 |
| 室内交互 | [自动门](../web/indoor/model/doors.js)、[板书](../web/indoor/classroom/blackboards.js)、[楼层图](../web/indoor/wing-map/)、[移动](../web/indoor/tour/movement.js) | 楼层标高、门槛和可走区域 |
| 北院四处近景 | [大屏](../modeling/north/display.py)、[花盆](../modeling/north/flowers.py)、[红字](../modeling/north/inscription.py)、[木廊](../modeling/north/garden.py)、[棚架](../modeling/north/shelter.py)、[连廊](../modeling/north/bridge.py)、[风化](../web/finish/north.js) | [共用定位](../web/plan/north.js)与[直达机位](tour.md#北院四处近景)。修改后合并源码再导出，检查屏后通行和玻璃朝向 |
| 精英大道 | [标线和路缘](../web/outdoor/campus/elite.js)、[橱窗](../web/outdoor/campus/noticeboards.js)、[五金](../modeling/stadium/drainage.py)、[路面磨损](../web/finish/streets.js) | 西口不挡路，转弯不压排水箅，教学楼和球场之间可以往返 |
| 体育馆与球场 | [西窗反射](../web/outdoor/architecture/gym-reflection.js)、[外部构件](../modeling/stadium/gym.py)、[篮架](../modeling/stadium/hoops.py)、[远景替身](../web/outdoor/sports/hoop.js) | 与操场共用导出包，检查西阶、圆台和十二个篮圈 |
| 室外 | [场馆屋顶](../web/outdoor/architecture/gym-roof.js)、[车棚支架](../web/outdoor/parking/shelter-supports.js)、[西门花草](../web/outdoor/planting/west-gate.js) | [区域坐标](../web/plan/)、占地和遮挡 |
| 操作与角色 | [键盘](../web/viewer/keyboard.js)、[摇杆](../web/viewer/joystick.js)、[鼠标锁定](../web/walk-view/pointer-lock.js)、[跟随相机](../web/walk-view/follow.js)、[猫步态](../web/cat/gait.js) | [输入和镜头状态](../web/viewer/state.js) |
| 加载与显示 | [下载](../web/indoor/model/download.js)、[缓存](../web/indoor/model/cache.js)、[进度环](../web/styles/arrival.css)、[天空](../web/finish/sky.js)、[渲染](../web/viewer/render.js) | 首屏等待西门精模，贴图完成后才解除遮罩 |

### 操场与主席台

按运动会航拍 01:09、回忆片 00:58 和 01:13 还原常设建筑、跑道排水和围墙器械。保留已有路网、八条分道及树位。原片中的开幕式布景属于临时设施，常态背景用原创运动图案示意。台高、步数与跳远区尺寸按画面估计。按反馈先将台口到背景板的净深放宽到约 13.5 米，跑道与梯脚的间距放宽到约 6.3 米，仅台后围墙跟随纵深避让，尺寸均暂定。验收时从两侧往返登台、绕行全部分道，核对门窗、场地磨损、简模切换和离线网页。

### 步行跳跃

[跳跃](../web/walk-view/jump.js)独立维护离地高度、速度和剩余次数。地面行走负责楼层和台阶，镜头和第三人称角色共用同一条抛物线。无栏杆的台前允许向下落地，台基从下方阻挡，落地前不能靠切换视角刷新跳跃。验收覆盖按住空格、空中切换人称、二段跳、落地、传送和飞行切换。

[贴墙避让](../web/person/walls.js)与步行通行判定分开。教学楼复用当前层墙体、门框、已显示的陈设和筑梦楼扶手，室外按空间网格查询方柱、圆柱、树干和斜墙。按肢体所在高度和骨架轮廓调整姿势与接触阴影，保留玩家坐标和窄道净宽。改模型后用圆梦楼北排第二间教室的窗边墙角、开启陈设后的课桌过道和室外柱脚复测。

[越门判断](../web/walk-view/vault.js)使用[六座球门](../web/outdoor/sports/goal.js)的实际朝向、宽高和网深。仅当第二次蹬伸方向朝向门框有效区，预计在空中经过框顶时，才补足跨梁高度，仍走普通重力和碰撞。没有越门目标时返回 `null`，不能用海拔零点代替，否则西桥前等负高度地面会在落地前反复触发向上加速。触地当帧，[落地控制](../web/walk-view/landing.js)只考虑从横梁上方完整越门或支撑面净落差至少 3 米的情况。冲击速度、行进速度和朝向只用于排除不适合翻滚的落地，冲刺和二段跳本身不触发肩滚。按实际位移和朝向预检前后及左右净空，沿行进方向每 12 厘米查一次墙、柱、梁和支撑面。通过后在 0.79 秒内前进 2.18 米，每步不超过 7.5 厘米，仍经 `Zhu.step` 检查。受阻、传送、失焦或退出人物视角就停止。跳跃高度和次数仍由跳跃模块决定。[人物动作](../modeling/person/README.md)只负责姿势。改动时运行 `node --test tests/person.mjs tests/walk-view.mjs tests/outdoor/landing.mjs`，核对平地冲刺跳、球门双向越梁、台沿、贴墙和不同帧率下的落点。

室外构件在绘制处登记高度，`forbid(x,z,w,d,map,top,bottom)` 对应矩形，`forbidRound(x,z,r,top,bottom)` 对应圆柱。围栏用 `addBarrier(x,z,X,Z,r,top,bottom)`，斜放的椅面和椅背用 `flatRail(x,z,X,Z,depth,top,bottom)`，后者填实际厚度，两端不再外扩。上下界用世界标高（米），仅实墙和高柱等不可越过的构件可省略高度。楼板要填底面，扶手按踏步分段，开放通道只给两侧墙柱和顶梁登记碰撞。楼外门阶使用 [踏步高度](../web/outdoor/corner-entries/step-height.js)，进入门框再交给室内导航。穿堂石脚、灯槽和门槛分缝为推定细节。

[净空判断](../web/viewer/clearance.js)按 8 米网格筛选邻近构件，角色按半径 0.20 米、高 1.78 米的圆柱估算，平走最多自动抬脚 0.24 米，起跳后不自动登阶。落脚面与头顶净高分开取值，校界折线只作地图参考。地图外缘、未开放的水面和封闭楼体仍限制通行。调整几何后检查地面、跳跃、梁下和平台上下层，简模与精模切换时同步移除旧碰撞。

圆柱的柱脚、柱身和上部托座分别登记。追梦楼、圆梦楼简模的柱脚、栏墙和窗台等临时碰撞放进 `proxyPosts`，随 [精模替换](../web/scene/proxies.js) 撤下并更新网格索引。改动门窗时同步核对 [Blender 端窗](../modeling/wings/components/windows.py) 和 [门厅](../modeling/wings/components/entrance.py)。室内过门和室外穿柱间都按圆形截面计算转角。指定步行落点优先保留能容下角色的原位置，附近搜索才额外留量。

执行 `node --test tests/outdoor/map-gaps.mjs tests/wings.mjs` 检查楼间窄道、内院两排柱、东西棚各开间、九龙池梁下起跳、精模门窗替换及楼内通行。测试同时检查实墙和固定玻璃是否还挡人。

### 改已有部件

直接修改对应小文件。本机预览按源文件加载，刷新页面就会重新索引。测试可以只跑一个地点，例如 `node --test tests/outdoor/jiulong.mjs tests/south.mjs`。室外各地点的检查放在 [tests/outdoor/](../tests/outdoor/)，共用一套场景装配。

**三栋教学楼各有五份独立模型**。建筑主体 `structure`、走廊楼梯 `corridor`、教室 `classroom`、家具 `furniture` 和设施 `equipment` 各自管理网格、放置、碰撞和版本。楼栋总清单只保留布局和模块列表。单独调整筑梦楼桌椅用 `node tools/model.mjs zhumeng --section=furniture`，只提交相关源码与该子目录。调整楼层尺寸、共用构件或部件归属时重建所有受影响的楼栋。验收检查各零件只出现一次，装配后地图、教室开关、楼梯碰撞、压缩站点和离线版都可用。

**其余室外区域各自导出一套模型**。两人分别修改天鹅和湖石时，各自调试源码，由集成者合并两份源码后用 `node tools/model.mjs south` 统一导出。不要用其中一人的 GLB 覆盖另一人的结果。只调整网页做旧效果时不需要导出模型。

### 场景、材质和导航分工

- **材质**在 [finish](../web/finish/) 的对应分组中用 `registerFinish(name,colors,fragment,options)` 声明，几何用 `finish.名称` 引用。编号由本次装配生成，不写进模型或缓存。配色不可重名或重叠。着色片段由[注册表](../web/finish/registry.js)合并，新增分组须在 `finish/shader.js` 之前载入。
- **地点**在 [locations](../web/viewer/locations/) 里按区域登记，例如 `placeBook.group('分组名',[['example','地点名',x,z,px,py,pz]])`。x、z 是站位，px、py、pz 是视线目标。跳转用 `jump('example')`，直达用 `#example`。旧链接用 alias 保留，勿把菜单序号写进业务逻辑。
- **渲染**在区域脚本中用 [campusRegions.register](../web/scene/regions.js) 登记唯一名称和需要的函数。首屏区域用 `load` 和 `model`，解除加载遮罩后运行一次 `init`，按需更新用 `update`。所有镜面先执行 `resetReflection`，再执行 `reflect`。同阶段按脚本顺序运行。除首屏预取策略外，新增区域无需改动渲染主循环。

### 增加部件

1. 在入口的同名目录添加一个职责明确的文件，例如 `web/outdoor/south-pool/`。第一行用中文写地点和部件。Blender 部件从本区装配脚本显式导入。
2. 网页脚本按执行顺序登记在 [index.html](../web/index.html) 对应组内。组内文件保持连续，依赖先于首次调用。网页仍用共享作用域的经典脚本，内部状态放在函数内，对外函数名带区域含义。样式按覆盖顺序登记在 [style.css](../web/style.css)。
3. 新的室外测试在 [tests/outdoor.mjs](../tests/outdoor.mjs) 登记。运行 `node --test tests/modules.mjs` 检查文件遗漏、重复函数、装配顺序及发布包，再执行[联合检查](#合到同一版)。

入口、共享坐标、材质和渲染器是共同依赖。调整这些文件时先确定影响范围。上线打包按[发布说明](../tools/deploy/README.md#网页模块打包)合并脚本，源码保持分开。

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
| 九龙池 | [Blender 源码](../modeling/south/)、[导出目录](../web/assets/south/)、[区域脚本](../web/outdoor/south-pool/) | `node --test tests/south.mjs` |
| 西门 | [建模目录](../modeling/westgate/)、[导出目录](../web/assets/westgate/)、[精模加载](../web/outdoor/west-gate.js) | `node --test tests/westgate.mjs` |
| 共用场景 | [总图](../web/plan.js)、[场景](../web/scene.js)、[导航和相机](../web/viewer/)、[水面](../web/outdoor/landscape.js) | `node --test tests/outdoor.mjs` |
| 输入与启动 | [步行视角](../web/walk-view.js)、[加载界面](../web/arrival.js)、[模型读取](../web/indoor/model/) | `node --test tests/walk-view.mjs tests/arrival.mjs tests/brotli.mjs` |

九龙池只对外提供 `JiulongPool`。建模者改池石、廊柱或做旧时，在本区脚本和源模型内调整。修改 Blender 源码后用 `node tools/model.mjs south` 重建本区，模型与清单一起提交。

- `build()` 创建远景、碰撞和水面，退出时恢复共享随机数与简模分组。
- `heightAt(x,z)` 只报告本区地面高度。区外返回 `null`，继续由其他地形处理。
- `load()` 读取本区模型。用 `update(eye)` 根据相机位置切换远近景，并在离开时恢复阴影范围。

共享入口、光照和池心坐标仍会影响其他区域。修改边界前先约定连接点与高度，改完联合测试两侧。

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
