const path = require("path");
const express = require("express");
require("dotenv").config();

const app = express();
const PORT = process.env.PORT || 3000;

app.use(express.json({ limit: "2mb" }));
app.use(express.static(path.join(__dirname, "public")));

app.post("/api/retouch-plan", async (req, res) => {
  try {
    const { prompt = "", style = "", intensity = 50, scene = "", imageMeta = {} } = req.body || {};

    if (!process.env.DEEPSEEK_API_KEY) {
      return res.status(400).json({
        error: "Missing DEEPSEEK_API_KEY. Please set it in .env."
      });
    }

    const systemPrompt = [
      "你是一个二次元修图引擎，专门输出可执行的修图参数。",
      "你必须严格输出 JSON，不要输出 markdown。",
      "输出格式: {",
      '  "title": "方案名",',
      '  "reason": "一句话说明",',
      '  "adjustments": {',
      '    "brightness": -100..100,',
      '    "contrast": -100..100,',
      '    "saturation": -100..100,',
      '    "hueRotate": -180..180,',
      '    "blur": 0..10,',
      '    "vignette": 0..100',
      "  }",
      "}",
      "请基于用户需求生成安全、审美统一、偏二次元的方案。"
    ].join("\n");

    const userPrompt = {
      prompt,
      style,
      intensity,
      scene,
      imageMeta
    };

    const upstreamResp = await fetch("https://api.deepseek.com/v1/chat/completions", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${process.env.DEEPSEEK_API_KEY}`
      },
      body: JSON.stringify({
        model: process.env.DEEPSEEK_MODEL || "deepseek-chat",
        temperature: 0.7,
        response_format: { type: "json_object" },
        messages: [
          { role: "system", content: systemPrompt },
          { role: "user", content: JSON.stringify(userPrompt) }
        ]
      })
    });

    if (!upstreamResp.ok) {
      const details = await upstreamResp.text();
      return res.status(502).json({ error: "DeepSeek request failed", details });
    }

    const data = await upstreamResp.json();
    const content = data?.choices?.[0]?.message?.content;

    if (!content) {
      return res.status(500).json({ error: "DeepSeek returned empty content" });
    }

    let parsed;
    try {
      parsed = JSON.parse(content);
    } catch {
      return res.status(500).json({ error: "Invalid JSON from DeepSeek", raw: content });
    }

    return res.json(parsed);
  } catch (error) {
    return res.status(500).json({ error: "Server error", message: error.message });
  }
});

app.get("*", (req, res) => {
  res.sendFile(path.join(__dirname, "public", "index.html"));
});

app.listen(PORT, () => {
  console.log(`ACG Retouch prototype running at http://localhost:${PORT}`);
});
