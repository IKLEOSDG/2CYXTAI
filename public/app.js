const imageInput = document.getElementById("imageInput");
const styleEl = document.getElementById("style");
const sceneEl = document.getElementById("scene");
const intensityEl = document.getElementById("intensity");
const intensityValEl = document.getElementById("intensityVal");
const promptEl = document.getElementById("prompt");
const generateBtn = document.getElementById("generateBtn");
const resetBtn = document.getElementById("resetBtn");
const planTitle = document.getElementById("planTitle");
const planReason = document.getElementById("planReason");
const planJson = document.getElementById("planJson");

const canvas = document.getElementById("canvas");
const ctx = canvas.getContext("2d");

let originalImage = null;

intensityEl.addEventListener("input", () => {
  intensityValEl.textContent = intensityEl.value;
});

imageInput.addEventListener("change", () => {
  const file = imageInput.files?.[0];
  if (!file) return;
  const reader = new FileReader();
  reader.onload = () => {
    const img = new Image();
    img.onload = () => {
      originalImage = img;
      fitCanvas(img);
      drawWithAdjustments({
        brightness: 0,
        contrast: 0,
        saturation: 0,
        hueRotate: 0,
        blur: 0,
        vignette: 0
      });
    };
    img.src = reader.result;
  };
  reader.readAsDataURL(file);
});

resetBtn.addEventListener("click", () => {
  if (!originalImage) return;
  drawWithAdjustments({
    brightness: 0,
    contrast: 0,
    saturation: 0,
    hueRotate: 0,
    blur: 0,
    vignette: 0
  });
});

generateBtn.addEventListener("click", async () => {
  if (!originalImage) {
    alert("请先上传图片");
    return;
  }

  generateBtn.disabled = true;
  generateBtn.textContent = "生成中...";

  try {
    const payload = {
      prompt: promptEl.value.trim(),
      style: styleEl.value,
      intensity: Number(intensityEl.value),
      scene: sceneEl.value,
      imageMeta: {
        width: originalImage.naturalWidth,
        height: originalImage.naturalHeight
      }
    };

    const resp = await fetch("/api/retouch-plan", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload)
    });

    const data = await resp.json();

    if (!resp.ok) {
      throw new Error(data?.error || "生成失败");
    }

    const adj = normalizeAdjustments(data.adjustments || {});
    planTitle.textContent = data.title || "未命名方案";
    planReason.textContent = data.reason || "";
    planJson.textContent = JSON.stringify({ ...data, adjustments: adj }, null, 2);

    drawWithAdjustments(adj);
  } catch (err) {
    alert(err.message);
  } finally {
    generateBtn.disabled = false;
    generateBtn.textContent = "AI 生成方案";
  }
});

function fitCanvas(img) {
  const maxWidth = 1200;
  const maxHeight = 900;
  let w = img.naturalWidth;
  let h = img.naturalHeight;
  const scale = Math.min(maxWidth / w, maxHeight / h, 1);
  w = Math.round(w * scale);
  h = Math.round(h * scale);
  canvas.width = w;
  canvas.height = h;
}

function normalizeAdjustments(input) {
  return {
    brightness: clampNumber(input.brightness, -100, 100, 0),
    contrast: clampNumber(input.contrast, -100, 100, 0),
    saturation: clampNumber(input.saturation, -100, 100, 0),
    hueRotate: clampNumber(input.hueRotate, -180, 180, 0),
    blur: clampNumber(input.blur, 0, 10, 0),
    vignette: clampNumber(input.vignette, 0, 100, 0)
  };
}

function clampNumber(value, min, max, fallback) {
  const n = Number(value);
  if (Number.isNaN(n)) return fallback;
  return Math.max(min, Math.min(max, n));
}

function drawWithAdjustments(adj) {
  if (!originalImage) return;

  ctx.save();
  ctx.clearRect(0, 0, canvas.width, canvas.height);

  const filter = [
    `brightness(${100 + adj.brightness}%)`,
    `contrast(${100 + adj.contrast}%)`,
    `saturate(${100 + adj.saturation}%)`,
    `hue-rotate(${adj.hueRotate}deg)`,
    `blur(${adj.blur}px)`
  ].join(" ");

  ctx.filter = filter;
  ctx.drawImage(originalImage, 0, 0, canvas.width, canvas.height);
  ctx.restore();

  if (adj.vignette > 0) {
    const gradient = ctx.createRadialGradient(
      canvas.width / 2,
      canvas.height / 2,
      Math.min(canvas.width, canvas.height) * 0.2,
      canvas.width / 2,
      canvas.height / 2,
      Math.max(canvas.width, canvas.height) * 0.65
    );
    gradient.addColorStop(0, "rgba(0,0,0,0)");
    gradient.addColorStop(1, `rgba(0,0,0,${adj.vignette / 180})`);
    ctx.fillStyle = gradient;
    ctx.fillRect(0, 0, canvas.width, canvas.height);
  }
}
