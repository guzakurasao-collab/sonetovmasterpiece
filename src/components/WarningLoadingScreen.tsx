import { useEffect, useState } from 'react';
import { AlertTriangle, Headphones } from 'lucide-react';

interface WarningLoadingScreenProps {
  onContinue: () => void;
}

export function WarningLoadingScreen({ onContinue }: WarningLoadingScreenProps) {
  const [progress, setProgress] = useState(0);

  useEffect(() => {
    const start = performance.now();
    const duration = 3200;
    let rafId = 0;

    function tick(now: number) {
      const elapsed = now - start;
      const pct = Math.min(100, (elapsed / duration) * 100);
      setProgress(pct);
      if (pct < 100) {
        rafId = window.requestAnimationFrame(tick);
      }
    }

    rafId = window.requestAnimationFrame(tick);
    return () => window.cancelAnimationFrame(rafId);
  }, []);

  const ready = progress >= 100;

  return (
    <div
      className="fixed inset-0 z-[90] w-screen h-screen overflow-hidden bg-[#07080D] text-[#F4F5F7] flex flex-col items-center justify-center px-5 py-8 pb-20 select-none"
      role="dialog"
      aria-modal="true"
      aria-label="Upozorenje pre ulaska"
    >
      {/* Ambient warning glow */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_50%_40%,rgba(245,180,0,0.14)_0%,rgba(225,29,72,0.09)_38%,rgba(7,8,13,0.96)_76%)]"
      />

      {/* Subtle corner accent */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 opacity-[0.04]"
        style={{
          backgroundImage:
            'repeating-linear-gradient(0deg, #fff 0px, #fff 1px, transparent 1px, transparent 4px)',
        }}
      />

      <div className="screen-enter relative z-10 w-full max-w-xl rounded-2xl bg-[#11141C]/92 border border-[#F5B400]/35 shadow-[0_28px_80px_rgba(0,0,0,0.92)] p-6 sm:p-9 text-center space-y-6 backdrop-blur-md">
        {/* Warning badge */}
        <div className="flex flex-col items-center gap-3">
          <div className="w-16 h-16 rounded-2xl bg-[#F5B400]/14 border border-[#F5B400]/45 flex items-center justify-center shadow-[0_0_32px_rgba(245,180,0,0.25)]">
            <AlertTriangle className="w-8 h-8 text-[#FACC15]" />
          </div>
          <h1 className="font-display text-4xl sm:text-5xl font-black tracking-wide text-[#FACC15] uppercase leading-none">
            Upozorenje!
          </h1>
        </div>

        {/* Main disclaimer copy */}
        <div className="space-y-3 text-base sm:text-lg leading-relaxed text-[#F1F5F9]/95 font-medium">
          <p>
            Ljudi sa disleksijom i otežanim vidom zbog godina možda ne mogu lepo da razumeju i
            pročitaju sve.
          </p>
          <p className="text-[#FDE68A] font-semibold">
            Ako vam zatreba bilo kakva pomoć, obratite se vašem nesuđenom izabranom budućem
            lekaru.
          </p>
        </div>

        {/* Headphones notice */}
        <div className="flex items-center justify-center gap-3 rounded-xl bg-[#1A202D] border border-[#38BDF8]/35 px-4 py-3.5 text-[#E0F2FE]">
          <Headphones className="w-6 h-6 text-[#38BDF8] shrink-0" />
          <span className="text-sm sm:text-base font-bold tracking-tight text-left sm:text-center">
            Obavezno nošenje slušalica radi većeg uživanja
          </span>
        </div>

        {/* Loading bar & action button */}
        <div className="space-y-4 pt-1">
          <div className="space-y-1.5">
            <div className="flex items-center justify-between text-xs font-mono text-[#94A3B8]">
              <span>{ready ? 'Spremno za početak' : 'Učitavanje...'}</span>
              <span className="tabular-nums text-[#FDE047] font-bold">
                {Math.round(progress)}%
              </span>
            </div>
            <div className="w-full h-2.5 rounded-full bg-[#1C212E] overflow-hidden border border-white/10">
              <div
                className="h-full rounded-full bg-gradient-to-r from-[#F5B400] via-[#FB923C] to-[#EC4899] transition-[width] duration-75"
                style={{ width: `${progress}%` }}
              />
            </div>
          </div>

          <button
            type="button"
            disabled={!ready}
            onClick={onContinue}
            className={`w-full sm:w-auto px-9 py-3 rounded-xl text-sm sm:text-base font-extrabold tracking-wide transition-all cursor-pointer ${
              ready
                ? 'bg-gradient-to-r from-[#F5B400] via-[#FB923C] to-[#F43F5E] text-[#0B0D12] shadow-[0_12px_32px_rgba(245,180,0,0.38)] hover:scale-[1.03] active:scale-[0.98]'
                : 'bg-[#1D2230] text-[#64748B] border border-white/10 cursor-not-allowed'
            }`}
          >
            {ready ? 'Nastavi →' : 'Sačekaj trenutak...'}
          </button>
        </div>
      </div>
    </div>
  );
}
