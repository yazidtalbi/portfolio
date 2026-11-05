import { useEffect, useMemo, useState } from 'react';

type TargetName = 'model' | 'content' | 'title' | 'intro' | 'principles' | 'blur' | 'principle1' | 'principle2' | 'principle3' | 'principle4' | 'principle5';
type Controls = { x: number; y: number; scale: number; width: number };
type LayoutState = Record<TargetName, Controls>;

const STORAGE_KEY = 'yazid-philosophy-layout-v13';
const defaults: LayoutState = {
  model: { x: 180, y: -7, scale: 1.78, width: 100 },
  content: { x: 56, y: 0, scale: 1, width: 100 },
  title: { x: 19, y: 0, scale: 1, width: 100 },
  intro: { x: 167, y: 0, scale: 1, width: 100 },
  principles: { x: 167, y: 0, scale: 1, width: 100 },
  blur: { x: -161, y: 9, scale: 1.03, width: 244 },
  principle1: { x: 0, y: 0, scale: 1, width: 100 },
  principle2: { x: 0, y: 0, scale: 1, width: 100 },
  principle3: { x: 0, y: 0, scale: 1, width: 100 },
  principle4: { x: 0, y: 0, scale: 1, width: 100 },
  principle5: { x: 0, y: 0, scale: 1, width: 100 },
};

const targetLabels: Record<TargetName, string> = {
  model: '3D model',
  content: 'Content column',
  title: 'Title',
  intro: 'Intro copy',
  principles: 'Principles list',
  blur: 'Accordion blur',
  principle1: 'Accordion ١ · Empathizing',
  principle2: 'Accordion ٢ · Defining',
  principle3: 'Accordion ٣ · Ideating',
  principle4: 'Accordion ٤ · Prototyping',
  principle5: 'Accordion ٥ · Testing',
};

function applyLayout(layout: LayoutState) {
  (Object.keys(layout) as TargetName[]).forEach(name => {
    const element = document.querySelector<HTMLElement>(`[data-philosophy-element="${name}"]`);
    if (!element) return;
    const value = layout[name];
    element.style.transformOrigin = 'center center';
    element.style.transform = `translate3d(${value.x}px, ${value.y}px, 0) scale(${value.scale})`;
    element.style.width = `${value.width}%`;
    element.style.marginInline = 'auto';
  });
}

export default function PhilosophyLayoutTool() {
  const [enabled, setEnabled] = useState(false);
  const [open, setOpen] = useState(true);
  const [target, setTarget] = useState<TargetName>('model');
  const [layout, setLayout] = useState<LayoutState>(defaults);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const isEnabled = params.get('philosophyTool') === '1';
    setEnabled(isEnabled);
    if (!isEnabled) return;
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved) setLayout({ ...defaults, ...JSON.parse(saved) });
    } catch { /* Keep defaults when saved data is invalid. */ }
  }, []);

  useEffect(() => {
    if (!enabled) return;
    applyLayout(layout);
    localStorage.setItem(STORAGE_KEY, JSON.stringify(layout));
  }, [enabled, layout]);

  const current = layout[target];
  const output = useMemo(() => JSON.stringify(layout, null, 2), [layout]);
  if (!enabled) return null;

  const update = (key: keyof Controls, value: number) => {
    setLayout(previous => ({ ...previous, [target]: { ...previous[target], [key]: value } }));
  };
  const resetTarget = () => setLayout(previous => ({ ...previous, [target]: { ...defaults[target] } }));
  const resetAll = () => setLayout(structuredClone(defaults));
  const copy = async () => {
    await navigator.clipboard.writeText(output);
    setCopied(true);
    window.setTimeout(() => setCopied(false), 1400);
  };

  return (
    <aside className="fixed bottom-4 right-4 z-[9999] w-[min(340px,calc(100vw-2rem))] rounded-2xl border border-white/15 bg-[#17120f]/95 font-sans text-white shadow-2xl backdrop-blur-xl">
      <button type="button" onClick={() => setOpen(value => !value)} className="flex w-full items-center justify-between px-4 py-3 text-left text-sm font-semibold">
        <span>Philosophy layout tool</span><span className="text-white/55">{open ? '−' : '+'}</span>
      </button>
      {open && <div className="border-t border-white/10 p-4">
        <label className="block text-[10px] font-semibold uppercase tracking-[.16em] text-white/50">Element</label>
        <select value={target} onChange={event => setTarget(event.target.value as TargetName)} className="mt-2 w-full rounded-lg border border-white/15 bg-white/10 px-3 py-2 text-sm text-white outline-none">
          {(Object.keys(targetLabels) as TargetName[]).map(name => <option key={name} value={name} className="bg-[#17120f]">{targetLabels[name]}</option>)}
        </select>

        <div className="mt-4 space-y-3">
          <Control label="Horizontal" value={current.x} min={target === 'blur' ? -900 : -500} max={target === 'blur' ? 900 : 500} step={1} suffix="px" onChange={value => update('x', value)} />
          <Control label="Vertical" value={current.y} min={-500} max={500} step={1} suffix="px" onChange={value => update('y', value)} />
          <Control label="Scale" value={current.scale} min={0.25} max={2} step={0.01} onChange={value => update('scale', value)} />
          <Control label="Width" value={current.width} min={30} max={target === 'blur' ? 400 : 150} step={1} suffix="%" onChange={value => update('width', value)} />
        </div>

        <div className="mt-4 grid grid-cols-3 gap-2">
          <button type="button" onClick={resetTarget} className="rounded-lg bg-white/10 px-2 py-2 text-xs hover:bg-white/15">Reset item</button>
          <button type="button" onClick={resetAll} className="rounded-lg bg-white/10 px-2 py-2 text-xs hover:bg-white/15">Reset all</button>
          <button type="button" onClick={copy} className="rounded-lg bg-[#d49d1d] px-2 py-2 text-xs font-semibold text-[#17120f] hover:bg-[#e2ae35]">{copied ? 'Copied' : 'Copy JSON'}</button>
        </div>
        <details className="mt-3 text-xs text-white/60">
          <summary className="cursor-pointer select-none py-1">Current values</summary>
          <pre className="mt-2 max-h-44 overflow-auto rounded-lg bg-black/30 p-3 text-[10px] leading-relaxed text-white/75">{output}</pre>
        </details>
      </div>}
    </aside>
  );
}

function Control({ label, value, min, max, step, suffix = '', onChange }: { label: string; value: number; min: number; max: number; step: number; suffix?: string; onChange: (value: number) => void }) {
  return <label className="block"><span className="mb-1 flex items-center justify-between text-xs"><span className="text-white/65">{label}</span><span className="tabular-nums">{value}{suffix}</span></span><input type="range" value={value} min={min} max={max} step={step} onChange={event => onChange(Number(event.target.value))} className="h-1.5 w-full cursor-ew-resize accent-[#d49d1d]" /></label>;
}
