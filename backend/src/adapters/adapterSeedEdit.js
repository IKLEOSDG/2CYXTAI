class AdapterSeedEdit {
  constructor(config = {}) {
    this.apiKey = config.apiKey || process.env.SEED_API_KEY;
    this.apiBase = config.apiBase || process.env.SEED_API_BASE || "";
  }

  async run() {
    throw new Error("Adapter_SeedEdit 当前为占位实现，请先配置火山方舟 SeedEdit 3.0 接口");
  }
}

module.exports = { AdapterSeedEdit };
