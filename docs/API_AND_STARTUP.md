# API 获取与项目启动帮助文档

本文档对应当前项目（`Next.js + Express`），目标是帮助你完成：
1. 获取第三方 API Key（Qwen / SeedEdit / Tripo）
2. 配置后端环境变量
3. 本地启动前后端服务

## 1. 先决条件

- Windows / macOS / Linux 任一
- Node.js 18+（建议 20 LTS）
- npm（随 Node.js 一起安装）

检查命令：

```powershell
node -v
npm -v
```

如果命令不存在，请先安装 Node.js：
- https://nodejs.org/

## 2. API 获取方式

以下都建议使用官方控制台获取，避免第三方转售 key。

### 2.1 阿里云 Qwen-Image-Edit（DashScope/百炼）

官方入口：
- DashScope 文档主页：https://help.aliyun.com/zh/model-studio/
- 百炼控制台：https://bailian.console.aliyun.com/

常规流程：
1. 注册/登录阿里云账号。
2. 完成实名认证（企业/个人均可，按平台要求）。
3. 进入百炼控制台，开通 Model Studio 相关服务。
4. 在 API Key 管理页面创建 Key（不同版本控制台可能叫“API-KEY”或“访问密钥”）。
5. 将获得的 Key 写入项目 `.env` 的 `QWEN_API_KEY`。

说明：
- 本项目里 `Adapter_QwenImageEdit` 已预留可插拔位置，默认是本地 fallback；填好 key 后可继续接真实接口调用。

### 2.2 火山方舟 SeedEdit 3.0（Volcengine Ark）

官方入口：
- 方舟文档：https://www.volcengine.com/docs/82379
- 方舟控制台：https://console.volcengine.com/ark

常规流程：
1. 注册/登录火山引擎账号并完成实名认证。
2. 开通方舟服务，创建应用/模型接入点（Endpoint）。
3. 在 API Key 管理或访问凭证页面生成 Key。
4. 记录接口基地址（如果文档要求）并写入 `.env`。

对应环境变量：
- `SEED_API_KEY`
- `SEED_API_BASE`

说明：
- 当前仓库 `Adapter_SeedEdit` 是占位实现，你后续只需在 `backend/src/adapters/adapterSeedEdit.js` 按文档补请求。

### 2.3 Tripo 3D API（建模）

官方入口：
- Tripo API 文档主页：https://www.tripo3d.ai/docs
- 开发者入口：https://www.tripo3d.ai/

常规流程：
1. 注册/登录 Tripo 开发者账号。
2. 进入开发者/账户设置页面创建 API Key。
3. 查看任务接口文档（创建任务、查询状态、下载模型）。
4. 把 key/base URL 配到 `.env`。

对应环境变量：
- `TRIPO_API_KEY`
- `TRIPO_API_BASE`

说明：
- 当前项目 `/api/3d` 已具备统一任务流；若未配置 key，会返回本地占位模型文件。

## 3. 环境变量配置

在项目根目录执行：

```powershell
Copy-Item .env.example .env
```

然后编辑 `.env`，示例：

```env
PORT=3001
CORS_ORIGIN=http://localhost:3000
TASK_CLEANUP_MS=600000

QWEN_API_KEY=你的阿里云key
QWEN_API_BASE=https://dashscope.aliyuncs.com

SEED_API_KEY=你的火山key
SEED_API_BASE=你的方舟API基地址

TRIPO_API_KEY=你的tripo key
TRIPO_API_BASE=https://api.tripo3d.ai
```

注意：
- 所有 Key 只放后端 `.env`，不要放前端代码。
- `.env` 不要提交到 Git。

## 4. 项目启动

在项目根目录：

```powershell
npm install
npm run dev
```

默认地址：
- 前端（Next.js）：`http://localhost:3000`
- 后端（Express）：`http://localhost:3001`

健康检查：
- 打开 `http://localhost:3001/health` 应返回 `{ ok: true, ... }`

## 5. 使用流程（最短路径）

1. 打开前端页面，进入“修图”Tab。
2. 上传 `jpg/png`。
3. 选择 COS 类型（普通/特摄）、模式、预设、强度。
4. 需要局部处理时，先画 Mask 或点快捷 Mask。
5. 提交任务并等待 `job status = done`。
6. 使用 before/after 对比并下载结果。
7. 进入“建模”Tab 上传多图，提交 3D 任务并下载模型。

## 6. 常见问题排查

### 6.1 `npm` 或 `node` 命令不存在

原因：本机未安装 Node.js 或 PATH 未生效。
处理：安装 Node.js 后重开终端，再执行 `node -v`。

### 6.2 前端能开，后端报跨域

检查 `.env`：
- `CORS_ORIGIN` 是否为前端地址（默认 `http://localhost:3000`）

### 6.3 `/api/edit` 返回 400

检查：
- 是否传了 `image` 文件
- `params` 是否是合法 JSON 字符串

### 6.4 一直 `queued/processing`

检查：
- 后端日志是否有异常
- 第三方 key 是否正确
- 先用 fallback 跑通（即不填 key）确认队列流程正常

## 7. 你下一步最推荐做的两件事

1. 先不接真实模型，完整跑通“上传 -> 任务 -> 结果下载”主流程。
2. 再逐个替换适配器（先 Qwen，再 Seed/Tripo），每接完一个就单独回归测试。

---

如果你需要，我可以下一步直接给你补：
- `Adapter_QwenImageEdit` 的真实请求代码模板（含 multipart、多图和指令映射）
- `Adapter_SeedEdit` 的同结构实现模板
