import { useState, useRef, useEffect, useCallback } from 'react';

type CornerKey = 'tl' | 'tr' | 'bl' | 'br';
interface Point { x: number; y: number; }
interface Corners { tl: Point; tr: Point; bl: Point; br: Point; }

const LS_KEY = 'cardWarpSave_v1';

interface SavedData {
  localFrac: Corners;
  matrix3d: string;
  savedAt: string;
}

function computeMatrix3d(w: number, h: number, c: Corners): string {
  if (!w || !h) return '';
  const { tl, tr, bl, br } = c;

  const x0 = tl.x, y0 = tl.y;
  const x1 = tr.x, y1 = tr.y;
  const x2 = bl.x, y2 = bl.y;
  const x3 = br.x, y3 = br.y;

  const dx1 = x1 - x3;
  const dx2 = x2 - x3;
  const dx3 = x0 - x1 + x3 - x2;
  const dy1 = y1 - y3;
  const dy2 = y2 - y3;
  const dy3 = y0 - y1 + y3 - y2;

  let h11, h21, h31, h12, h22, h32, h13, h23, h33;

  if (dx3 === 0 && dy3 === 0) {
    h11 = x1 - x0;
    h21 = y1 - y0;
    h31 = 0;
    h12 = x2 - x0;
    h22 = y2 - y0;
    h32 = 0;
    h13 = x0;
    h23 = y0;
    h33 = 1;
  } else {
    const det = dx1 * dy2 - dx2 * dy1;
    if (det === 0) return '';
    h31 = (dx3 * dy2 - dx2 * dy3) / det;
    h32 = (dx1 * dy3 - dx3 * dy1) / det;
    h11 = x1 - x0 + h31 * x1;
    h21 = y1 - y0 + h31 * y1;
    h12 = x2 - x0 + h32 * x2;
    h22 = y2 - y0 + h32 * y2;
    h13 = x0;
    h23 = y0;
    h33 = 1;
  }

  h11 /= w;
  h21 /= w;
  h31 /= w;
  h12 /= h;
  h22 /= h;
  h32 /= h;

  const f = (v: number) => parseFloat(v.toFixed(8));
  return `matrix3d(${f(h11)},${f(h21)},0,${f(h31)},${f(h12)},${f(h22)},0,${f(h32)},0,0,1,0,${f(h13)},${f(h23)},0,${f(h33)})`;
}

function loadSave(): SavedData | null {
  try {
    const raw = localStorage.getItem(LS_KEY);
    return raw ? (JSON.parse(raw) as SavedData) : null;
  } catch { return null; }
}

interface Props {
  cardRef: React.RefObject<HTMLDivElement>;
  onActiveChange: (active: boolean) => void;
  /** Called when the user saves a new warp; provides the matrix3d string */
  onSave?: (matrix3d: string) => void;
  /** Called when the user clears the saved warp */
  onClear?: () => void;
}

const LABELS: Record<CornerKey, string> = { tl: 'TL', tr: 'TR', bl: 'BL', br: 'BR' };

