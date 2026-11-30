# 本地网页运行

安装 Node.js 22+ 与 pnpm 11.25.0，在仓库根目录执行 pnpm install --frozen-lockfile、pnpm build、pnpm start。电脑打开 http://localhost:4173 。Windows 也可双击 start-local.cmd。

服务仅处理本机或私有局域网连接；同一 Wi-Fi 的手机可使用启动日志中的局域网地址。此模式要求电脑持续运行，外出独立使用请选 Android 或 Safari 版。不要将本地服务直接映射到公网。

名单缓存保存在 .local-data，收藏由浏览器本地保存。支持 LOUNGE_PORT 和 LOUNGE_DATA_DIR 环境变量。需要开发预览可运行 pnpm dev，仅绑定本机。

pnpm package:local 为 Windows 生成带当前 Node.js 运行时的本地包，输出到仓库上一级“农行贵宾厅本地版”。此打包过程不会部署网站。完整 PWA 安装和离线能力取决于浏览器的安全上下文；普通 HTTP 局域网页面通常只能作为快捷入口。
