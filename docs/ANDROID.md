# Android 安装与构建

[下载调试测试 APK](../downloads/abc-lounge-android-debug.apk)，支持 Android 7.0+，包名 com.personal.abclounge，App 版本 1.0。下载后在自己的手机安装；系统可能要求允许用于打开 APK 的应用安装未知来源应用。

此文件是调试签名测试包，已有用户安装并反馈可以查询，未上架应用商店。下载后可核对 downloads/SHA256SUMS.txt。仓库不包含签名私钥；自行构建会使用自己的调试签名，通常不能直接覆盖原测试包，卸载会清除本地数据。

## 从源码构建

需要 Node.js 22+、pnpm 11.25.0、JDK 21、Android SDK Platform 36 及 Build Tools。配置 JAVA_HOME、ANDROID_HOME 和命令搜索路径。

```sh
pnpm install --frozen-lockfile
pnpm build:mobile
pnpm exec cap sync android
cd android
./gradlew assembleDebug
```

Windows 可使用根目录 build-android.cmd；命令行也可执行 android/gradlew.bat assembleDebug。APK 位于 android/app/build/outputs/apk/debug/app-debug.apk。发布版请自行配置签名，不要提交 keystore、口令或 local.properties。

界面和解析逻辑包含在安装包中；原生工程没有远端 server.url，安装后查询不需要电脑或云端页面。联网更新仍需访问官方来源。
