"use client";

import { useState } from "react";

const API_BASE = process.env.NEXT_PUBLIC_API_BASE_URL || "http://localhost:3001";

export default function ThreeDTab() {
  const [files, setFiles] = useState([]);
  const [jobId, setJobId] = useState("");
  const [status, setStatus] = useState("");
  const [download, setDownload] = useState(null);

  async function submit() {
    if (!files.length) return;
    const form = new FormData();
    files.slice(0, 10).forEach((f) => form.append("images", f));
    const resp = await fetch(`${API_BASE}/api/3d`, { method: "POST", body: form });
    const data = await resp.json();
    if (!resp.ok) {
      setStatus(data.error || "提交失败");
      return;
    }
    setJobId(data.jobId);
    setStatus("queued");
    pollJob(data.jobId);
  }

  async function pollJob(id) {
    const timer = setInterval(async () => {
      const r = await fetch(`${API_BASE}/api/job/${id}`);
      const d = await r.json();
      setStatus(d.status);
      if (d.status === "done" || d.status === "error") {
        clearInterval(timer);
        if (d.resultUrl) setDownload(d.resultUrl);
      }
    }, 1200);
  }

  return (
    <div className="space-y-3 rounded-xl border border-line/80 bg-panel/70 p-4">
      <h3 className="text-lg font-semibold">建模模块（Tripo）</h3>
      <input type="file" accept="image/png,image/jpeg" multiple onChange={(e) => setFiles(Array.from(e.target.files || []).slice(0, 10))} />
      <button className="rounded bg-flame px-3 py-1 text-ink" onClick={submit}>提交 3D 任务</button>
      <div className="text-sm text-slate-300">Job: {jobId || "-"} / 状态: {status || "-"}</div>
      {download ? (
        <a className="text-neon underline" href={`${API_BASE}${download}`} target="_blank">下载模型（glb/obj）</a>
      ) : null}
    </div>
  );
}
