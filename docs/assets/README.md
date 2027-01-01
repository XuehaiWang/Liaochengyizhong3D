# 素材登记

[catalog.json](catalog.json) 记录每组素材的来历和去向。[第三方说明](../../THIRD_PARTY_NOTICES.md) 汇总网页中的署名。

| 字段 | 填写方法 |
| --- | --- |
| `id`、`title`、`usage` | 唯一短名、可读名称、用途及不确定之处。 |
| `kind` | `authored` 项目创作，`generated` 可重新生成，`dependency` 第三方依赖，`derived` 改编数据，`reference` 仅参考。 |
| `paths` | 项目根目录下的相对路径。支持 `*.glb` 这类单层后缀匹配。参考原件不填路径。 |
| `sources` | 第三方来源的公开 HTTPS 链接。不要填私人分享地址、临时凭证或个人联系方式。 |
| `build`、`sha256` | 生成资源记录重建命令。依赖按文件记录 SHA-256，便于检查本地副本及许可。 |
| `status` | `pending` 尚未确定许可，`review` 需要复核用途，`local-only` 原件仅供本地参考，`documented` 已记录许可与署名。 |
| `review`、`license`、`attribution` | 前两种待核状态写清待办。已记录许可的条目填写许可标识与署名。 |

从根目录执行 `node tools/check-assets.mjs`，离线检查清单、网页署名、依赖副本、Git 已选及未忽略文件和网页目录。日常检查会列出授权待办，仍可继续开发。`node tools/check-assets.mjs --release` 还检查发行文件是否存在，并在待办未结时返回非零状态。两条命令均只读。

检查范围限于当前工作副本。脚本不能判断上传者是否有授权，也不能辨认图片中的个人信息或检查历史提交。公开前请逐项确认。已有的公开链接足以说明问题时，提交链接和观察记录即可。

## 更新漫游动图与相册

只有重新录制时才需要 Chrome、Playwright 和 Sharp。在已安装 Chrome、Node.js 和 npm 的电脑上，从仓库根目录依次执行下列命令。录制时浏览器离线运行，等三栋教学楼载入后再取景。

```sh
npm install --no-save --no-package-lock playwright sharp
node build.mjs
node tools/readme-media.mjs
node tools/check-assets.mjs
```

脚本默认更新 `docs/assets/preview/` 中的动图和十三张静帧。只重拍部分静帧时，在命令后加文件名去掉扩展名，例如 `node tools/readme-media.mjs garage chasecorridor` 只更新西门内地下车库入口和追梦楼一层南廊。更换镜头时，同步检查 [README](../../README.md) 和[相册](../gallery.md)里的地点名与链接。

## 登记勘误附件

先判断哪些内容可以再分发。邮件原件、学校相册原图和下载的视频只作本地比对时，放进 `private/`，在公开条目中写观察结论或公开链接。收到邮件不等于获得公开授权。

允许收录的图片和视频统一放在 `polish/未修复/问题名/媒体/`。在 [catalog.json](catalog.json) 里写出每个文件的完整路径。项目自身渲染的对照图可以追加到 `campus-preview`。这类历史截图按记录中的机位单独保存，重录首页不会覆盖它们。

校友提供的原创文件请单独登记一组，写清作者希望的署名、依据、允许用途和文件路径。未获再分发许可的文件不提交。归档请用[修复清单中的命令](../../polish/README.md)，它会在切换状态时一并更新已登记的路径。
