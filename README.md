<img src="docs/icon.png" width="72" alt="农行贵宾厅查询图标">

# 农行贵宾厅查询 · ABC Lounge Finder

一个在本机运行的中国农业银行机场贵宾厅查询工具。按境内／境外及港澳台、卡种、国家、城市、机场名称或三字码筛选，**每次查询前检查官方名单**。支持 Android 测试 App、iPhone Safari 用户脚本和电脑本地运行。

**非农业银行或龙腾出行官方产品。查询结果用于查找地点，不代表已取得入厅资格。**

## 为什么做这个工具

把分散在官网 PDF、权益公告和服务商页面里的机场信息放进一个适合手机使用的查询界面。外出时，Android App 和 Safari 脚本直接联网读取官方来源，无需电脑持续开机或自行部署服务器。GitHub 用于分发源码和文件，查询服务不托管在云端。

## 功能

- 境内与境外及港澳台分别查询，支持国家／地区 → 城市 → 机场联动筛选，以及名称、城市、机场三字码搜索。
- 显示已接入公开名单中的全部卡种；Visa YES 育见白金卡（教育工作者版）固定在“全部卡种／权益”下方。
- 打开查询、提交搜索或改变筛选时，先检查境内和境外两个来源；PDF 未变化时复用解析结果。
- 查看贵宾厅位置、航站楼、营业时间及预约或使用条件，提供官方原文链接。
- 在本机保存收藏和最近成功名单；更新失败时显示失败状态和上次成功时间。
- iPhone 可通过桌面快捷指令进入 Safari 查询界面，保留浏览器工具栏。

## 选择使用方式

| 平台 | 使用方式 | 当前状态 |
| --- | --- | --- |
| iPhone／iPad | Safari + 免费 Userscripts 扩展 | 推荐的免费 iOS 路线；v1.1.1 修复列表滚动，仍需按设备验证 |
| Android | 独立 APK | 调试签名测试版，已有用户安装并反馈可查询 |
| Windows／macOS／Linux | Node.js 本地网页 | 电脑本机及同一局域网访问 |
| iOS 原生 App | Capacitor + Xcode 工程 | 提供源码，尚无可安装 IPA |
| Edge 用户脚本 | 实验性源码 | iPhone Edge + Tampermonkey 未验证成功，不作为稳定方案 |

## 直接下载

- **iPhone：** [查询脚本](downloads/农行贵宾厅查询.user.js) · [Safari 脚本包](downloads/abc-lounge-safari-v1.1.1.zip) · [安装与桌面图标说明](docs/SAFARI.md)
- **Android：** [下载测试 APK](downloads/abc-lounge-android-debug.apk) · [安装与构建说明](docs/ANDROID.md)
- [下载文件 SHA-256 校验值](downloads/SHA256SUMS.txt)

在 GitHub 文件页使用 Download raw file 下载文件。Safari 用户脚本通过 Userscripts 的本地目录导入，无需粘贴几千行代码。安装后先完整打开一次 Safari 的 Userscripts 菜单，让扩展识别文件，再刷新入口。

查询入口：[农行官网贵宾厅页面](https://www.abchina.com.cn/cn/CreditCard/CardServices/AirportVIP/#abc-lounge)。

## 开发与本地运行

需要 Node.js 22+，项目固定使用 pnpm 11.25.0。

```sh
git clone https://github.com/DaJue/abc-lounge-finder.git
cd abc-lounge-finder
pnpm install --frozen-lockfile
pnpm build
pnpm start
```

打开 http://localhost:4173 。手机访问电脑网页时，必须处于同一局域网，且电脑上的服务保持运行。外出独立使用请选 Android App 或 Safari 脚本。[本地版说明](docs/LOCAL.md)

```sh
pnpm build:userscript:safari  # 生成 dist/userscript/safari/
pnpm build:mobile             # 生成手机资源 mobile-www/
pnpm exec cap sync android    # 同步 Android 工程
pnpm test:all                 # 构建并运行全部离线自动检查
pnpm validate                 # 检查本地服务构建产物
```

Android 另需 JDK 21、Android SDK Platform 36 和 Build Tools；iOS 原生构建需要 Mac、Xcode 和自己的签名配置，详见 [Android](docs/ANDROID.md) 与 [iOS](docs/IOS.md) 说明。

## 数据来源、更新与边界

1. [农行境内机场贵宾服务页](https://www.abchina.com.cn/cn/CreditCard/CardServices/AirportVIP/)：自动发现当前机场服务详情和适用卡种 PDF。
2. [农行境外指定权益公告](https://www.abchina.com/cn/PersonalServices/ABCPromotion/National/jwgb20260702.htm)：从公告解析指定服务商产品参数，再读取其公开网点及详情。
3. 官网指定的龙腾入口：h5-quanyi.dragonpass.com.cn。

内置快照是 2026 年 10 月获取的历史基线（52 个境内机场、529 个境外及港澳台机场），用于首次运行或更新失败时回退，**不代表今天的实时数量**。“全部”仅指本工具已接入的公开来源，不保证覆盖所有分行、活动券和非公开权益。

当前接入的境外公告有效至 **2026-12-31**。到期会显示提醒；若农行通过新公告地址续期，需要更新公告入口。自动检查原有列表不等于自动识别所有未来权益公告。育见卡对应教育工作者版，其他版本不能据此推定适用。

完全断网时，已打开界面可使用最近名单；Safari 从桌面冷启动还取决于官网入口是否已被浏览器缓存。

## 隐私与权限

不需要银行卡号、农行登录、短信验证码、定位或通讯录。收藏和缓存保存在设备；不含统计 SDK 或查询记录上传接口。联网请求发送至农行官网及指定服务商，这些站点仍可获得正常访问产生的网络信息。Safari 脚本不依赖远程代码库，不自动下载新代码；名单更新与脚本版本更新分开。

Userscripts 是具有网页读取和修改能力的通用扩展，建议只授权本工具涉及的网站，并仅导入可信脚本。更多信息见 [Safari 使用说明](docs/SAFARI.md)。

## 工程结构

```text
src/model.js       官方数据解析、产品和卡种匹配
src/sources.js     官方来源更新与服务商详情
src/data/seed.json 历史回退快照
web/               共享查询界面
mobile/            手机内部查询和原生 HTTP 适配
userscript/        Safari／Edge 脚本入口、独立滚动区域和 GM 适配
android/ ios/      Capacitor 原生工程
scripts/           构建、校验及本地服务
docs/              平台安装说明
downloads/         可下载测试文件与校验值
```

## 验证状态

已验证官方 PDF 解析、卡种边界、每次查询检查两个来源、请求取消、GM 网络适配、缓存回退和存储超时。v1.1.1 在桌面及 390 像素布局中实际测试了列表上下滚动、展开完整名单、长详情滚动及关闭后位置保持。桌面 GM 模拟检查不能替代 iPhone Safari 真机测试。

可选的真实网络检查：`node scripts/mobile-smoke.mjs`。该命令会访问官方来源，网络和权益公告变化都可能影响结果。

## 参与与许可

欢迎通过 Issue 提交可复现的问题。请提供系统、浏览器、扩展版本、脚本版本、操作步骤和错误文字；不要上传卡号、验证码或其他个人凭证。修复来源解析时请附官方公开链接。

项目自有代码采用 [MIT](LICENSE) 许可证。第三方依赖按各自许可证使用，见 [第三方说明](THIRD_PARTY_NOTICES.md)。农行及服务商的名称、标识、公告原文和权益数据归各自权利人所有，不包含在本项目 MIT 授权中。
