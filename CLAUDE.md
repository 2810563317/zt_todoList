# CLAUDE.md

此文件为 Claude Code（claude.ai/code）在此仓库中工作时提供指导。

## 常用命令

```bash
npm run dev       # 启动 Vite 开发服务器（需要 Node 20+，默认端口 5173）
npm run build     # TypeScript 类型检查 + Vite 生产构建
npm run lint      # ESLint 代码检查
npm run preview   # 本地预览生产构建结果
```

本项目需要 **Node ≥ 20**。仓库没有 `.nvmrc` 文件，系统默认 Node 为 v10。执行命令前始终先加载 nvm 并切换版本：

```bash
export NVM_DIR="$HOME/.nvm" && . "$NVM_DIR/nvm.sh" && nvm use 20
```

## 架构

单页子弹日记待办应用（"bujo-todo"），通过 DeepSeek 实现 AI 任务拆解。零路由、零子组件 —— 所有 UI 都在一个 `App` 组件中。

### 技术栈
- **React 19** + **TypeScript 6** + **Vite 8**（rolldown 打包器）
- 纯 CSS（无框架）；手工绘制的"子弹日记"美学风格，使用 `Caveat` / `Noto Sans SC`  Google Fonts
- localStorage 持久化（键名：`bujo_todos`）

### 源码目录

| 路径 | 用途 |
|---|---|
| `src/main.tsx` | 入口文件，将 `<App />` 挂载到 `#root` |
| `src/App.tsx` | 唯一组件：输入框、筛选器、待办列表、Toast 提示 —— 约 140 行 |
| `src/App.css` | 所有组件样式 |
| `src/index.css` | 全局重置 + body 背景（点格纸图案） |
| `src/types.ts` | `Todo` 接口和 `Filter` 类型 |
| `src/hooks/useTodos.ts` | 状态 hook：基于 localStorage 的增删改查操作 |
| `src/services/deepseek.ts` | `decomposeTask(text)` —— 调用 DeepSeek 聊天 API 将任务拆解为 3-7 个子任务 |

### 数据流

1. 用户输入文本 → 点击 **"记下"** 调用 `add(text)` → 写入 localStorage 并更新状态
2. 用户点击 **"拆解"** → `handleDecompose()` 调用 `decomposeTask(text)`（DeepSeek）→ 返回 `string[]` → `addBatch(subtasks)` 批量插入
3. 筛选器（`all` / `active` / `done`）通过 `useMemo` 过滤待办列表，不涉及 URL 或路由变化

### API 代理

Vite 开发服务器将 `/api` 代理到 `https://api.deepseek.com`。代理会**注入**来自 `.env` 的 `DEEPSEEK_API_KEY` 作为 Bearer 令牌，因此密钥不会暴露到浏览器。没有后端服务 —— 生产环境需要单独配置 API 端点。

```
浏览器请求 fetch("/api/v1/chat/completions")
  → Vite 代理将 /api 重写为 /
  → 添加 Authorization: Bearer ${DEEPSEEK_API_KEY}
  → 转发到 https://api.deepseek.com/v1/chat/completions
```

`decomposeTask` 通过正则提取 `choices[0].message.content` 中的第一个 JSON 数组来解析响应。

### 关键实现细节

- **ID 生成**：单条待办使用 `Date.now()`，批量使用 `Date.now() + i + 1`。正常单用户使用场景下不会发生 ID 冲突。
- **`verbatimModuleSyntax`** 已启用 —— 所有类型导入必须使用 `import type { X }` 语法。
- **`.env`** 已被 gitignore 忽略，必须包含 `DEEPSEEK_API_KEY=sk-...` 才能使代理正常工作。
- **`useTodos`** 不对外暴露 `setTodos` —— 只提供五个操作函数（`add`、`toggle`、`remove`、`addBatch`、`clearDone`）。

### 其他
每次回答问题前都喊我一声哥