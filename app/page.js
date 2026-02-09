"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import BeforeAfterCompare from "@/components/BeforeAfterCompare";
import MaskPainter from "@/components/MaskPainter";
import HistoryPanel from "@/components/HistoryPanel";
import EffectsOverlay from "@/components/EffectsOverlay";
import ThreeDTab from "@/components/ThreeDTab";
import { composeEffects } from "@/lib/effects";

const API_BASE = process.env.NEXT_PUBLIC_API_BASE_URL || "http://localhost:3001";
const HISTORY_KEY = "cos-retouch-history-v1";

const presets = ["棚拍清透", "漫展霓虹", "特摄硬光"];
const modes = ["脸部修图", "光影调节", "背景特效"];
const cosTypes = ["普通COS", "特摄COS"];

export default function Page() {
  const [tab, setTab] = useState("edit");
  const [imageFile, setImageFile] = useState(null);
  const [imagePreview, setImagePreview] = useState("");
  const [resultUrl, setResultUrl] = useState("");
  const [mode, setMode] = useState(modes[0]);
  const [cosType, setCosType] = useState(cosTypes[0]);
  const [preset, setPreset] = useState(presets[0]);
  const [strength, setStrength] = useState(60);
  const [instructions, setInstructions] = useState("保留妆容与假发细节，提升人物主体质感");
  const [job, setJob] = useState({ id: "", status: "idle" });
  const [split, setSplit] = useState(50);
  const [history, setHistory] = useState([]);
  const [effects, setEffects] = useState({ enabled: ["halo"], intensity: 45, blendMode: "screen" });
  const [exportUrl, setExportUrl] = useState("");

  const maskRef = useRef(null);

  useEffect(() => {
    const raw = localStorage.getItem(HISTORY_KEY);
    if (raw) {
      try {
        setHistory(JSON.parse(raw));
      } catch {
        setHistory([]);
      }
    }
  }, []);

  useEffect(() => {
    if (!resultUrl) return;
    composeEffects(resultUrl, effects).then((url) => {
      setExportUrl(url);
    });
  }, [resultUrl, effects]);

  const canSubmit = useMemo(() => imageFile && job.status !== "processing", [imageFile, job.status]);

  function onImage(file) {
    if (!file) return;
    setImageFile(file);
    const url = URL.createObjectURL(file);
    setImagePreview(url);
    setResultUrl("");
    setExportUrl("");
    setJob({ id: "", status: "idle" });
  }

  async function submitEdit() {
    if (!imageFile) return;
    const form = new FormData();
    form.append("image", imageFile);

    const maskBlob = await maskRef.current?.exportMaskBlob();
    if (maskBlob && maskBlob.size > 0) {
      form.append("mask", maskBlob, "mask.png");
    }

    form.append(
      "params",
      JSON.stringify({
        mode,
        cosType,
        preset,
        strength,
        instructions
      })
    );

    const resp = await fetch(`${API_BASE}/api/edit`, { method: "POST", body: form });
    const data = await resp.json();
    if (!resp.ok) {
      alert(data.error || "提交失败");
      return;
    }

    const jobId = data.jobId;
    setJob({ id: jobId, status: "queued" });
    pollJob(jobId);
  }

  function pollJob(jobId) {
    const timer = setInterval(async () => {
      const resp = await fetch(`${API_BASE}/api/job/${jobId}`);
      const data = await resp.json();
      setJob({ id: jobId, status: data.status });
      if (data.status === "done" || data.status === "error") {
        clearInterval(timer);
        if (data.status === "done") {
          const url = `${API_BASE}${data.resultUrl}`;
          setResultUrl(url);
          setExportUrl(url);

          const record = {
            jobId,
            mode,
            cosType,
            preset,
            strength,
            instructions,
            resultUrl: url,
            createdAt: Date.now()
          };
          const next = [record, ...history].slice(0, 20);
          setHistory(next);
          localStorage.setItem(HISTORY_KEY, JSON.stringify(next));
        }
      }
    }, 1200);
  }

  function loadHistory(item) {
    setMode(item.mode);
    setCosType(item.cosType || cosTypes[0]);
    setPreset(item.preset);
    setStrength(item.strength);
    setInstructions(item.instructions || "");
    setResultUrl(item.resultUrl);
    setExportUrl(item.resultUrl);
  }

  return (
    <main className="mx-auto max-w-[1500px] p-4 md:p-6">
      <header className="mb-4 flex items-center justify-between rounded-2xl border border-line/80 bg-panel/80 px-4 py-3 shadow-glow">
        <div>
          <h1 className="text-xl font-bold text-peach md:text-2xl">COS修图AI网页</h1>
          <p className="text-xs text-slate-300">普通COS / 特摄COS预设 | 脸部精修 + 光影调节 + 背景特效 + 3D建模</p>
        </div>
        <div className="flex gap-2 text-sm">
          <button className={`rounded-lg px-3 py-1 ${tab === "edit" ? "bg-neon text-ink" : "bg-ink"}`} onClick={() => setTab("edit")}>修图</button>
          <button className={`rounded-lg px-3 py-1 ${tab === "3d" ? "bg-flame text-ink" : "bg-ink"}`} onClick={() => setTab("3d")}>建模</button>
        </div>
      </header>

      {tab === "3d" ? (
        <ThreeDTab />
      ) : (
        <section className="grid gap-4 lg:grid-cols-[410px_1fr_300px]">
          <div className="space-y-3 rounded-xl border border-line/80 bg-panel/80 p-4">
            <label className="block text-sm">
              上传原图（jpg/png）
              <input className="mt-1 w-full rounded border border-line bg-ink p-2" type="file" accept="image/png,image/jpeg" onChange={(e) => onImage(e.target.files?.[0])} />
            </label>

            <label className="block text-sm">
              COS类型
              <select className="mt-1 w-full rounded border border-line bg-ink p-2" value={cosType} onChange={(e) => setCosType(e.target.value)}>
                {cosTypes.map((c) => <option key={c} value={c}>{c}</option>)}
              </select>
            </label>

            <label className="block text-sm">
              修图模式
              <select className="mt-1 w-full rounded border border-line bg-ink p-2" value={mode} onChange={(e) => setMode(e.target.value)}>
                {modes.map((m) => <option key={m} value={m}>{m}</option>)}
              </select>
            </label>

            <label className="block text-sm">
              预设
              <select className="mt-1 w-full rounded border border-line bg-ink p-2" value={preset} onChange={(e) => setPreset(e.target.value)}>
                {presets.map((p) => <option key={p} value={p}>{p}</option>)}
              </select>
            </label>

            <label className="block text-sm">
              强度 {strength}
              <input className="w-full" type="range" min={0} max={100} value={strength} onChange={(e) => setStrength(Number(e.target.value))} />
            </label>

            <label className="block text-sm">
              指令
              <textarea className="mt-1 min-h-20 w-full rounded border border-line bg-ink p-2" value={instructions} onChange={(e) => setInstructions(e.target.value)} />
            </label>

            <div className="grid grid-cols-2 gap-2">
              <button className="rounded bg-neon px-3 py-2 text-ink disabled:opacity-40" onClick={submitEdit} disabled={!canSubmit}>提交任务</button>
              <button className="rounded bg-slate-700 px-3 py-2" onClick={() => maskRef.current?.clearMask()}>清空Mask</button>
              <button className="rounded bg-slate-700 px-3 py-2 text-xs" onClick={() => maskRef.current?.quickMask("face")}>仅脸部</button>
              <button className="rounded bg-slate-700 px-3 py-2 text-xs" onClick={() => maskRef.current?.quickMask("skin")}>仅皮肤</button>
              <button className="col-span-2 rounded bg-slate-700 px-3 py-2 text-xs" onClick={() => maskRef.current?.quickMask("background")}>仅背景</button>
            </div>

            <div className="rounded border border-line/60 bg-ink/60 p-2 text-xs text-slate-300">Job: {job.id || "-"} | 状态: {job.status}</div>
          </div>

          <div className="space-y-3">
            <BeforeAfterCompare beforeUrl={imagePreview} afterUrl={exportUrl || resultUrl} split={split} />
            <label className="block text-xs text-slate-300">Before / After 对比滑块 {split}%
              <input className="w-full" type="range" min={0} max={100} value={split} onChange={(e) => setSplit(Number(e.target.value))} />
            </label>
            <MaskPainter ref={maskRef} imageUrl={imagePreview} />
          </div>

          <div className="space-y-3">
            <EffectsOverlay effects={effects} setEffects={setEffects} />
            <HistoryPanel items={history} onPick={loadHistory} />
            <div className="rounded-xl border border-line/80 bg-panel/70 p-3 text-sm">
              <div className="mb-2 font-semibold">导出下载</div>
              {exportUrl || resultUrl ? <a className="text-neon underline" download="cos-retouch-result.png" href={exportUrl || resultUrl}>下载结果图</a> : <span className="text-slate-400">暂无结果</span>}
            </div>
          </div>
        </section>
      )}
    </main>
  );
}