export default function CardWarpTool({ cardRef, onActiveChange, onSave, onClear }: Props) {
  const [isActive, setIsActive] = useState(false);
  const [copied, setCopied] = useState(false);
  const [saved, setSaved] = useState(false);
  const [hasSave, setHasSave] = useState(() => !!loadSave());
  const [corners, setCorners] = useState<Corners | null>(null);
  const [matrix3dStr, setMatrix3dStr] = useState('');
  const draggingRef = useRef<CornerKey | null>(null);
  const originRef = useRef<Point>({ x: 0, y: 0 });
  const naturalSizeRef = useRef<{ w: number; h: number }>({ w: 480, h: 270 });

  // NOTE: We do NOT apply the saved warp on mount here.
  // VideoSection's parallax RAF reads localStorage and applies it as the base transform.
  // This component is purely a dev tool to adjust and save the warp.

  const getNaturalRect = useCallback(() => {
    const card = cardRef.current;
    if (!card) return null;
    const savedT = card.style.transform;
    const savedP = card.style.perspective;
    card.style.transform = 'none';
    card.style.perspective = '';
    const rect = card.getBoundingClientRect();
    card.style.transform = savedT;
    card.style.perspective = savedP;
    return rect;
  }, [cardRef]);

  const initCorners = useCallback(() => {
    const card = cardRef.current;
    if (!card) return;
    // Strip all transforms to read natural position
    card.style.transform = 'none';
    card.style.perspective = '';
    const rect = card.getBoundingClientRect();
    card.style.transform = '';
    card.style.perspective = '';

    const { w, h } = { w: rect.width, h: rect.height };
    originRef.current = { x: rect.left, y: rect.top };
    naturalSizeRef.current = { w, h };

    // If there's saved data, pre-position handles at saved corners
    const data = loadSave();
    if (data) {
      const frac = data.localFrac;
      setCorners({
        tl: { x: rect.left + frac.tl.x * w, y: rect.top + frac.tl.y * h },
        tr: { x: rect.left + frac.tr.x * w, y: rect.top + frac.tr.y * h },
        bl: { x: rect.left + frac.bl.x * w, y: rect.top + frac.bl.y * h },
        br: { x: rect.left + frac.br.x * w, y: rect.top + frac.br.y * h },
      });
      // Re-apply saved matrix so it's visible while tool is open
      if (data.matrix3d) {
        card.style.transform = data.matrix3d;
        setMatrix3dStr(data.matrix3d);
      }
    } else {
      setCorners({
        tl: { x: rect.left, y: rect.top },
        tr: { x: rect.right, y: rect.top },
        bl: { x: rect.left, y: rect.bottom },
        br: { x: rect.right, y: rect.bottom },
      });
      setMatrix3dStr('');
    }
  }, [cardRef]);

  const activate = useCallback(() => {
    setIsActive(true);
    onActiveChange(true);
    setHasSave(!!loadSave());
    setTimeout(initCorners, 60);
  }, [initCorners, onActiveChange]);

  const deactivate = useCallback(() => {
    setIsActive(false);
    onActiveChange(false);
    // Clear direct style so the parallax RAF takes back control (using saved warp as base)
    const card = cardRef.current;
    if (card) {
      card.style.transform = '';
      card.style.perspective = '';
    }
    setCorners(null);
    setMatrix3dStr('');
  }, [cardRef, onActiveChange]);

  // Recompute and apply matrix3d when corners change
  useEffect(() => {
    if (!corners || !cardRef.current) return;
    const { x: ox, y: oy } = originRef.current;
    const { w, h } = naturalSizeRef.current;
    const local: Corners = {
      tl: { x: corners.tl.x - ox, y: corners.tl.y - oy },
      tr: { x: corners.tr.x - ox, y: corners.tr.y - oy },
      bl: { x: corners.bl.x - ox, y: corners.bl.y - oy },
      br: { x: corners.br.x - ox, y: corners.br.y - oy },
    };
    const m = computeMatrix3d(w, h, local);
    setMatrix3dStr(m);
    if (m) cardRef.current.style.transform = m;
  }, [corners, cardRef]);

  useEffect(() => {
    if (!isActive) return;
    const onMove = (e: MouseEvent) => {
      const key = draggingRef.current;
      if (!key) return;
      setCorners(prev => prev ? { ...prev, [key]: { x: e.clientX, y: e.clientY } } : prev);
    };
    const onUp = () => { draggingRef.current = null; };
    window.addEventListener('mousemove', onMove);
    window.addEventListener('mouseup', onUp);
    return () => {
      window.removeEventListener('mousemove', onMove);
      window.removeEventListener('mouseup', onUp);
    };
  }, [isActive]);

  const saveCoords = () => {
    if (!corners || !matrix3dStr) return;
    const { x: ox, y: oy } = originRef.current;
    const { w, h } = naturalSizeRef.current;
    const localFrac: Corners = {
      tl: { x: (corners.tl.x - ox) / w, y: (corners.tl.y - oy) / h },
      tr: { x: (corners.tr.x - ox) / w, y: (corners.tr.y - oy) / h },
      bl: { x: (corners.bl.x - ox) / w, y: (corners.bl.y - oy) / h },
      br: { x: (corners.br.x - ox) / w, y: (corners.br.y - oy) / h },
    };
    const data: SavedData = { localFrac, matrix3d: matrix3dStr, savedAt: new Date().toLocaleTimeString() };
    localStorage.setItem(LS_KEY, JSON.stringify(data));
    setHasSave(true);
    setSaved(true);
    setTimeout(() => setSaved(false), 2000);
    // Notify parent so RAF loop picks it up immediately without a reload
    onSave?.(matrix3dStr);
  };

  const clearSave = () => {
    localStorage.removeItem(LS_KEY);
    setHasSave(false);
    initCorners();
    if (cardRef.current) cardRef.current.style.transform = '';
    onClear?.();
  };

  const copyCSS = () => {
    if (!matrix3dStr) return;
    navigator.clipboard.writeText(`transform: ${matrix3dStr};`);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const savedData = loadSave();

  if (!isActive) {
    return (
      <button
        onClick={activate}
        className="flex items-center gap-2 bg-[#1D2C4A]/90 border border-[#D4AF37]/50 text-white rounded-full px-4 py-2 hover:bg-[#1D2C4A] transition-colors shadow-lg shadow-black/50 text-xs font-semibold mt-2"
      >
        <span style={{ fontSize: '11px' }}>⤢</span>
        <span>Corner Warp</span>
        {hasSave && <span className="w-2 h-2 rounded-full bg-green-400 ml-0.5" title="Saved warp active" />}
      </button>
    );
  }

  return (
    <>
      {corners && (
        <div className="fixed inset-0 pointer-events-none" style={{ zIndex: 99990 }}>
          <svg className="absolute inset-0 w-full h-full overflow-visible" style={{ pointerEvents: 'none' }}>
            <polygon
              points={`${corners.tl.x},${corners.tl.y} ${corners.tr.x},${corners.tr.y} ${corners.br.x},${corners.br.y} ${corners.bl.x},${corners.bl.y}`}
              fill="rgba(212,175,55,0.06)"
              stroke="rgba(212,175,55,0.65)"
              strokeWidth="1.5"
              strokeDasharray="7,5"
            />
            <line x1={corners.tl.x} y1={corners.tl.y} x2={corners.br.x} y2={corners.br.y} stroke="rgba(212,175,55,0.2)" strokeWidth="1" />
            <line x1={corners.tr.x} y1={corners.tr.y} x2={corners.bl.x} y2={corners.bl.y} stroke="rgba(212,175,55,0.2)" strokeWidth="1" />
          </svg>
          {(Object.keys(corners) as CornerKey[]).map(key => {
            const pt = corners[key];
            return (
              <div
                key={key}
                onMouseDown={e => { e.preventDefault(); e.stopPropagation(); draggingRef.current = key; }}
                className="absolute pointer-events-auto select-none"
                style={{ left: pt.x, top: pt.y, transform: 'translate(-50%,-50%)', zIndex: 99999, cursor: 'grab' }}
              >
                <div className="w-7 h-7 rounded-full border-2 border-[#D4AF37] bg-black/60 backdrop-blur-sm shadow-xl flex items-center justify-center hover:scale-110 transition-transform">
                  <div className="w-2.5 h-2.5 rounded-full bg-[#D4AF37]" />
                </div>
                <span className="absolute top-8 left-1/2 -translate-x-1/2 text-[9px] font-mono font-bold text-[#D4AF37] bg-black/70 px-1.5 py-0.5 rounded whitespace-nowrap">
                  {LABELS[key]}
                </span>
              </div>
            );
          })}
        </div>
      )}

      <div className="w-[300px] bg-black/90 backdrop-blur-md border border-[#D4AF37]/40 rounded-xl p-4 shadow-2xl flex flex-col gap-3 text-white text-xs font-sans mt-2" style={{ zIndex: 99995 }}>
        <div className="flex justify-between items-center border-b border-white/10 pb-2">
          <div className="flex items-center gap-2">
            <span className="font-serif font-bold text-sm tracking-wide text-[#D4AF37]">Corner Warp</span>
            {hasSave && (
              <span className="flex items-center gap-1 text-[9px] text-green-400 font-mono">
                <span className="w-1.5 h-1.5 rounded-full bg-green-400 inline-block" />
                default · {savedData?.savedAt}
              </span>
            )}
          </div>
          <button onClick={deactivate} className="text-white/60 hover:text-white text-sm font-bold px-1 transition-colors">✕</button>
        </div>

        <p className="text-white/50 text-[10px] leading-relaxed">
          Drag the 4 gold handles. <strong className="text-white/70">Saved warps are the permanent card default</strong> — applied every page load via the parallax system.
        </p>

        <div className="flex flex-col gap-1.5">
          <span className="text-[10px] text-white/50">Generated CSS:</span>
          <div className="bg-white/5 p-2 rounded border border-white/10 font-mono text-[9px] break-all select-all min-h-[36px]">
            {matrix3dStr
              ? `transform: ${matrix3dStr};`
              : <span className="text-white/30 italic">drag corners to generate…</span>
            }
          </div>
        </div>

        <div className="flex gap-2">
          <button
            onClick={saveCoords}
            disabled={!matrix3dStr}
            className={`flex-1 py-1.5 rounded font-bold text-center transition-colors text-[11px] ${
              saved ? 'bg-green-600 text-white'
              : matrix3dStr ? 'bg-[#D4AF37] text-black hover:bg-[#bfa030]'
              : 'bg-white/10 text-white/30 cursor-not-allowed'
            }`}
          >
            {saved ? '✓ Saved as Default!' : '💾 Set as Default'}
          </button>
          {hasSave && (
            <button
              onClick={clearSave}
              className="px-3 py-1.5 rounded border border-red-500/40 text-red-400 hover:text-red-300 hover:border-red-400 transition-colors text-[11px] font-medium whitespace-nowrap"
            >
              Clear
            </button>
          )}
        </div>

        <div className="flex gap-2 border-t border-white/10 pt-2">
          <button
            onClick={copyCSS}
            disabled={!matrix3dStr}
            className={`flex-1 py-1.5 rounded border font-bold text-center transition-colors text-[11px] ${
              copied ? 'border-green-600 text-green-400'
              : matrix3dStr ? 'border-white/20 text-white/70 hover:text-white hover:border-white/40'
              : 'border-white/10 text-white/30 cursor-not-allowed'
            }`}
          >
            {copied ? 'Copied!' : 'Copy CSS'}
          </button>
          <button
            onClick={initCorners}
            className="px-3 py-1.5 rounded border border-white/20 text-white/70 hover:text-white hover:border-white/40 transition-colors text-[11px] font-medium"
          >
            Reset
          </button>
        </div>
      </div>
    </>
  );
}
