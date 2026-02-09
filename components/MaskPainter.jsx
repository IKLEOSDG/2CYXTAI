"use client";

import { forwardRef, useEffect, useImperativeHandle, useRef, useState } from "react";

const MaskPainter = forwardRef(function MaskPainter({ imageUrl }, ref) {
  const canvasRef = useRef(null);
  const [drawing, setDrawing] = useState(false);
  const [brush, setBrush] = useState(28);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    const img = new Image();
    img.onload = () => {
      const ratio = img.width / img.height;
      const width = 420;
      const height = Math.round(width / ratio);
      canvas.width = width;
      canvas.height = height;
      ctx.fillStyle = "black";
      ctx.fillRect(0, 0, width, height);
    };

    if (imageUrl) {
      img.src = imageUrl;
    }
  }, [imageUrl]);

  useImperativeHandle(ref, () => ({
    async exportMaskBlob() {
      if (!canvasRef.current) return null;
      return new Promise((resolve) => {
        canvasRef.current.toBlob((blob) => resolve(blob), "image/png");
      });
    },
    clearMask() {
      const canvas = canvasRef.current;
      if (!canvas) return;
      const ctx = canvas.getContext("2d");
      ctx.fillStyle = "black";
      ctx.fillRect(0, 0, canvas.width, canvas.height);
    },
    quickMask(type) {
      const canvas = canvasRef.current;
      if (!canvas) return;
      const ctx = canvas.getContext("2d");
      ctx.fillStyle = "black";
      ctx.fillRect(0, 0, canvas.width, canvas.height);
      ctx.fillStyle = "white";

      if (type === "background") {
        ctx.fillRect(0, 0, canvas.width, canvas.height);
      } else if (type === "face") {
        ctx.beginPath();
        ctx.ellipse(canvas.width / 2, canvas.height * 0.35, canvas.width * 0.14, canvas.height * 0.17, 0, 0, Math.PI * 2);
        ctx.fill();
      } else if (type === "skin") {
        ctx.beginPath();
        ctx.ellipse(canvas.width / 2, canvas.height * 0.44, canvas.width * 0.2, canvas.height * 0.24, 0, 0, Math.PI * 2);
        ctx.fill();
      }
    }
  }));

  function getPoint(e) {
    const canvas = canvasRef.current;
    if (!canvas) return { x: 0, y: 0 };
    const rect = canvas.getBoundingClientRect();
    return {
      x: ((e.clientX - rect.left) / rect.width) * canvas.width,
      y: ((e.clientY - rect.top) / rect.height) * canvas.height
    };
  }

  function onPointerDown(e) {
    setDrawing(true);
    const p = getPoint(e);
    drawAt(p.x, p.y);
  }

  function onPointerMove(e) {
    if (!drawing) return;
    const p = getPoint(e);
    drawAt(p.x, p.y);
  }

  function onPointerUp() {
    setDrawing(false);
  }

  function drawAt(x, y) {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    ctx.fillStyle = "white";
    ctx.beginPath();
    ctx.arc(x, y, brush, 0, Math.PI * 2);
    ctx.fill();
  }

  return (
    <div className="rounded-xl border border-line/80 bg-panel/70 p-3">
      <div className="mb-2 flex items-center justify-between text-xs text-slate-300">
        <span>Mask 涂抹（白=生效区域）</span>
        <label className="flex items-center gap-2">
          画笔
          <input
            type="range"
            min={8}
            max={64}
            value={brush}
            onChange={(e) => setBrush(Number(e.target.value))}
          />
        </label>
      </div>
      <canvas
        ref={canvasRef}
        className="w-full rounded-lg border border-line bg-black"
        onPointerDown={onPointerDown}
        onPointerMove={onPointerMove}
        onPointerUp={onPointerUp}
        onPointerLeave={onPointerUp}
      />
    </div>
  );
});

export default MaskPainter;
