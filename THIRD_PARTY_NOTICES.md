# 第三方来源与使用范围

项目参考了多个年份的资料。下表区分网页实际分发的内容和只用于对照的原件。详细链接、文件范围及待核事项见[素材清单](docs/assets/catalog.json)。

## 随网页提供

| 内容 | 出处和处理 |
| --- | --- |
| Three.js r160 | Copyright © 2010-2023 three.js authors。[Three.js](https://threejs.org/) 的本地副本位于 `web/vendor/three.min.js`，按 [MIT 许可全文](web/vendor/THREE-LICENSE.txt) 保留声明。构建离线页时也嵌入该声明。 |
| Brotli 解码器 | [brotli-dec-wasm 2.3.2](https://www.npmjs.com/package/brotli-dec-wasm/v/2.3.2)，Copyright (c) 2026 Yulong Ming。发布站点使用包内的 JS 和 WebAssembly，附 [MIT 许可全文](web/vendor/brotli/LICENSE-MIT.txt)。 |
| 第一人称手臂 | 取自 [MakeHuman 核心网格、权重及系统材质](https://static.makehumancommunity.org/mpfb/faq/build_other_chargen.html)，由 MakeHuman Community、Data Collection AB、Joel Palmius、Jonas Hauquier 等按 [CC0](https://creativecommons.org/publicdomain/zero/1.0/) 提供。项目仅使用手臂部分，另行调整比例、骨骼、肤色和烘焙数据。[重建说明](modeling/person/README.md#第一人称手臂) |
| 校园外缘 | © OpenStreetMap contributors。[way 604218730](https://www.openstreetmap.org/way/604218730) 经简化、坐标变换后用于 `web/outdoor/campus.js` 中的 `campus`。原数据按 [ODbL](https://www.openstreetmap.org/copyright) 提供。网页保留署名，公开前还需复核数据共享范围。 |

## 本地校对

- [Esri World Imagery](https://services.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer) 影像署名为 Esri, Vantor, Earthstar Geographics, and the GIS User Community。仅在本地比较屋顶轮廓、楼间开口和操场位置。公开前还需复核依据影像估算的参数及其使用条件。
- [《回忆聊城一中》](https://www.bilibili.com/video/BV1FK41157hf/) 用于核对校门、园景、玻璃连廊及东侧车棚。校友提供的车棚截图对应约 02:02。
- [聊城一中航拍](https://www.bilibili.com/video/BV1UK4y1H7Cj/) 与[运动会视频](https://www.bilibili.com/video/BV1XWHszbEAC/) 用于核对教学区、东翼和运动区。
- [《【聊城一中】母校啊，我永远热泪盈眶》](https://www.bilibili.com/video/BV1u44y1c7uR/)用于比对课桌椅、楼梯和外廊护栏。车库入口路面参考[老校区维修公告](https://www.lcyz.cn/index.php?cid=2536799&id=959066&r=space%2Fschool%2Fportal%2Fcontent%2Fview)。
- 聊城一中的[校区示意图](https://lcsjyy.lcedu.cn/player/data1/2025/6/30/10/8/d37ca29a26314d44a09af715eb475a08/7a34ef32b55a9bcf8d8f61cae3cee193.png)、[林荫道照片](https://lcsjyy.lcedu.cn/player/uploads/school/album/2022/1226/251/63a9540663561.jpg)和楼门近照用于校对楼名、朝向及外观。

原图、截图、视频、影像瓦片和本地对照页均留在发布目录之外。引用链接用于追溯来源，不代表已获原件的再分发许可。项目代码及模型的许可另行确定，以上第三方条款各自适用。

## 西门的本地参考与字形

保安亭、校名墙与围墙改编自 LCYZ 老校区项目。校名“山東省聊城第一中學”九字按照片手描轮廓。西门使用聊城一中校徽和 25 所高校的徽章、校名题字网格，标识归各校所有。贡献者确认可用于本项目的校园复原与公开展示。高校名单见[牌匾排布](modeling/westgate/plaques.py)，各校来源见[素材清单](docs/assets/catalog.json)。牌文与挂位含复原推断。照片、原始标识图与字库文件不随项目分发。
