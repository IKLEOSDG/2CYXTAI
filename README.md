# COS 修图 AI 网页

按任务书重构后的工程，包含：
- 前端：Next.js + Tailwind（单页体验，含修图/建模双 Tab）
- 后端：Node.js + Express（统一 Job 模型）
- 存储：本地磁盘输出（可扩展 OSS）
- 任务：内存队列（可替换 BullMQ）

## 功能覆盖

1. UI
- 上传原图（jpg/png）
- 参数面板：模式（脸部修图/光影调节/背景特效）、强度、预设（棚拍清透/漫展霓虹/特摄硬光）
- 参数面板：COS类型（普通COS/特摄COS）
- Before/After 对比滑块
- 历史记录（localStorage）
- 导出下载

2. Mask 涂抹
- 手涂黑白 mask PNG
- 快捷 Mask：仅脸部 / 仅皮肤 / 仅背景（启发式）

3. 后端 API
- `POST /api/edit` (multipart: `image`, optional `mask`, `params` JSON)
  - params: `preset`, `strength`, `instructions`, `mode`
  - return: `{ jobId }`
- `GET /api/job/:jobId`
  - return: `{ status, resultUrl, error, resultMeta }`

4. 模型适配层
- `Adapter_QwenImageEdit`：已接入可插拔结构，默认本地 fallback
- `Adapter_SeedEdit`：占位

5. 特效合成（前端）
- 烟雾 / 火花 / 光晕 / HUD 图层
- 强度 + 混合模式（screen/overlay/soft-light）

6. 建模模块
- 多图上传（最多 10 张）
- `POST /api/3d` 创建任务
- `GET /api/job/:jobId` 查询状态 + 模型下载链接（占位 glb）

## 安全与工程约束

- 第三方 API Key 仅在后端 `.env` 使用
- 上传图片默认不持久化（仅内存处理）
- 输出文件名使用 UUID

## 快速开始

```powershell
npm install
Copy-Item .env.example .env
npm run dev
```

前端：`http://localhost:3000`
后端：`http://localhost:3001`

详细说明见：`docs/API_AND_STARTUP.md`

## 后续扩展建议

- 将内存队列替换为 BullMQ
- 在 `backend/src/adapters` 中补齐 Qwen / Seed 的真实 API 调用
- 在 `backend/src/services/storageService.js` 替换为 OSS 存储实现
