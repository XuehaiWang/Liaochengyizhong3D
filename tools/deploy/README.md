# 校园漫游双站发布

推送到 `main` 后，[发布工作流](../../.github/workflows/pages.yml) 测试网页，将 `web/` 和一份相同内容的 ZIP 包一起发布到 GitHub Pages。只有网页目录会进入压缩包。构建时还会生成 `version.json`，记录提交、工作流运行序号和压缩包的 SHA-256 摘要。

国内站的 `lcyz-sync.timer` 每分钟检查一次新版本。网页内容相同时，只更新版本清单，无需重新下载模型或重启网站。网页有变化时，`lcyz-sync.service` 用临时账户通过 HTTPS 下载并校验压缩包，在临时目录展开和预压缩网页。下载失败时，线上版本保持不变，下次会重试。

本机安装的 `activate.sh` 切换 `/srv/lcyz-campus/current` 并重启 `lcyz-campus.service`。如果本机首页或版本清单与新文件不符，脚本会切回上一版。成功后上一个版本由 `/srv/lcyz-campus/previous` 指向。

## 核对上线结果

对照 [GitHub Pages 版本](https://xuehaiwang.github.io/Liaochengyizhong3D/version.json) 和[国内站版本](http://39.106.255.92/version.json) 的 `commit`。工作流最后一步会从公网比对国内站清单。超时后，国内站仍会继续尝试同步。需要重新发布时，在 Actions 里对 `main` 选择 **Run workflow**。

在服务器上查看同步状态或立即检查更新，可分别执行以下命令。

```sh
systemctl list-timers lcyz-sync.timer
journalctl -u lcyz-sync.service -n 30 --no-pager
sudo systemctl start lcyz-sync.service
```

日常更新无需登录服务器。同步器只接收网页文件。修改本目录的同步程序或服务配置后，维护者需单独审核并更新服务器的 `/usr/local/lib/lcyz-campus/` 和 `/etc/systemd/system/lcyz-sync.*`。工作流无需服务器密码或 SSH 私钥。
