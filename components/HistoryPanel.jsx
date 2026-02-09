"use client";

export default function HistoryPanel({ items, onPick }) {
  return (
    <div className="rounded-xl border border-line/80 bg-panel/70 p-3">
      <div className="mb-2 text-sm font-semibold">历史记录（localStorage）</div>
      <div className="max-h-60 space-y-2 overflow-auto pr-1">
        {items.length === 0 ? <div className="text-xs text-slate-400">暂无历史任务</div> : null}
        {items.map((item) => (
          <button
            key={item.jobId}
            className="w-full rounded-lg border border-line/70 bg-ink/70 p-2 text-left text-xs hover:border-neon/70"
            onClick={() => onPick(item)}
          >
            <div className="mb-1 line-clamp-1 text-slate-100">{item.cosType || "普通COS"} / {item.preset} / {item.mode}</div>
            <div className="text-slate-400">{new Date(item.createdAt).toLocaleString()}</div>
          </button>
        ))}
      </div>
    </div>
  );
}
