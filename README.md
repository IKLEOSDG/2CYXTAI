# 全能二次元修图 AI 原型

这是一个可直接扩展的网页原型：
- 前端：上传图片 + 输入二次元风格需求 + 预览修图结果
- 后端：调用 DeepSeek API 生成修图参数（JSON）
- 渲染：浏览器 Canvas 按参数进行亮度/对比度/饱和度/色相/模糊/暗角处理

## 1) 环境要求

- Node.js 18+
- DeepSeek API Key

## 2) 配置

在项目根目录创建 `.env`：

```env
PORT=3000
DEEPSEEK_API_KEY=你的key
DEEPSEEK_MODEL=deepseek-chat
```

你也可以复制 `.env.example`：

```powershell
Copy-Item .env.example .env
```

## 3) 运行

```powershell
npm install
npm start
```

然后打开：

`http://localhost:3000`

## 4) 原型说明

- 当前是“AI 生成修图参数 + 本地实时处理”的 MVP。
- 后续你可以扩展为：
  - 局部修图（人物/背景分区）
  - 风格模板市场
  - 用户作品库与参数复用
  - 多模型路由（DeepSeek + 图像模型）
