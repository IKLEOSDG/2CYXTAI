"use client";

const blendModes = ["screen", "overlay", "soft-light"];

export default function EffectsOverlay({ effects, setEffects }) {
  return (
    <div className="rounded-xl border border-line/80 bg-panel/70 p-3 text-xs">
      <div className="mb-2 text-sm font-semibold">特效合成（前端图层）</div>
      <div className="grid grid-cols-2 gap-2">
        {["smoke", "spark", "halo", "hud"].map((key) => (
          <label key={key} className="flex items-center gap-2 rounded border border-line/70 p-2">
            <input
              type="checkbox"
              checked={effects.enabled.includes(key)}
              onChange={(e) => {
                const next = e.target.checked
                  ? [...effects.enabled, key]
                  : effects.enabled.filter((v) => v !== key);
                setEffects({ ...effects, enabled: next });
              }}
            />
            {key}
          </label>
        ))}
      </div>
      <div className="mt-2 space-y-2">
        <label className="block">
          强度 {effects.intensity}
          <input
            className="w-full"
            type="range"
            min={0}
            max={100}
            value={effects.intensity}
            onChange={(e) => setEffects({ ...effects, intensity: Number(e.target.value) })}
          />
        </label>
        <label className="block">
          混合模式
          <select
            className="mt-1 w-full rounded border border-line bg-ink p-1"
            value={effects.blendMode}
            onChange={(e) => setEffects({ ...effects, blendMode: e.target.value })}
          >
            {blendModes.map((m) => (
              <option key={m} value={m}>{m}</option>
            ))}
          </select>
        </label>
      </div>
    </div>
  );
}
