# 第三人称人物

网页使用轻量模型、动作和重建脚本，母版与设定图留在本机的 `output/`。重建时用安装版 Blender 在后台打开已确认的第四版，只读原场景，脚本输出独立的网页模型与清单。网页按现有模型接口按需请求，第一人称起步不应读人物资源。

- 按部位保留不同网格精度，面部、手掌与鞋保留细网格。胸腹和两袖使用[衣料减面](garment.py)，先合并母版贴图接缝的重合点，再按曲面折叠边，避免把领口、门襟和袖边的两层布焊在一起。按发根方向拟合发型外廓，抽取少量原发束轮廓。使用母版的预览顶点色，不打包原始照片或 4K 贴图。
- 脚下位置由现有移动和跳跃物理决定，骨骼只控制姿态。用相同场景核验移动、转向、起跳、二段跳、落地和空击，检查首次加载量、室内镜头和拖动互斥。

## 本机试玩

进入西门按 V。人物行走、前后左右移动、跑步、冲刺、上楼、跳跃和下落沿用校园碰撞。鼠标锁定后的左键、拖动模式下的轻点、J 和触屏「出拳」只在人物第三人称触发空击。挥拳不判命中，不产生伤害。人物由 [动作](../../web/person/motion.js)、[组合拳](../../web/person/boxing.js) 和 [跟随相机](../../web/walk-view/follow.js) 共同驱动。移动时人物转向碰撞处理后的实际行进方向，按 S 可面朝镜头跑来，松键保持最后朝向。站定转动镜头可以看到正脸。

第一人称进入时不下载人物。第四版母版 378,078,815 字节，保留 72,482 根毛发及眉须、四个表情和原贴图。网页版本保留 548 条轮廓引导线、61,051 顶点、116,516 个三角面和 16 个关节。预览色存入顶点，法线每轴使用有符号 8 位数表示。实测 GLB 2,656,896 字节，发布格式的 Brotli 包为 1,470,073 字节。采用跟随视角的观看距离，极近特写仍使用本机母版。当前没有移植表情和单指关节，握拳使用整体形态键。

[贴墙避让](../../web/person/walls.js)与肩滚共用按骨骼提取的轮廓点。测试贴墙、跑跳和出拳时，对最终姿势检查整个蒙皮网格，避免只测人物中心。离线导出不接入场景的墙体查询。

### 跳跃与肩滚

[空中动作](../../web/person/air.js)随脚底高度和竖向速度连续变化。第一次蹬伸带动对侧手臂，二次起跳换领腿、收膝并转肩，下落时伸脚。平地冲刺和二段跳落地屈膝缓冲，只有确实越过球门或地面净落差达到 3 米时才检查是否能肩滚。[落地控制](../../web/walk-view/landing.js)负责是否允许向前滚动，[肩滚](../../web/person/roll.js)按 13 个关键姿态插值，用蒙皮后的手掌、背部和脚等表面点对齐地面。模型或骨骼变更后重新核对动作覆盖的宽度、前后距离和接地点。

## 重建网页模型

在项目根目录运行，先保留另行编辑的网页模型。只需本机 Blender 4.5 和已确认的第四版工程，不调用付费接口。

```powershell
$blender = 'D:\Soft\blender\blender.exe'
$portrait = 'output/characters/li-rongjun-multiview/portrait-detail/LiRongjun.blend'
& $blender -b --factory-startup --disable-autoexec $portrait --python-exit-code 1 --python modeling/person/export.py
node --test tests/person.mjs tests/walk-view.mjs tests/offline.mjs
```

[骨架和权重](rig.py)按这一版站姿定义。调整肩宽、袖口或手型后，应复查手指是否粘住裤缝，左右脚移动时是否接地。楼梯采样不改变玩家楼层。

## 取出可编辑动作

以下命令会更新本机 `output/characters/person-motion/` 的 Walker.glb、timeline.json 和 Walker.blend。个人编辑请先另存。重新导出动作只需要已有网页模型。

```powershell
node modeling/person/bake.mjs
& 'D:\Soft\blender\blender.exe' -b --factory-startup --disable-autoexec --python-exit-code 1 --python modeling/person/scene.py
```

打开 Walker.blend，鼠标放在三维视图内，按空格播放。时间轴从第 0 帧开始，30 帧每秒，标记分别指向 13 段动作。导出时使用 `inPlace` 固定身体朝向，独立保留后退和左右移步的原地动作，以及跳跃和下落的高度。取景相机随骨盆上下运动。小键盘 0 可退出取景。若要编辑，先在右上角展开场景，显示 Armature，再到动作编辑器中选择相应片段。装入其他工程时优先导入 Walker.glb，只含人物、蒙皮、握拳形态键和动作，不带预览相机。不要把这个交换文件放入 web/。

只想查看跳跃时，可另存到 `output/characters/person-jump/`，打开后从「起跳落地」开始播放，后面依次是「二段跳」「腾跃接肩滚」。Blender 将肩滚固定接在演示片段中，便于逐帧检查。游戏内的触发条件和实际前进由网页控制。

```powershell
node modeling/person/bake.mjs --jump
& 'D:\Soft\blender\blender.exe' -b --factory-startup --disable-autoexec --python-exit-code 1 --python modeling/person/scene.py -- --jump
```
