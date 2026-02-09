const path = require("path");
const express = require("express");
const cors = require("cors");
const multer = require("multer");
require("dotenv").config();

const { InMemoryJobQueue } = require("./queue/memoryQueue");
const { processEditJob } = require("./services/editService");
const { process3DJob } = require("./services/modelService");
const { outputDir } = require("./services/storageService");

const app = express();
const queue = new InMemoryJobQueue();

const PORT = Number(process.env.PORT || 3001);
const corsOrigin = process.env.CORS_ORIGIN || "http://localhost:3000";
const cleanupMs = Number(process.env.TASK_CLEANUP_MS || 10 * 60 * 1000);

const upload = multer({
  storage: multer.memoryStorage(),
  limits: {
    fileSize: 20 * 1024 * 1024,
    files: 10
  }
});

app.use(cors({ origin: corsOrigin }));
app.use(express.json({ limit: "2mb" }));
app.use("/output", express.static(outputDir));

app.post("/api/edit", upload.fields([{ name: "image", maxCount: 1 }, { name: "mask", maxCount: 1 }]), async (req, res) => {
  try {
    const imageFile = req.files?.image?.[0];
    const maskFile = req.files?.mask?.[0] || null;

    if (!imageFile) {
      return res.status(400).json({ error: "缺少 image 文件" });
    }

    let params = {};
    try {
      params = JSON.parse(req.body.params || "{}");
    } catch {
      return res.status(400).json({ error: "params 必须是 JSON 字符串" });
    }

    const payload = {
      imageBuffer: imageFile.buffer,
      imageMime: imageFile.mimetype,
      maskBuffer: maskFile?.buffer || null,
      params: {
        preset: params.preset || "棚拍清透",
        strength: Number(params.strength || 60),
        instructions: params.instructions || "",
        mode: params.mode || "脸部修图",
        cosType: params.cosType || "普通COS"
      }
    };

    const job = queue.createJob("edit", payload);
    setImmediate(() => {
      queue.runJob(job.id, processEditJob);
    });

    return res.json({ jobId: job.id });
  } catch (error) {
    return res.status(500).json({ error: error.message || "服务器错误" });
  }
});

app.post("/api/3d", upload.array("images", 10), async (req, res) => {
  try {
    const files = req.files || [];
    if (!files.length) {
      return res.status(400).json({ error: "请至少上传1张图片" });
    }

    const payload = {
      images: files.map((f) => ({ buffer: f.buffer, mime: f.mimetype, name: f.originalname }))
    };

    const job = queue.createJob("3d", payload);
    setImmediate(() => {
      queue.runJob(job.id, process3DJob);
    });

    return res.json({ jobId: job.id });
  } catch (error) {
    return res.status(500).json({ error: error.message || "服务器错误" });
  }
});

app.get("/api/job/:jobId", (req, res) => {
  const job = queue.getJob(req.params.jobId);
  if (!job) {
    return res.status(404).json({ error: "任务不存在" });
  }

  return res.json({
    status: job.status,
    resultUrl: job.resultUrl,
    error: job.error,
    resultMeta: job.resultMeta || null
  });
});

app.get("/health", (_req, res) => {
  res.json({ ok: true, service: "cos-retouch-backend" });
});

setInterval(() => {
  queue.cleanup(cleanupMs);
}, Math.max(30_000, cleanupMs / 2));

app.listen(PORT, () => {
  console.log(`Backend listening on http://localhost:${PORT}`);
  console.log(`Output dir: ${path.resolve(outputDir)}`);
});
