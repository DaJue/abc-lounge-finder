# iPhone Safari 安装指南

免费路线：Safari + [Userscripts](https://apps.apple.com/cn/app/userscripts/id1463298887)，开发者 Justin Wasack，[公开源码](https://github.com/quoid/userscripts/tree/release/4.x.x)。不需要 Mac 或 App 签名。

## 安装

1. 从本仓库 downloads 下载农行贵宾厅查询.user.js 或 Safari ZIP 包，在 iPhone“文件”App 中解压。
2. 安装 Userscripts；在“设置 → App → Safari → 扩展 → Userscripts”启用。旧版 iOS 路径为“设置 → Safari → 扩展”。
3. 在“我的 iPhone”新建脚本目录，仅放入查询主脚本。在 Userscripts App 中查看默认目录，或用 Set Userscripts Directory / Change Directory 选择该文件夹。
4. 用 Safari 打开 https://www.abchina.com.cn/cn/CreditCard/CardServices/AirportVIP/#abc-lounge ，点页面菜单（旧版 aA）→ Userscripts，等待完整加载，确认“农行贵宾厅查询”已启用。外部复制文件后，需要先打开一次扩展菜单。
5. 允许当前网站运行扩展，再刷新入口。

需要访问的网站：www.abchina.com.cn、www.abchina.com、h5-quanyi.dragonpass.com.cn。优先按网站授权。无需银行卡号、登录或定位。

## 添加桌面图标

在“快捷指令”中加入 URL 和“打开 URL”，URL 为上面的入口；将默认浏览器设为 Safari，避免快捷指令唤起其他浏览器。然后“添加到主屏幕”，可使用包内桌面图标。此方式打开普通 Safari 标签页并保留工具栏。嵌入式网页预览和独立网页 App 窗口不保证运行扩展。

## 更新到 v1.1.1

用新版同名文件覆盖旧文件，不要改名或卸载 Userscripts，以保留原脚本的收藏和缓存。打开一次 Userscripts 菜单，确认版本 1.1.1，关闭旧标签页并重新打开入口。不要同时启用两份主脚本。v1.1.1 修复了外层样式重置覆盖滚动设置的问题，为查询列表和详情增加独立滚动。

## 排查

- 官网没有变化：检查目录、.user.js 后缀、脚本开关、当前 Safari 个人资料和网站授权，打开扩展菜单后刷新。
- 需要确认扩展是否执行：仅此时放入包内“可选-运行检测.user.js”，刷新后应出现绿色横幅；检测后删除它。检测脚本不联网。
- 界面出现但更新失败：检查网络和三个网站权限；此时会继续显示历史名单和原成功时间。
- 完全断网冷启动：取决于官网入口缓存，不能保证。

## 扩展安全与验证范围

Userscripts 商店页及仓库声明不收集数据；这是开发者声明，商店隐私信息未经 Apple 验证。本项目曾查看其稳定分支的权限和 GM 请求代码，但没有进行 App 二进制或真机流量审计。通用扩展申请较广的网页和标签权限，建议只授权所需网站，不导入不明脚本。

本脚本只匹配农行贵宾厅入口，初始网络请求在代码中限制为上面的三个 HTTPS 域名，不含远程代码依赖或统计 SDK。缓存使用 GM 本地存储；选择“我的 iPhone”保存文件，系统备份仍受个人系统设置控制。

v1.1.1 已通过离线自动检查及桌面、390 像素布局的滚动验证，不能替代 iPhone Safari 真机授权和手势验证。
