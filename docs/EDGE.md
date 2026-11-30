# Edge 用户脚本（实验性）

可执行 pnpm build:userscript 生成 dist/userscript/edge/。查询逻辑与 Safari 共用，但脚本管理器需要实现 GM 联网和存储接口。

本项目在 iPhone Edge + Tampermonkey 的运行未验证成功，不能把“扩展已安装”视作“用户脚本已执行”。当前推荐的 iPhone 免费路线为 [Safari + Userscripts](SAFARI.md)。不需要为此放宽浏览器安全设置或安装不明来源扩展。
