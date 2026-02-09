export async function composeEffects(imageUrl, effects) {
  if (!imageUrl) return imageUrl;

  const img = new Image();
  img.crossOrigin = "anonymous";
  await new Promise((resolve, reject) => {
    img.onload = resolve;
    img.onerror = reject;
    img.src = imageUrl;
  });

  const canvas = document.createElement("canvas");
  canvas.width = img.width;
  canvas.height = img.height;
  const ctx = canvas.getContext("2d");
  ctx.drawImage(img, 0, 0);

  const alpha = effects.intensity / 100;
  ctx.globalCompositeOperation = effects.blendMode;

  if (effects.enabled.includes("smoke")) {
    const g = ctx.createRadialGradient(canvas.width * 0.3, canvas.height * 0.7, 10, canvas.width * 0.3, canvas.height * 0.7, canvas.width * 0.45);
    g.addColorStop(0, `rgba(190,220,255,${0.35 * alpha})`);
    g.addColorStop(1, "rgba(0,0,0,0)");
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, canvas.width, canvas.height);
  }

  if (effects.enabled.includes("spark")) {
    for (let i = 0; i < 90; i += 1) {
      const x = Math.random() * canvas.width;
      const y = Math.random() * canvas.height;
      ctx.fillStyle = `rgba(255,190,120,${0.12 * alpha})`;
      ctx.fillRect(x, y, 2, 2);
    }
  }

  if (effects.enabled.includes("halo")) {
    const h = ctx.createRadialGradient(canvas.width * 0.7, canvas.height * 0.2, 10, canvas.width * 0.7, canvas.height * 0.2, canvas.width * 0.32);
    h.addColorStop(0, `rgba(124,255,248,${0.42 * alpha})`);
    h.addColorStop(1, "rgba(0,0,0,0)");
    ctx.fillStyle = h;
    ctx.fillRect(0, 0, canvas.width, canvas.height);
  }

  if (effects.enabled.includes("hud")) {
    ctx.strokeStyle = `rgba(134,242,255,${0.2 * alpha})`;
    ctx.lineWidth = Math.max(1, Math.round(canvas.width / 500));
    ctx.strokeRect(canvas.width * 0.1, canvas.height * 0.1, canvas.width * 0.8, canvas.height * 0.8);
    ctx.beginPath();
    ctx.moveTo(canvas.width * 0.5, 0);
    ctx.lineTo(canvas.width * 0.5, canvas.height);
    ctx.moveTo(0, canvas.height * 0.5);
    ctx.lineTo(canvas.width, canvas.height * 0.5);
    ctx.stroke();
  }

  return canvas.toDataURL("image/png");
}
