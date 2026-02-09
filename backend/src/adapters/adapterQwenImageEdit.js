const { saveOutputBuffer } = require("../services/storageService");

class AdapterQwenImageEdit {
  constructor(config = {}) {
    this.apiKey = config.apiKey || process.env.QWEN_API_KEY;
    this.apiBase = config.apiBase || process.env.QWEN_API_BASE || "https://dashscope.aliyuncs.com";
  }

  async run({ imageBuffer, params }) {
    if (!this.apiKey) {
      return this.runLocalFallback({ imageBuffer, params, reason: "QWEN_API_KEY 未配置，使用本地占位输出" });
    }

    // 这里保留真实 API 接入位点；开发环境默认走 fallback
    try {
      // 接入方可在这里实现 multipart 请求到 Qwen-Image-Edit。
      return this.runLocalFallback({ imageBuffer, params, reason: "Qwen API 占位实现，已回退本地输出" });
    } catch {
      return this.runLocalFallback({ imageBuffer, params, reason: "Qwen 请求失败，回退本地输出" });
    }
  }

  async runLocalFallback({ imageBuffer, params, reason }) {
    const saved = await saveOutputBuffer(imageBuffer, ".png");
    return {
      resultUrl: saved.resultUrl,
      resultMeta: {
        adapter: "Adapter_QwenImageEdit",
        cosType: params.cosType,
        preset: params.preset,
        strength: params.strength,
        reason
      }
    };
  }
}

module.exports = { AdapterQwenImageEdit };
