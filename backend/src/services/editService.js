const { AdapterQwenImageEdit } = require("../adapters/adapterQwenImageEdit");
const { AdapterSeedEdit } = require("../adapters/adapterSeedEdit");

const qwenAdapter = new AdapterQwenImageEdit();
const seedAdapter = new AdapterSeedEdit();

async function processEditJob(payload) {
  const { imageBuffer, params } = payload;

  if (!imageBuffer) {
    throw new Error("缺少 image 文件");
  }

  if (params.mode === "背景特效" || params.mode === "光影调节") {
    try {
      return await seedAdapter.run(payload);
    } catch {
      return qwenAdapter.run(payload);
    }
  }

  return qwenAdapter.run(payload);
}

module.exports = { processEditJob };
