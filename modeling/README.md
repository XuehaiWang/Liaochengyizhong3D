# 双街老校区教学楼建模

本目录的 Python 脚本生成 Blender 工程。修改公共几何或布局后可以在本地重建。网页从同一次构建读取几何与碰撞数据。

## 重建

安装 Blender，进入仓库根目录。macOS 默认查找 `/Applications/Blender.app`，其他位置可将环境变量 `BLENDER_BIN` 设为 Blender 可执行文件的完整路径，也可以将 `blender` 加入 PATH。测试版本为 Blender 5.3.1。

```sh
node tools/model.mjs
node --test tests/*.mjs
node build.mjs
```

运行前将手工编辑的工程另存。默认构建三栋楼。如只调两栋，运行 `node tools/model.mjs zhuimeng yuanmeng`。每个名称对应一组工程、GLB 与清单，下面以筑梦楼为例。

| 文件 | 用途 |
| --- | --- |
| `modeling/build/zhumeng.blend` | 本地可编辑工程，按四层和部件分集合。相同构件使用关联副本，可在编辑模式统一修改。若只改一间，先将网格设为单用户。 |
| `web/assets/zhumeng/zhumeng.glb` | 网页模型，包含顶点色、法线和重复实例。主材质由网页按网格名赋予。 |
| `web/assets/zhumeng/manifest.json` | 米制标高、房间相对位置、构件实例、碰撞盒和 GLB 摘要。与 GLB 一同更新。 |

修改 .blend 的结果不会自动写回 Python 或清单。提交可复用的改动时同步修改生成脚本并重建。西门、南门的室外台阶与绿瓦檐仍由 [buildings.js](../web/outdoor/buildings.js) 绘制。近距离开门、陈设开关、板书与光照也在网页端完成。单独查看 Blender 时可在大纲视图关掉上层和屋面检查室内，打开隐藏的 90 集合可检查位置未定的办公室。

## 筑梦楼的坐标与构件

- 以筑梦楼西北角为局部原点，网页坐标 X 向东、Y 向上、Z 向南。导入 Blender 时映射成 `(x, -z, y)`。校园锚点取自 [sitePlan.build](../web/plan.js)。
- 建筑外轮廓暂定 71 × 19.3 米，首层地面高 1.10 米，层高 3.72 米。走廊在局部 Z 的 8.0 至 11.3 米之间。这些数字只用于复原估算。
- [build.py](build.py) 按楼层、南北排和开间决定各构件是否生成。房间局部 Z 从走廊指向外窗，北排整体绕竖轴转半圈。校方考场图中的留白不作为功能标注。
- [shell.py](zhumeng/shell.py) 控制门洞、墙体、屋面和材质分区。[study.py](zhumeng/study.py) 负责教室和办公室样件。[facilities.py](zhumeng/facilities.py) 负责两段楼梯与盥洗设施。修改课桌排距时同步调整 [classroom.js](../web/indoor/classroom.js) 里的投影。
- [geometry.py](geometry.py) 汇总相同材质的网格。阻挡行走的实体使用 `solid=True` 或明确添加 `block`。灯管、门楣和高窗无需设置地面阻挡。
- 三栋楼都调用 `shell.room_frame`。教室门扇的玻璃和五金由 `classroom_door` 生成，外观[暂作示意](../docs/evidence/classroom.md)。调整锁板或玻璃压条时，同步更新 [model.js](../web/indoor/model.js) 中木纹材质的阴影范围，再运行 `node --test tests/indoor-light.mjs tests/indoor-clearance.mjs` 检查开间两端、玻璃封边和前后门通行。
- 浏览器的加载器只读取本项目导出的扁平节点、未压缩三角形、顶点色和常规实例变换。若引入骨骼、贴图或压缩格式，请一起调整加载器和测试。

教室挂钟和两只音箱单独复用网格。`study.wall_equipment` 按房间的 Z 缩放量定位各自的中心，挂件本身按 `[sx, sy, sy]` 缩放，让表盘和扬声器在不同开间保持圆形。调整局部 Z 坐标 6.52、0.751、7.249 或安装高度时，同步修改 [classroom.js](../web/indoor/classroom.js) 的挂件阴影。运行 `node --test tests/indoor-equipment.mjs tests/indoor-kit.mjs` 检查各楼安装方向、尺寸和陈设开关。

## 筑梦楼盥洗区

[盥洗区示意](../docs/evidence/hall.md)沿用考场图可定位的三四层端跨。[facilities.py](zhumeng/facilities.py) 中的 `basin_set` 生成一套盆、龙头与排水管。`Builder.loft` 依次连接等点数的圆角截面，平滑盆壁。装配脚本按 `BASIN_CENTERS` 在四间盥洗区复用同一套网格，碰撞仍由台面负责。更换台盆时先核对 `_vanity` 的开孔尺寸。

台面和墙面已有分缝，网页只对地面另加方砖纹理。调整盆间距或镜框时，同步校正 [model.js](../web/indoor/model.js) 中 `washroomFinish` 的接触阴影和镜面投影。用 `node tools/model.mjs zhumeng` 重建本楼，运行 `node --test tests/indoor-wash.mjs tests/walk.mjs tests/model.mjs` 核对留孔覆盖、排水口与出水嘴、台面通行和陈设开关。

## 室内可见性

[model.js](../web/indoor/model.js) 在楼内按每个实例的包围盒判断是否落在主相机视野中。走进教室后，`classroomEnclosures` 根据实际的旋转和缩放定位两面实墙、地板和天花板。朝走廊和外窗的两面始终当作整面开口，保留透过玻璃看到的其他楼层。靠近门槛时退出遮挡判断。透明材质保持原来的绘制顺序，水面倒影和太阳阴影仍读取全组实例。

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
