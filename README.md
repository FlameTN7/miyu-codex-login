# 适用于 Miyu 的 Codex 个人订阅登录插件

Use your ChatGPT plan’s Codex allowance in Miyu. Miyu handles tool approvals and execution.

在 Miyu 中使用你的 Codex 额度。插件只提供模型，工具审批和执行都由 Miyu 负责。

## 安装与登录

适用于 Linux 和 macOS。准备 Miyu、Node.js 20+ 和官方 [Codex CLI](https://developers.openai.com/codex/cli/) 0.180.0 或兼容版本。确保运行 Miyu 核心的用户也能在 PATH 里找到 node 和 codex。通过 npm 安装 CLI 可运行 `npm install -g @openai/codex`。

在安装包所在目录执行，查看并批准模型驱动和网络权限。

```sh
miyu pkg install ./codex-login-0.2.0.miyu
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

- 通过官方 [Codex App Server](https://developers.openai.com/codex/app-server/) 登录和请求模型。登录信息由 CLI 保存在包的独立目录中，请勿共享。
- 使用实验性工具隔离接口。每次只返回一个工具请求，后续由 Miyu 决定。无法确认隔离时停止调用。
- 支持文本和流式回复。会话上下文和工具结果会发送给模型，请留意共享会话和定时任务的额度消耗。

## 开发

```sh
node --test tests/driver.test.cjs
miyu pkg pack ./codex-login
```

tests/codex 是测试替身，请勿安装或添加到日常 PATH。只打包 codex-login 子目录。
