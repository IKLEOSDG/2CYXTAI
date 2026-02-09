"use client";

export default function BeforeAfterCompare({ beforeUrl, afterUrl, split }) {
  if (!beforeUrl) {
    return <div className="flex h-80 items-center justify-center rounded-xl border border-dashed border-line/70 text-sm text-slate-400">请先上传图片</div>;
  }

  return (
    <div className="relative overflow-hidden rounded-xl border border-line bg-ink">
      <img src={beforeUrl} alt="before" className="block w-full" />
      {afterUrl ? (
        <div className="pointer-events-none absolute inset-0 overflow-hidden" style={{ width: `${split}%` }}>
          <img src={afterUrl} alt="after" className="h-full w-full object-cover" />
        </div>
      ) : null}
      <div className="pointer-events-none absolute inset-y-0 z-10" style={{ left: `${split}%` }}>
        <div className="h-full w-[2px] bg-neon" />
      </div>
      <div className="absolute left-3 top-3 rounded bg-black/55 px-2 py-1 text-xs">Before</div>
      <div className="absolute right-3 top-3 rounded bg-black/55 px-2 py-1 text-xs">After</div>
    </div>
  );
}
