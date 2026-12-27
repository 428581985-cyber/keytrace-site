# KeyTrace Official Website (`keytrace.me`)

> **KeyTrace** 是一个免费、开源的在线打字练习网站（[app.keytrace.me](https://app.keytrace.me/)），支持中文全拼、双拼（含小鹤/自然码/微软/搜狗/首道及自定义双拼）、英文盲打、13 门编程语言代码符号与数字键练习。配合可选的 Windows 桌面工具，可以根据日常输入中的错键和迟滞情况安排针对性练习。

**本仓库为官网与边缘 API**：负责 [keytrace.me](https://keytrace.me/)（中英文静态预渲染站点）以及 Cloudflare Pages Functions（免登录反馈代理、只读 Issue 状态追踪接口等）。

## 相关仓库

- 🌐 **官方网站**：`keytrace-site`（本仓库 · https://keytrace.me/）
- ⚡ **在线练习端**：[keytrace-web](https://github.com/428581985-cyber/keytrace-web)（AGPL-3.0 · https://app.keytrace.me/）
- 🖥️ **Windows 桌面配套工具**：[keytrace](https://github.com/428581985-cyber/keytrace)（MIT · 本地零明文错键归因引擎）

## 本地开发与构建

```bash
npm install
npm run dev        # 本地开发预览
npm run build      # 类型检查 + Vite 生产打包 + 中英文静态预渲染 + 404.html
npm run typecheck  # TypeScript 检查（含 functions/）
```
