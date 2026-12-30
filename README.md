# Miyu 的 Codex 个人登录插件

Sign in with ChatGPT to use your plan’s Codex allowance for streaming text chat in Miyu and check usage limits.

在 Miyu 中使用你的Codex额度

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

在官方授权页面用自己的 ChatGPT 账号登录。服务器没有浏览器时，可改用 `miyu codex-login device`，需要账号允许设备授权。

在 Miyu 模型设置里选择「Codex（ChatGPT 登录）」并刷新列表。也可以把 models 输出的一整行粘贴到下面命令的引号内。此命令会改变新会话的聊天模型。

```sh
miyu config get models.chat
miyu config set models.chat 'codex-login/替换成实际模型名'
miyu ask "请只回答你好"
```

limits 展示默认 Codex 额度窗口。要停止使用，先切回其他模型，再执行 `miyu codex-login logout` 和 `miyu pkg disable codex-login`。

## 数据与边界

- 使用 [Codex App Server](https://developers.openai.com/codex/app-server/) 的本地 stdio 协议，客户端名为 miyu_codex_login。登录、刷新和注销交给[官方 CLI](https://developers.openai.com/codex/auth/)。以包的 MIYU_STATE_DIR/codex 为独立 CODEX_HOME，限制新文件权限。不要共享或提交此目录。插件不解析令牌文件，不使用网页 Cookie，不接收 API Key。每次先检查 account/read 返回 chatgpt 才继续。
- 仅供个人交互。请勿用于多人共享登录、额度转售、无人值守任务或对外提供 API。企业集成需另行核对官方客户端登记要求。Miyu 可能把辅助请求发给聊天模型，请检查模型分配、定时任务和其他人访问 Miyu 的权限。驱动自身无法鉴别消息来自哪位用户。
- 已在 Linux x86_64 使用 Miyu 2026.12.10 验证打包、安装、完整性和模拟对话。

## 开发

```sh
node --test tests/driver.test.cjs
miyu pkg pack ./codex-login
```

tests/codex 是测试替身，请勿安装或添加到日常 PATH。只打包 codex-login 子目录。