const { saveModelPlaceholder } = require("./storageService");

async function process3DJob(payload) {
  const { images } = payload;
  if (!images || images.length < 2) {
    throw new Error("建模建议至少上传2张图");
  }

  if (process.env.TRIPO_API_KEY) {
    // 预留 Tripo task 接口位点，生产可在此处接真实 API。
    const model = await saveModelPlaceholder();
    return {
      resultUrl: model.resultUrl,
      resultMeta: {
        provider: "Tripo",
        note: "Tripo 接口占位，当前返回本地示例模型"
      }
    };
  }

  const model = await saveModelPlaceholder();
  return {
    resultUrl: model.resultUrl,
    resultMeta: {
      provider: "local-placeholder",
      note: "TRIPO_API_KEY 未配置，返回本地占位模型"
    }
  };
}

module.exports = { process3DJob };
