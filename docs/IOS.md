# iOS 原生工程

仓库包含 Capacitor iOS 工程，尚未生成可安装 IPA。免费直接使用路线见 [Safari 指南](SAFARI.md)。

原生构建需要 Mac、Xcode 及自己的 Apple 签名配置：

```sh
pnpm install --frozen-lockfile
pnpm build:mobile
pnpm exec cap sync ios
pnpm exec cap open ios
```

在 Xcode 选择自己的 Team、设置 Bundle Identifier，按系统提示连接设备构建。仓库不包含 Apple 凭据、签名证书或描述文件。原生查询和缓存逻辑与 Android 共用，但仍需 iOS 真机验证。
