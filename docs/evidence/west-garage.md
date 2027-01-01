# 西门内的地下车库入口

校友记得从西门进校右转，沿地理园西侧下坡进地下车库。漫游中可从[坡口](http://127.0.0.1:4178/#garage)沿任一侧车道走到库门，再回到中心路。地理园东边通往栋梁大道，校园东侧的[地面车棚](http://127.0.0.1:4178/#parking)另有入口。

## 位置与外观

| 依据 | 可以核对的部分 | 仍待核对 |
| --- | --- | --- |
| [校方考场分布图](https://lcsjyy.lcedu.cn/player/data1/2025/6/6/10/5/d37ca29a26314d44a09af715eb475a08/ea77da5c5b3377430252f6169c4fe467.png)与[三校区照片左栏](https://lcsjyy.lcedu.cn/player/uploads/post/2024/05/16/1715823419578726.png) | 沿中心路向东入校，右手边是地理园，南面是圆梦楼 | 图上未单列车库，校门挡住部分转弯处 |
| [2021 年航拍 04:12 至 04:16](https://www.bilibili.com/video/BV1UK4y1H7Cj/?t=252) | 地理园与西边界之间有一段浅色长顶，南端略向西偏 | 俯拍看不清路面高差或库门。按校友指认的位置将长顶用作坡道雨棚 |
| [校方 2025 年 7 月 28 日维修公告](https://www.lcyz.cn/index.php?cid=2536799&id=959066&r=space%2Fschool%2Fportal%2Fcontent%2Fview) | 老校区车库入口采用混凝土路面 | 未附入口尺寸、方向和立面图 |
| [校友提供的视频 01:03 至 01:07](https://www.bilibili.com/video/BV1u44y1c7uR/?t=63) | 从校内望向西门，主路和门洞可辨 | 坡口在画面边缘，无法据此确定护栏或标牌 |

坡道净宽约 6.7 米、坡底标高约 −3.2 米，均为模型估计。车道数、棚架截面、挡墙、标线、蓝色 P 牌、排水沟和卷帘门为示意。未找到能看清坡底的近照，地下停车层内部暂未制作。

## 调整坡道

[车道断面](../../web/plan/west-garage.js)统一控制中心线、标高、[底座开孔](../../web/outdoor/campus/terrain.js)、[路面与挡墙](../../web/outdoor/parking/west-drive.js)、[棚顶与库门](../../web/outdoor/parking/west-canopy.js)、步行和小地图。调整后运行 `node --test tests/outdoor/west-garage.mjs`，再从西门穿过车道口直行，确认主路、校名墙与园路通畅。
