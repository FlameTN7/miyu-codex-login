# Miyu 的 Codex 个人登录插件

Sign in with ChatGPT to use your plan’s Codex allowance for streaming text chat in Miyu and check usage limits.

在 Miyu 中使用 ChatGPT 登录，用套餐内的 Codex 额度进行流式文本对话并查询用量限制。

这是非官方社区项目。可用模型、配额和额外积分消耗由套餐、工作区和 OpenAI 的设置决定。ChatGPT 订阅不抵扣通用 API 账单。

## 安装与登录

适用于 Linux 和 macOS。准备 Miyu、Node.js 20+ 和最新版官方 [Codex CLI](https://developers.openai.com/codex/cli/)。确保运行 Miyu 核心的用户也能在 PATH 里找到 node 和 codex。通过 npm 安装 CLI 可运行 `npm install -g @openai/codex`。

在安装包所在目录执行，查看并批准模型驱动和网络权限。

```sh
miyu pkg install ./codex-login-0.1.0.miyu
miyu pkg enable codex-login
miyu codex-login login
miyu codex-login status
miyu codex-login models
miyu codex-login limits
```

在官方授权页面用自己的 ChatGPT 账号登录。服务器没有浏览器时，可改用 `miyu codex-login device`，需要账号允许设备授权。不要向他人发送验证码或授权链接。

在 Miyu 模型设置里选择「Codex（ChatGPT 登录）」并刷新列表。也可以把 models 输出的一整行粘贴到下面命令的引号内。此命令会改变新会话的聊天模型，请先记下原值。

```sh
miyu config get models.chat
miyu config set models.chat 'codex-login/替换成实际模型名'
miyu ask "请只回答你好"
```

最后一条会消耗真实 Codex 用量。若只想要订阅内的权益，请先核对工作区额外用量和自动充值设置。limits 展示默认 Codex 额度窗口，模型可能另有上限。遇到权限或额度不足时请在 ChatGPT 核对套餐和组织策略。要停止使用，先切回其他模型，再执行 `miyu codex-login logout` 和 `miyu pkg disable codex-login`。

## 数据与边界

- 使用 [Codex App Server](https://developers.openai.com/codex/app-server/) 的本地 stdio 协议，客户端名为 miyu_codex_login。登录、刷新和注销交给[官方 CLI](https://developers.openai.com/codex/auth/)。以包的 MIYU_STATE_DIR/codex 为独立 CODEX_HOME，限制新文件权限。不要共享或提交此目录。插件不解析令牌文件，不使用网页 Cookie，不接收 API Key。每次先检查 account/read 返回 chatgpt 才继续。
- 仅供个人交互。请勿用于多人共享登录、额度转售、无人值守任务或对外提供 API。企业集成需另行核对官方客户端登记要求。Miyu 可能把辅助请求发给聊天模型，请检查模型分配、定时任务和其他人访问 Miyu 的权限。驱动自身无法鉴别消息来自哪位用户。
- 每次调用将 Miyu 系统提示和对话中的文本块（可能包含工具结果、记忆和项目上下文）交给 Codex，按账号数据政策处理。每轮新建临时线程，历史以 JSON 文本传入，长对话会重复消耗输入。Miyu 仍可保存会话，CLI 也可能记录诊断日志。
- 文本模式不转发工具定义、图片、附件内容、私有字段或思考块。不支持精确控制采样、输出上限和原生续写。使用空临时工作目录、只读模式，关闭 shell 工具及网页搜索，拒绝服务端额外请求。请只使用可信的本机环境。取消会结束本次本地进程组，已发生的请求仍可能计量。
- 已在 Linux x86_64 使用 Miyu 2026.12.10 验证打包、安装、完整性和模拟对话。对照 Miyu 核心 af15f2c 与 Codex CLI 0.172.0-alpha.2。真实 CLI 验证到未登录检查。模拟服务验证流式输出、取消、用量、额度错误和拒绝 API Key。未验证真实 OAuth、在线模型、实际扣额或 macOS。测试机缺少 Landlock，未验证该沙盒。

## 开发和社区收录

```sh
node --test tests/driver.test.cjs
miyu pkg pack ./codex-login
```

tests/codex 是测试替身，请勿安装或添加到日常 PATH。只打包 codex-login 子目录。

依据 [Miyu 软件包指南](https://github.com/miyu-agent/miyu/blob/af15f2c/docs/zh/dev/packages.md) 和 [软件源规则](https://github.com/miyu-agent/packages)，发布前先在 names.toml 核对编号归属。首次收录后编号绑定仓库，同一轮冲突时创建较早者优先。仓库应公开、独立、未归档，没有被 blocked.toml 拦截。给仓库添加 miyu-package 话题，按版本打 v0.1.0 标签，在最新正式 GitHub Release 上传原名的 .miyu 和 .miyu.json。社区可只上传 .miyu，建议两者一起上传。草稿、预发布不参与。所有包必须能读取，同一编号的文件版本须一致。

软件源约每 15 分钟扫描一次。用 `miyu pkg update` 和 `miyu pkg search codex-login` 核对结果。查不到时看软件源 Actions 的 collect 摘要。进入官方列表另需项目主人同意。
