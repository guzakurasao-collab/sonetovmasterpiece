import { useEffect, useRef, useState } from 'react';
import { KeyRound, Minus, Plus, Volume1, Volume2, VolumeX } from 'lucide-react';

interface BottomVolumeKeyProps {
  volume: number;
  muted: boolean;
  onChangeVolume: (val: number) => void;
  onToggleMute: () => void;
}

/**
 * Compact bottom key button strictly for adjusting music volume up/down while inside the app.
 * Does NOT open the creator menu or require a PIN.
 */
export function BottomVolumeKey({
  volume,
  muted,
  onChangeVolume,
  onToggleMute,
}: BottomVolumeKeyProps) {
  const [open, setOpen] = useState(false);
  const wrapRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (!open) return;
    function handleOutside(e: PointerEvent) {
      if (wrapRef.current && !wrapRef.current.contains(e.target as Node)) {
        setOpen(false);
      }
    }
    document.addEventListener('pointerdown', handleOutside);
    return () => document.removeEventListener('pointerdown', handleOutside);
  }, [open]);

  const pct = muted ? 0 : Math.round(volume * 100);
  const VolumeIcon = muted || pct === 0 ? VolumeX : pct < 50 ? Volume1 : Volume2;

  function nudge(delta: number) {
    const base = muted ? 0 : volume;
    const next = Math.max(0, Math.min(1, Math.round((base + delta) * 100) / 100));
    if (muted && next > 0) {
      onToggleMute();
    }
    onChangeVolume(next);
  }

  return (
    <div
      ref={wrapRef}
      className="fixed bottom-3.5 left-1/2 -translate-x-1/2 z-[95] flex flex-col items-center gap-2"
    >
      {open && (
        <div
          className="movie-msg-in w-[264px] rounded-2xl bg-[#11141C]/96 border border-[#F5B400]/40 shadow-[0_18px_48px_rgba(0,0,0,0.88)] backdrop-blur-md px-4 py-3.5 text-[#F4F5F7] space-y-3"
          role="dialog"
          aria-label="Jačina muzike"
          onClick={(e) => e.stopPropagation()}
        >
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <KeyRound className="w-4 h-4 text-[#FACC15]" />
              <span className="text-xs font-extrabold uppercase tracking-wider text-[#FDE68A]">
                Jačina muzike
              </span>
            </div>
            <span className="font-mono tabular-nums text-xs font-bold text-[#F4F5F7]">
              {pct}%
            </span>
          </div>

          <div className="flex items-center gap-2.5">
            <button
              type="button"
              onClick={onToggleMute}
              aria-label={muted ? 'Uključi zvuk' : 'Isključi zvuk'}
              className="w-8 h-8 rounded-lg bg-[#1C212E] hover:bg-[#262D3F] border border-white/12 flex items-center justify-center shrink-0 cursor-pointer"
            >
              <VolumeIcon
                className={`w-4 h-4 ${muted || pct === 0 ? 'text-[#FB7185]' : 'text-[#38BDF8]'}`}
              />
            </button>

            <button
              type="button"
              onClick={() => nudge(-0.1)}
              aria-label="Smanji ton"
              className="w-7 h-7 rounded-lg bg-[#1C212E] hover:bg-[#262D3F] border border-white/12 flex items-center justify-center shrink-0 cursor-pointer"
            >
              <Minus className="w-3.5 h-3.5" />
            </button>

            <input
              type="range"
              min={0}
              max={100}
              step={1}
              value={pct}
              onChange={(e) => {
                const next = Number(e.target.value) / 100;
                if (muted && next > 0) {
                  onToggleMute();
                }
                onChangeVolume(next);
              }}
              aria-label="Podesi jačinu muzike"
              className="flex-1 min-w-0 accent-[#F5B400] cursor-pointer"
            />

            <button
              type="button"
              onClick={() => nudge(0.1)}
              aria-label="Pojačaj ton"
              className="w-7 h-7 rounded-lg bg-[#1C212E] hover:bg-[#262D3F] border border-white/12 flex items-center justify-center shrink-0 cursor-pointer"
            >
              <Plus className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      )}

      <button
        type="button"
        onClick={(e) => {
          e.stopPropagation();
          setOpen((prev) => !prev);
        }}
        aria-label="Ključić za jačinu muzike"
        title="Pojačaj ili smanji ton"
        className={`inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full backdrop-blur-md border shadow-[0_10px_28px_rgba(0,0,0,0.75)] transition-all cursor-pointer ${
          open
            ? 'bg-[#202532]/95 border-[#FACC15]/70 text-[#FDE047]'
            : 'bg-[#0F1219]/82 hover:bg-[#1A1F2C]/92 border-white/20 text-[#F4F5F7]'
        }`}
      >
        <KeyRound className="w-3.5 h-3.5 text-[#FACC15]" />
        <VolumeIcon
          className={`w-3.5 h-3.5 ${muted || pct === 0 ? 'text-[#FB7185]' : 'text-[#38BDF8]'}`}
        />
        <span className="font-mono tabular-nums text-[11px] font-bold">{pct}%</span>
      </button>
    </div>
  );
}
