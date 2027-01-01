# 第三人称人物

网页使用轻量模型、动作和重建脚本，母版与设定图留在本机的 `output/`。重建时用安装版 Blender 在后台打开已确认的第四版，只读原场景，脚本输出独立的网页模型与清单。网页按现有模型接口按需请求，旁观起步不加载角色资源，切换至第一人称才加载[独立的三维手臂](../../web/walk-view/forearms.bin)，不读取人物全身模型。

- 按部位保留不同网格精度，面部、手掌与鞋保留细网格。胸腹和两袖使用[衣料减面](garment.py)，先合并母版贴图接缝的重合点，再按曲面折叠边，避免把领口、门襟和袖边的两层布焊在一起。按发根方向拟合发型外廓，抽取少量原发束轮廓。使用母版的预览顶点色，不打包原始照片或 4K 贴图。
- 脚下位置由现有移动和跳跃物理决定，骨骼只控制姿态。用相同场景核验移动、转向、起跳、二段跳、落地和空击，检查首次加载量、室内镜头和拖动互斥。

## 本机试玩

进入西门按 V。人物行走、前后左右移动、跑步、冲刺、上楼、跳跃和下落沿用校园碰撞。鼠标锁定后的左键、拖动模式下的轻点、J 和触屏「出拳」在第一人称和人物第三人称下触发出拳。两种视角共用出拳时机，近距离接触墙面时[投影短时裂痕](../../web/walk-view/impact.js)，不产生伤害。从第三人称再按 V 显示第一人称双手，再按一次回到旁观，隐藏人物与双手。人物由 [动作](../../web/person/motion.js)、[组合拳](../../web/person/boxing.js) 和 [跟随相机](../../web/walk-view/follow.js) 共同驱动。移动时人物转向碰撞处理后的实际行进方向，按 S 可面朝镜头跑来，松键保持最后朝向。站定转动镜头可以看到正脸。

第一人称进入时不下载人物。第四版母版 378,078,815 字节，保留 72,482 根毛发及眉须、四个表情和原贴图。网页版本保留 548 条轮廓引导线、61,051 顶点、116,516 个三角面和 16 个关节。预览色存入顶点，法线每轴使用有符号 8 位数表示。实测 GLB 2,656,896 字节，发布格式的 Brotli 包为 1,470,073 字节。采用跟随视角的观看距离，极近特写仍使用本机母版。当前没有移植表情和单指关节，握拳使用整体形态键。

[贴墙避让](../../web/person/walls.js)与肩滚共用按骨骼提取的轮廓点。测试贴墙、跑跳和出拳时，对最终姿势检查整个蒙皮网格，避免只测人物中心。离线导出不接入场景的墙体查询。

### 跳跃与肩滚

[空中动作](../../web/person/air.js)随脚底高度和竖向速度连续变化。第一次蹬伸带动对侧手臂，二次起跳换领腿、收膝并转肩，下落时伸脚。平地冲刺和二段跳落地屈膝缓冲，只有确实越过球门或地面净落差达到 3 米时才检查是否能肩滚。[落地控制](../../web/walk-view/landing.js)负责是否允许向前滚动，[肩滚](../../web/person/roll.js)按 13 个关键姿态插值，用蒙皮后的手掌、背部和脚等表面点对齐地面。模型或骨骼变更后重新核对动作覆盖的宽度、前后距离和接地点。

## 第一人称手臂

近景用一套网格、两套独立的 18 关节骨架。每只手有 15 个指节，前臂、腕部和上臂各一个关节。全身模型的整体握拳形态键仅供第三人称使用。

第一人称握拳时，四指分别卷向掌心，拇指两节共约 47.5 毫米，指腹斜贴在食指和中指外侧。重建时同时调整骨节长度、指腹厚度和虎口形状。用 `node --test tests/first-person-arms.mjs` 检查指腹接触、肘腕连接与移动轨迹。对照掌侧、拇指侧和游戏镜头，检查闲置、护手和击打时的姿势。

- [构建脚本](forearms.py) 从 MakeHuman 的右臂取网格和权重，补到上臂，按本机人物母版的手臂颜色校准肤色。使用 [网页骨架](../../web/walk-view/arm-rig.js) 和 [离线采样器](arm-bind.mjs) 生成半握与握紧两种姿态，再在 Blender 中计算遮蔽。改动握拳曲线或关节坐标后需重新烘焙。
- [步态](../../web/walk-view/arm-stride.js) 使用碰撞后的实际位移，分开处理前进、后退、横移与急停。肩先转、肘跟随，腕部沿视线小幅伸缩，保持拳峰在屏幕上的高度稳定。验收时分别量取横竖屏的拳峰轨迹，检查停步、贴墙、跑跳和出拳过渡。[动作](../../web/walk-view/arm-motion.js) 根据肩腕距离反求肘部位置，三次连击共用现有接触时机。[皮肤与灯光](../../web/walk-view/arm-skin.js) 使用手臂纹理、随手指弯曲变化的遮蔽与校园阴影。近景相机独立清深度，贴墙时根据周围实体收臂，不改变通行碰撞。
- 只在重建时需要 Blender 4.5、Node.js 和本机母版。将 [base.obj](https://raw.githubusercontent.com/makehumancommunity/makehuman/master/makehuman/data/3dobjs/base.obj)、[default_weights.mhw](https://raw.githubusercontent.com/makehumancommunity/makehuman/master/makehuman/data/rigs/default_weights.mhw) 与 [CC0 系统包](https://files.makehumancommunity.org/asset_packs/makehuman_system_assets/makehuman_system_assets_cc0.zip) 中的 `skins/middleage_asian_male/middleage_lightskinned_male_diffuse2.png` 三个文件直接放在同一个输入目录下。脚本核对输入摘要，重建 `web/walk-view/forearms.bin`。日常调试和发布只使用成品。

```powershell
& 'D:/Soft/blender/blender.exe' -b --factory-startup --disable-autoexec output/characters/li-rongjun-multiview/portrait-detail/LiRongjun.blend --python-exit-code 1 --python modeling/person/forearms.py -- output/landing-motion/hand-work
```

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
