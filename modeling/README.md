# 双街老校区教学楼建模

三栋教学楼共用[走廊设施](zhumeng/services/corridor_kit.py)，包括接水槽、龙头、班牌底座与应急灯。标牌定位随楼层清单导出，[网页图集](../web/indoor/wing-signs/corridor.js)在相同锚点绘制文字。改动共用组件后重建三楼并运行 `node --test tests/halls-detail.mjs tests/wings.mjs`。

先按[部件分工](../docs/parallel.md#按部件找源码)定位源文件。装配入口和导出命令保留，修改部件时优先在对应的小文件里工作。

| 区域 | 部件源码 |
| --- | --- |
| 筑梦楼 | [楼层编排](zhumeng/layout.py) · [墙体和门窗](zhumeng/structure/) · [楼梯和盥洗区](zhumeng/services/) · [教室与办公室](zhumeng/interiors/) |
| 两翼教学楼 | [追梦楼](wings/zhuimeng.py) · [圆梦楼](wings/yuanmeng.py) · [共用构件](wings/components/) |
| 西门 | [保安亭](westgate/guardhouse/) · [校名轮廓与简模](westgate/lettering/) · [牌墙](westgate/plaques.py) |
| 北院 | [大屏](north/display.py) · [楼顶红字](north/inscription.py) · [地理园](north/garden.py) · [停车棚](north/shelter.py) · [连廊](north/bridge.py) |
| 操场与主席台 | [台口与檐顶](stadium/stage.py) · [双梯](stadium/stairs.py) · [侧楼](stadium/wings.py) · [沙坑与器械](stadium/grounds.py) |
| 精英大道和运动区 | [道路五金](stadium/drainage.py) · [篮架、篮板和篮网](stadium/hoops.py) · [体育馆外部细节](stadium/gym.py) |
| 南庭与角色 | [九龙池和双廊](south/) · [橘白猫](tabby/) · [步行人物](person/) |
| 共用网格 | [几何入口](geometry.py) · [材质、组批和倒角](meshkit/) |

本目录的 Python 脚本生成 Blender 工程。修改公共几何或布局后可以在本地重建。网页从同一次构建读取几何与碰撞数据。

## 重建

安装 Blender，进入仓库根目录。macOS 默认查找 `/Applications/Blender.app`，其他位置可将环境变量 `BLENDER_BIN` 设为 Blender 可执行文件的完整路径，也可以将 `blender` 加入 PATH。测试版本为 Blender 5.3.1。

```sh
node tools/model.mjs
node --test tests/*.mjs
node build.mjs
```

运行前将手工编辑的工程另存。默认构建三栋楼、西门、北院、南庭、操场和步行角色。如只调两栋，运行 `node tools/model.mjs zhuimeng yuanmeng`。每个名称对应一组工程、GLB 与清单，下面以筑梦楼为例。

| 文件 | 用途 |
| --- | --- |
| `modeling/build/zhumeng.blend` | 本地可编辑工程，按四层和部件分集合。相同构件使用关联副本，可在编辑模式统一修改。若只改一间，先将网格设为单用户。 |
| `web/assets/zhumeng/manifest.json` | 楼层标高、房间相对位置和分组名。 |
| `web/assets/zhumeng/<分组>/<分组>.glb` | 网格、顶点色、法线和重复实例。主材质由网页按网格名赋予。 |
| `web/assets/zhumeng/<分组>/manifest.json` | 该分组的放置、碰撞盒、字节数和摘要。随分组 GLB 一同更新。 |

三栋楼按[构件分组](meshkit/sections.py)导出。只改家具时运行 `node tools/model.mjs --parallel zhumeng zhuimeng yuanmeng --section=furniture`。单组导出不覆盖整栋工程或楼层索引。共用布局变化时去掉 `--section` 全量重建。见[并行分工](../docs/parallel.md#改已有部件)。

修改 .blend 的结果不会自动写回 Python 或清单。提交可复用的改动时同步修改生成脚本并重建。筑梦楼西门、南门的室外台阶与绿瓦檐仍由 [buildings.js](../web/outdoor/buildings.js) 绘制。近距离开门、陈设开关、板书与光照也在网页端完成。单独查看 Blender 时可在大纲视图关掉上层和屋面检查室内，打开隐藏的 90 集合可检查位置未定的办公室。

## 筑梦楼的坐标与构件

- 以筑梦楼西北角为局部原点，网页坐标 X 向东、Y 向上、Z 向南。导入 Blender 时映射成 `(x, -z, y)`。校园锚点取自 [sitePlan.build](../web/plan.js)。
- 建筑外轮廓暂定 71 × 19.3 米，首层地面高 1.10 米，层高 3.72 米。走廊在局部 Z 的 8.0 至 11.3 米之间。这些数字只用于复原估算。
- [build.py](build.py) 调用[楼层编排](zhumeng/layout.py)，按楼层、南北排和开间决定各构件是否生成。房间局部 Z 从走廊指向外窗，北排整体绕竖轴转半圈。校方考场图中的留白不作为功能标注。
- [shell.py](zhumeng/shell.py) 控制门洞、墙体、屋面和材质分区。[study.py](zhumeng/study.py) 负责教室和办公室样件。[facilities.py](zhumeng/facilities.py) 负责两段楼梯与盥洗设施。修改课桌排距时同步调整 [桌椅阴影](../web/indoor/classroom/furniture-shadows.js)。
- [geometry.py](geometry.py) 汇总相同材质的网格。阻挡行走的实体使用 `solid=True` 或明确添加 `block`。灯管、门楣和高窗无需设置地面阻挡。
- [走廊隔墙](zhumeng/structure/hall_wall.py)由 `shell.room_frame` 生成。筑梦楼默认无窗，追梦楼、圆梦楼传入 `glazed_hall=True`。该参数仅控制教室一侧的窗。
- [追梦楼](wings/zhuimeng.py)和[圆梦楼](wings/yuanmeng.py)各层[外廊](wings/components/corridor.py)共用 1 米高的白瓷砖栏墙和圆管护栏。圆梦楼天井两端用 `along_x=False` 转向，东侧首层留出穿堂。改动时同步检查[墙面与墙顶分缝](../web/indoor/model/surface-finish.js)和[室外简模](../web/outdoor/architecture/open-gallery.js)。只改外廊时用 `node tools/model.mjs zhuimeng yuanmeng --parallel --section=corridor` 重建，再运行 `node --test tests/indoor-windows.mjs` 检查各层 GLB 的门窗、栏墙、管件、开口和碰撞。
- [教室](zhumeng/interiors/classroom.py)共享[课桌和弯管椅脚](zhumeng/interiors/desks.py)、[一体椅壳](zhumeng/interiors/seat_back.py)、窗帘与书本。墙裙、窗台和家具的[表面磨损](../web/indoor/model/age.js)使用校园共用噪声图，按楼层局部高度限制接触范围。外立面使用原梁柱、窗台及管道位置，具体窗型与漆色为示意。
- 教室门扇的玻璃和五金由 `classroom_door` 生成，外观[暂作示意](../docs/evidence/classroom.md)。调整锁板或玻璃压条时，同步更新 [表面着色](../web/indoor/model/surface-finish.js)中木纹材质的阴影范围，再运行 `node --test tests/indoor-light.mjs tests/indoor-clearance.mjs` 检查开间两端、玻璃封边和前后门通行。
- 教学楼读取扁平节点、未压缩三角形、顶点色、可选的 `TEXCOORD_0` 和常规实例变换。西门另有带内嵌贴图的材质路径。新格式需要同步加载器和测试。

## 教室模板与学习用品

三座楼共用[课堂照片与座位](../docs/evidence/classroom.md#课堂照片与座位)中的示意排法。修改后运行 `node tools/model.mjs --parallel zhumeng zhuimeng yuanmeng`，同步导出三栋楼的 GLB 和清单。单独查看 Blender 时能看到几何与底色，书封、题目、刻度和阴影在网页中绘制。

- [座位参数](zhumeng/interiors/settings.py) 的 `ROWS_X` 和 `DESK_PAIRS_Z` 控制七排、三组同桌的位置。书包伸出的部分计入每组的通行边界。座面用 `Builder.loft` 放样，椅背用 `Builder.cut_panel` 挤出并留出提手孔和竖槽。课桌位置改变时同步核对[座位镜头](../web/indoor/wing-map/room-view.js)和下方的碰撞范围。
- [stationery.py](zhumeng/interiors/stationery.py) 的 `ROWS` 从前往后、从走廊到外窗描述 42 个座位。以坐下的学生为准，`u` 向右，`v` 朝黑板，`h` 向上。将公开课保留的书本和笔放到 `desks.paper`，书包、垫板、书摞等放到 `desks.personal`，桌椅本体留在 `desks.matte`。
- [书页图集](../web/indoor/stationery/atlas.js) 的 `studyAtlas` 与 `patch` 共用左上角为原点的 2048 × 1536 图集。前两行每格 512 × 384，第三行为封面，底行含书脊、书口、练习本、挂钟数字、国旗和小卡。未印刷面保留零坐标。[桌面软影](../web/indoor/stationery/desk-shadows.js)按两组物品的几何投影分别写入红、绿通道。改高度或排距时同步核对 `drawDeskShade` 与 `shadeDeskTops`。
- 教室挂钟和两只音箱单独复用网格。`study.wall_equipment` 按房间的 Z 缩放量定位各自的中心，挂件本身按 `[sx, sy, sy]` 缩放，让表盘和扬声器在不同开间保持圆形。调整局部 Z 坐标 4.31、0.751、7.249 或安装高度时，同步修改 [挂件阴影](../web/indoor/classroom/shadow-atlas.js)。

运行 `node --test tests/indoor-equipment.mjs tests/indoor-kit.mjs tests/indoor-stationery.mjs tests/indoor-clearance.mjs` 复查桌沿、挂袋、提手孔、通道、挂件和机位。再从[窗边](http://127.0.0.1:4178/#desk)和[后排](http://127.0.0.1:4178/#openclass)比较陈设开关。

## 筑梦楼盥洗区

[盥洗区示意](../docs/evidence/hall.md)沿用考场图可定位的三四层端跨。[台盆](zhumeng/services/washbasin.py)中的 `basin_set` 生成一套盆、龙头与排水管。`Builder.loft` 依次连接等点数的圆角截面，平滑盆壁。装配脚本按 `BASIN_CENTERS` 在四间盥洗区复用同一套网格，碰撞仍由台面负责。更换台盆时先核对 `_vanity` 的开孔尺寸。

台面和墙面已有分缝，网页只对地面另加方砖纹理。调整盆间距或镜框时，同步校正 [盥洗区材质](../web/indoor/model/washroom-finish.js)中 `washroomFinish` 的接触阴影和镜面投影。用 `node tools/model.mjs zhumeng` 重建本楼，运行 `node --test tests/indoor-wash.mjs tests/walk.mjs tests/model.mjs` 核对留孔覆盖、排水口与出水嘴、台面通行和陈设开关。

[西门风化](../web/outdoor/west-gate/weather.js)按外露材质名选择，避免改变金字、校徽、校牌及玻璃。九龙池的[石材](../web/outdoor/south-pool/weather-stone.js)按池心水位和石面坡度着色，[漆柱](../web/outdoor/south-pool/weather-timber.js)与[地砖](../web/outdoor/south-pool/weather-paving.js)共用双廊柱距。调整池廊尺寸时同步检查水线、柱脚阴影和磨损位置。

## 室内可见性

[实例可见性](../web/indoor/model/instance-visibility.js)在楼内按每个实例的包围盒判断是否落在主相机视野中。走进教室后，`classroomEnclosures` 根据实际的旋转和缩放定位两面实墙、地板和天花板。朝走廊和外窗的两面始终当作整面开口，保留透过玻璃看到的其他楼层。靠近门槛时退出遮挡判断。透明材质保持原来的绘制顺序，水面倒影和太阳阴影仍读取全组实例。

刷新阴影和移动视点相邻发生时，实例顺序可能晚一帧传到显卡。主相机等 `instanceMatrix.onUpload` 确认当前版本后才缩短绘制范围。等待期间绘制整组，以免从旧顺序中截掉当前可见的墙面。

如果把教室的实墙改成有门窗的隔墙、楼板开洞，或加入朝向不沿南北轴的教室，先让这些开间跳过遮挡判断，再按新几何调整 `classroomEnclosures`。用 `node --test tests/indoor-visibility.mjs` 检查侧墙、门窗视线、换层和退出时的实例恢复。碰撞与室内地图始终使用完整清单。

## 追梦楼与圆梦楼

[装配脚本](wing_build.py) 与 [分区定义](wings/layout.py) 生成 `zhuimeng`（追梦楼）和 `yuanmeng`（圆梦楼）。注意区分 `zhumeng`（筑梦楼）和 `zhuimeng`（追梦楼）。

- 两楼的原点都是楼体西北角，分别取 [sitePlan](../web/plan.js) 的 `chase` 与 `yuanN`。估计外轮廓为 72.15 × 14.4 米和 58.25 × 33.7 米。估计首层标高 0.53 米，层高 3.82 米。门厅的挑檐、台阶、标识由网页 [corner-entries.js](../web/outdoor/corner-entries.js) 绘制。
- [分区](wings/layout.py) 里的 `zones` 同时驱动网格装配、室内地图和可走区域。`rect` 为西、北、东、南四条边，楼层从 0 开始计数。对齐 [追梦楼分区](../docs/evidence/zhuimeng.md) 和 [圆梦楼分区](../docs/evidence/yuanmeng.md) 后再调整通道。把考场作普通教室只用于示意。
- [门厅和栏板构件](wings/shapes.py) 与筑梦楼共用教室模板。清单的每个实例先记 `[x,y,z,朝向]`，可选尾部三项为 X、Y、Z 方向缩放量。改变尺寸时，网页里的门洞碰撞、桌椅和板书必须一起变换。
- 校方考场图只确认电梯和卫生间的相对位置。门套、按钮、百叶、把手和材质均为示意。模型只做到门外，按钮没有运行状态。换层用平面图上方的楼层按钮。
- `lift` 和 `wc` 各自以分区南边中点为原点，局部正 Z 朝走廊。四层复用门面网格，门后实墙留在楼层结构里。改门面时一并核对凸出的部件和碰撞框。[射线检查](../tests/indoor-light.mjs) 会从正面和斜面查看门缝，并核对按钮、把手的净空。
- 校方照片能定位两组转角入口，楼内各段连接方式仍待核实。模型暂按西侧各层连通、东侧上层连通处理圆梦楼。一层从大道进入天井的室外通道留空。若有新资料可修改具体楼层的分区、栏板、楼板与墙体。

## 复核

先看 [平面图解读](../docs/evidence/classroom.md) 和 [楼梯、卫生间取证](../docs/evidence/hall.md)。再从东门走到西门，从南门走到门厅，测试两处楼梯的折返。对照教室的前后门，确认关闭陈设后碰撞也消失。楼梯步行高度由踏步包络线计算，模型保留可见台阶。

从两座转角门厅的北面进入，分别向大道走出，再反向进入。沿追梦楼南廊走到东端，在圆梦楼一层由北翼绕天井走到南翼。检查点图换位、关闭陈设、换层、门扇和栏板边界。[两楼自动测试](../tests/wings.mjs) 会逐层核对房间可达性。

## 步行角色

[人物模型和动作](person/README.md)使用单独的本机母版，不随全校自动重建。下方的橘白猫仍可通过 `?avatar=cat` 选择。

[橘白猫](cat_build.py) 单独用 `node tools/model.mjs cat` 构建，生成可编辑的 `modeling/build/cat.blend` 与网页用的 `web/assets/cat/`。角色随步行者移动，不放入校区静态总装。用模型部件的局部原点控制步态，朝 Blender +Y 行进，导出后朝 Three.js −Z。角色脚下沿用室内楼层和室外台阶标高，第三人称镜头单独检测遮挡。检查时重点看四脚着地、贴墙收镜、楼梯和切换人称后位置是否保持。

## 西门

用 `node tools/model.mjs westgate` 单独重建。西门沿用教学楼的米制和构建入口。[装配脚本](westgate_build.py) 生成可编辑的 `modeling/build/westgate.blend`，以及 [网页模型及清单](../web/assets/westgate/)。三个教学楼的文件保持独立。西门在 Blender 4.5.9 LTS 验证过。公开版直接载入[牌匾与徽章网格](westgate/plaques.npz)，无需系统字体或旧工程。网格缺失时构建失败，避免用通用字体覆盖题字。

- 从校外正对西门朝东看，北侧即左侧是保安亭，南侧是校名墙。外墙接原围墙北端 Z = −21、南端 Z = 19.66。旧工程放样坐标保留在 [kit.py](westgate/kit.py)，由装配脚本换算为校园绝对坐标。门亭平面约 4.88 × 7.27 米、檐口约 2.82 米，均为估计。仅替换门区，保留原项目西桥及道路高程。
- 旧工程 LCYZ 本地照片 P05、P06 和校门近照用于观察。[窗门、室内和上层围护](westgate/guardhouse/)、[瓦垄](westgate/pantiles.py)、[伸缩门](westgate/gate_trim.py)、[梁枋](westgate/rafters.py)、[牌匾](westgate/plaques.py) 分开修改。程序生成的颜色、法线、粗糙度贴图打包进工程和 GLB。贴图源见 [finishes.py](westgate/finishes.py) 和 [ware.py](westgate/ware.py)。
- 已确认西窗可透视、值班室入口在南面靠西窗、上层柱间有格栅或网、清华金牌挂在西墙上排。校名采用新提供的带校徽照片版本“山東省聊城第一中學”。25 块牌的具体内容、列位、网格形式、桌椅、外墙分段与年代仍待核实。网页模型收录经确认可用于本项目的校徽与题字几何，原照片、标识图片和字体文件留在本机。
- [九字轮廓](westgate/name_paths.py) 以 4165 × 1874 的西门照片为准。参照[正风毛笔](https://github.com/max32002/masafont)和[莫大毛笔](https://github.com/max32002/bakudaifont)的繁体写法核对部件，轮廓按照片逐笔绘制，不依赖字体文件。保留较小的“山”、“東”贯穿日部的竖、增补的“省”、“聊”的卯部和“學”的交叉笔画。“城”的土旁横提合写，收窄与成部相连的笔画，保留两道斜缝和向左回锋的内钩。“第”的竹头左低右高，弓部圆转，横折间留白。两字在[近景金字](westgate/school_name.py)中减小正面法线偏转，保留折边反光，交叠处不再逐笔隆起。远景沿用同一轮廓。旧照片的八字版保留在版本历史里。
- [金字脚本](westgate/school_name.py) 以校徽中心和砖缝校正整行透视，将重叠笔画合并，再做倒角和铜边。校徽在北端，正面向东看位于首字左侧。按图估计徽章直径约 0.89 米、字面突出墙体约 4 厘米。字距、被反光遮住的连笔及厚度都未经实测。对照照片只保存在本机，仓库根目录的 `images/` 已忽略。
- 公开构建同步生成[远景校徽与字面](../web/outdoor/west-letters.js)。[精模测试](../tests/westgate.mjs)和[室外测试](../tests/outdoor.mjs)共用[笔画取样点](../tests/support/inscription.mjs)。改动墙位或字距时，复核[聊的右钩](http://127.0.0.1:4178/#look=-48.33,1.61,8.96,-47.05,1.61,8.96,0,0)和[城、第同框](http://127.0.0.1:4178/#look=-48.89,1.67,10.28,-47.05,1.62,10.28,0,0)。通过 [全墙](http://127.0.0.1:4178/#plaques)、[清华金牌](http://127.0.0.1:4178/#tsinghua)和[校名墙](http://127.0.0.1:4178/#schoolwall) 核对公开模型。
- [总图](../web/plan.js) 的 `westGatePlan` 供加载前的碰撞、地图和简模共用。改尺寸后同步清单和总图，并检查柱脚、门轮和花台。[加载器](../web/outdoor/west-gate/loader.js) 与三栋楼共用 `loadModelData`。GLB 使用 WebP、线性顶点色和米制 UV。走近约 165 米时请求资源，进入 136 米内显示精模，退至 150 米外切回简模。失败时保留简模，通行边界不变。
- 运行 `node --test tests/westgate.mjs tests/outdoor.mjs tests/offline.mjs`，再按[机位](../docs/tour.md#西门近景)复查。需要离线单页时运行 `node build.mjs`。提交时同步源文件、GLB 和清单，保留 [素材登记](../docs/assets/catalog.json) 里的许可待核项。

### 西门本机题字版

普通构建从仓库内的网格重建。需要从旧工程独立重建对照样本时，先设置 `BLENDER_BIN`。有三座教学楼工程时可依次执行下列命令。预览命令会占用当前终端。

```powershell
node tools/model.mjs westgate --local --assemble
node build.mjs --local
node tools/preview.mjs --local
```

- [本机素材读取](westgate/local_art.py) 默认从项目同级的 `LCYZ_old/Art/Blender` 取材，或通过当前进程的 `LCYZ_ART` 指定该文件夹。在 `titles/sources.json` 核对 25 所高校，从 `WestGate.generated.blend` 读取 `12_Lettering` 和 `12_Awards`，从 `WestGate.art.blend` 的 `90_Artist` 只读校徽，排除旧校名笔画和与亭上梁枋重复的装饰。仅追加读取局部网格，旧工程不写回。若改动旧源高校牌匾，需先在旧工程重新生成该库。选用本机版而缺少原件时应停止构建并报错。
- 两条流程共享被 Git 忽略的 `modeling/build/westgate.blend` 和 `campus.blend`，以最后一次 Blender 重建为准。建议手工改动另存。仅本机版写入 `modeling/build/local/`，不覆盖通用网页文件。本机离线页为 `output/西门题字本机审阅.html`，只在本机打开。保留本机工程、原件及审阅页在发布目录之外。
- [清华金牌特写](http://127.0.0.1:5188/#tsinghua) · [全墙](http://127.0.0.1:5188/#plaques) · [校名墙](http://127.0.0.1:5188/#schoolwall)。以校徽内孔、各校题字笔画、清华年份和西北工业大学红底金字为重点。核对公开版与本机版的牌面和徽章是否一致。
- `tools/preview.mjs` 仅监听本机，普通预览默认 4178，`--local` 默认 5188。可用 `--port=端口号` 改端口。浏览器支持时用 Brotli 无损压缩传输，加载后恢复原始 GLB。[Pages 打包](../tools/deploy/README.md#模型压缩)自带压缩副本和解码器。切回远景隐藏精模，保留已加载资源供返回时使用。

只在旧工程的题字或校徽改动后更新网格。下面的命令从空场景开始，在本机生成待核对的 `modeling/build/local/plaques.npz`。

```powershell
& $env:BLENDER_BIN --background --factory-startup --python-exit-code 1 --python modeling/westgate/local_art.py
```

文件仅含牌面、题字、徽章的局部顶点、明暗和面索引。核实来源和展示范围后再替换 `modeling/westgate/plaques.npz`，更新[素材清单](../docs/assets/catalog.json)的摘要，运行 `node tools/model.mjs westgate --assemble`。使用相同版本的 Blender 比对公开版与本机对照版的 GLB，勿复制对照版清单。

## 南庭九龙池

[南庭建模脚本](south_build.py) 由 `node tools/model.mjs south` 单独重建，生成 `modeling/build/south.blend` 和 `web/assets/south/` 下的 GLB 与清单。在 Blender 4.5.9 LTS 验证。石雕、瓦坡等重复构件共用网格。石面和天鹅烘入局部遮蔽。网页在[精模材质](../web/outdoor/south-pool/materials.js)中添加积尘、雨痕、日晒褪色及水线，水面沿用实时反射。资源只含几何、法线与顶点色，程序纹理按空间坐标采样。

- 原点在池心，场地定位见 [southPool](../web/plan.js)。脚本按东、南、高放样，写入 Blender 时南轴取负。直廊轴线在池心东西两侧各约 6.82 米，廊基高约 0.29 米，池沿高约 0.52 米。尺寸、石背、木构做法和风化程度依据照片估计。
- 近景参考中，池沿两侧各有六座天鹅石雕，成组睡莲之间留水面。提示牌的字迹无法辨认，暂留空。旧园花坛与藤架不用于推定新园布局。
- 核对[九龙池简模、碰撞与踏面高度](../web/outdoor/south-pool.js)及[实机机位](../docs/tour.md#南庭九龙池)。两廊可纵向步行，从柱间过道横穿到池边，东廊出口外保留长椅。调整尺寸后运行 `node --test tests/south.mjs tests/outdoor.mjs`。

## 前庭、地理园、停车棚和跨街连廊

以 P01、《回忆聊城一中》00:30、00:39、02:02 为依据。前庭大屏息屏，花盆环绕单柱。按校友确认，楼顶为“山东省聊城第一中学”九个红字，花台不放宝塔及临时立牌。连廊北面保留校训，南面上檐留空。大屏位置和尺度、支架、亭廊接头、布线及风化程度按画面估计。红楼只复原临路侧。用 [共用定位](../web/plan/north.js) 约束 Blender 构件、室外材质和步行碰撞。验收时从西门检查遮挡，沿两侧绕至门厅，再核对木廊一周、棚下通道和两面玻璃的反射。

运行 `node tools/model.mjs north --assemble` 重建 `modeling/build/north.blend`、[网页模型与清单](../web/assets/north/)并刷新总装。[楼顶字形](north/school.npz)只含九字三角面。原字重建无需字体，改字时把环境变量 `NORTH_SIGN_FONT` 指向 Noto Sans SC Bold 字体文件再导出。各部位的[风化材质](../web/finish/north.js)按木纹方向、窗下雨痕、墙脚潮气和金属接缝分别控制。运行 `node --test tests/north.mjs tests/outdoor/north.mjs` 后从[四处机位](../docs/tour.md#北院四处近景)看实景。

## 操场与主席台

用 `node tools/model.mjs stadium` 单独生成 [主席台模型与清单](../web/assets/stadium/) 和本机 `modeling/build/stadium.blend`。生成入口在 [stadium_build.py](stadium_build.py)，与南庭共用截面网格、顶点色与短距离遮蔽工具。总图中的 [stadiumPlan](../web/plan/sports.js) 以两梯北沿中点为原点，正 X 向东，网页正 Z 向南，Blender 里转成负 Y。台高 3.06 米、每侧 18 级、跳远区及单杠位置均按影像估算。台面净深按使用者反馈暂取 13.55 米，梯脚与跑道外缘相距约 6.3 米。只调整南侧两个既有控制点之间的围墙折线，为台后留出通行空间。地面步行沿踏步中心插值，两翼室内暂不开放。

[上方条屏与台内画面](../web/outdoor/sports/stand-art.js) 在浏览器绘制，包含原创运动员、山峦和跑道。按[室外材质](../web/outdoor/sports/stand-weather.js)分别处理墙脚潮斑、檐下水迹、石阶磨耗和金属锈蚀。[田径场表面](../web/outdoor/sports/track-surface.js)在原有分道位置添加磨损、排水槽与散沙。切换白模可核对结构。改动后运行 `node --test tests/outdoor/stadium.mjs tests/stadium.mjs`，并从[操场机位](../docs/tour.md#操场与主席台)双向登台。

### 精英大道、体育馆与篮球场

运动区复用 `stadium` 模型包。六块球场共享篮架网格，每架以底座为原点，朝场内安装。立柱、底座、篮板与圈心共用 [hoopHardware](../web/plan/sports.js) 的偏移，外部碰撞保留在[远景篮架](../web/outdoor/sports/hoop.js)。另含道路雨水箅、井盖、体育馆扶手、百叶、雨棚底灯和雨水管。主墙和窗格仍由[场馆入口](../web/outdoor/architecture/gym-entrances.js)生成。清单与坐标不符或下载失败时保留简模。

照片 19、23 与航拍 03:37、05:09 用于核对路面、场馆轮廓和色带。护套样式、篮圈高度、路边橱窗、排水口和管线细节为示意。调整后执行 `node tools/model.mjs stadium --assemble` 和 `node --test tests/stadium.mjs tests/outdoor/gym.mjs tests/outdoor/courts.mjs tests/outdoor/build-lane.mjs`。从[步行机位](../docs/tour.md#精英大道与体育馆)检查篮圈方向、近远切换和玻璃反射。

## 校园总装

先保留手工编辑的副本。需要从零生成时运行 `node tools/model.mjs`，再运行 `node tools/model.mjs --assemble`。其余工程已齐时，可运行 `node tools/model.mjs stadium --assemble`，只重建操场后刷新总装。

[总装脚本](assemble.py) 将七份本地工程的可见根集合相对链接到 `modeling/build/campus.blend`。三栋楼的位置取自网页 `sitePlan`，分别对应 build、chase、yuanN，转换为 Blender 的 (X, −Z, 0)。西门和北院按原点直接链接，南庭按池心定位，主席台按双梯北沿中点定位。打开总装核对位置，到各自工程修改构件。新增、删除或改名顶层集合后重新运行总装命令。移动时八个文件应放在同一个目录内。此总装用来核对七项 Blender 资产，网页生成的道路、桥、其余园景和导航仍在浏览器查看。
