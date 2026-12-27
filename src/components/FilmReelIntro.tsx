import { useEffect, useState } from 'react';
import { startFilmReelAudio } from '../utils/sound';
import { popAmbientPause, pushAmbientPause } from '../utils/movieAmbientMusic';

interface FilmReelIntroProps {
  onComplete: () => void;
}

function SpinningReelSvg({
  size = 180,
  speedClass = 'film-reel-spin',
}: {
  size?: number;
  speedClass?: string;
}) {
  const spokes = [0, 60, 120, 180, 240, 300];
  return (
    <svg
      viewBox="0 0 200 200"
      width={size}
      height={size}
      className={`${speedClass} select-none drop-shadow-[0_12px_32px_rgba(0,0,0,0.85)]`}
      aria-hidden="true"
    >
      {/* Outer metallic reel rim */}
      <circle cx="100" cy="100" r="95" fill="#1F242D" stroke="#6B7280" strokeWidth="5" />
      <circle cx="100" cy="100" r="87" fill="#0F1218" stroke="#374151" strokeWidth="2.5" />

      {/* Wound dark celluloid film coil */}
      <circle cx="100" cy="100" r="76" fill="none" stroke="#26201A" strokeWidth="22" />
      <circle cx="100" cy="100" r="74" fill="none" stroke="#3B3126" strokeWidth="1.5" strokeDasharray="6 4" opacity="0.65" />
      <circle cx="100" cy="100" r="68" fill="none" stroke="#1A1612" strokeWidth="2" opacity="0.85" />

      {/* Six circular reel cutouts showing film & light */}
      {spokes.map((angle) => {
        const rad = (angle * Math.PI) / 180;
        const cx = 100 + Math.cos(rad) * 52;
        const cy = 100 + Math.sin(rad) * 52;
        return (
          <g key={angle}>
            <circle cx={cx} cy={cy} r="20" fill="#05060A" stroke="#9CA3AF" strokeWidth="3.5" />
            <circle cx={cx} cy={cy} r="17" fill="#11131B" opacity="0.6" />
          </g>
        );
      })}

      {/* Center hub & mounting bolt */}
      <circle cx="100" cy="100" r="24" fill="#374151" stroke="#D1D5DB" strokeWidth="3" />
      <circle cx="100" cy="100" r="10" fill="#0B0D12" stroke="#9CA3AF" strokeWidth="2.5" />
      <rect x="97" y="84" width="6" height="8" rx="1.5" fill="#9CA3AF" />
    </svg>
  );
}

function FilmTapeStrip({ reverse = false }: { reverse?: boolean }) {
  const frames = Array.from({ length: 16 }, (_, i) => i);
  return (
    <div className="relative w-full overflow-hidden py-1 bg-[#14110F] border-y-2 border-[#3E352B] shadow-[0_8px_28px_rgba(0,0,0,0.85)]">
      <div
        className={`flex items-center gap-0 w-[200%] ${
          reverse ? 'film-strip-scroll-reverse' : 'film-strip-scroll'
        }`}
      >
        {frames.map((i) => (
          <div key={i} className="flex flex-col shrink-0 w-28 sm:w-36 px-1.5">
            {/* Top sprocket perforations */}
            <div className="flex justify-between px-1 pb-1.5 pt-0.5">
              {Array.from({ length: 4 }, (_, h) => (
                <span
                  key={h}
                  className="w-3.5 h-2.5 rounded-[2px] bg-[#05060A] border border-[#2D2620]"
                />
              ))}
            </div>
            {/* Glowing warm celluloid frame */}
            <div className="h-14 sm:h-16 rounded-[3px] border border-[#4B4035] bg-gradient-to-br from-[#2B2219] via-[#1C1612] to-[#3A2E21] flex items-center justify-center overflow-hidden relative">
              <div
                aria-hidden="true"
                className="absolute inset-0 bg-gradient-to-tr from-transparent via-[#FDE68A]/12 to-transparent"
              />
              <span className="font-mono text-[10px] tracking-[0.2em] text-[#D6C7A9]/55">
                {String((i % 8) + 1).padStart(2, '0')}A
              </span>
            </div>
            {/* Bottom sprocket perforations */}
            <div className="flex justify-between px-1 pt-1.5 pb-0.5">
              {Array.from({ length: 4 }, (_, h) => (
                <span
                  key={h}
                  className="w-3.5 h-2.5 rounded-[2px] bg-[#05060A] border border-[#2D2620]"
                />
              ))}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

export function FilmReelIntro({ onComplete }: FilmReelIntroProps) {
  const [fading, setFading] = useState(false);

  useEffect(() => {
    pushAmbientPause('film_reel');
    const stopAudio = startFilmReelAudio();
    const tFade = window.setTimeout(() => setFading(true), 2900);
    const tDone = window.setTimeout(() => {
      stopAudio();
      onComplete();
    }, 3450);
    return () => {
      stopAudio();
      popAmbientPause('film_reel');
      window.clearTimeout(tFade);
      window.clearTimeout(tDone);
    };
  }, [onComplete]);

  return (
    <div
      className={`fixed inset-0 z-50 bg-[#05060A] overflow-hidden flex flex-col items-center justify-center transition-opacity duration-500 ${
        fading ? 'opacity-0 pointer-events-none' : 'opacity-100'
      }`}
    >
      {/* Subtle warm vintage projector light cone & flicker */}
      <div
        aria-hidden="true"
        className="film-projector-flicker pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_50%_50%,rgba(253,230,138,0.16),rgba(17,12,8,0.88)_62%,#05060A_100%)]"
      />

      {/* Running horizontal filmstrip tape behind/across top & bottom */}
      <div className="absolute inset-x-0 top-12 sm:top-16 opacity-90">
        <FilmTapeStrip />
      </div>

      {/* Twin classic spinning cinema reels in the center */}
      <div className="relative z-10 flex items-center justify-center gap-4 sm:gap-10 px-4">
        <div className="flex flex-col items-center">
          <SpinningReelSvg size={156} speedClass="film-reel-spin" />
        </div>

        {/* Running film bridge curving between the two reels */}
        <div className="hidden sm:flex items-center w-24 md:w-36 relative">
          <div className="w-full h-3 bg-[#261E16] border-y border-[#9CA3AF]/40 relative overflow-hidden">
            <div className="film-bridge-dash absolute inset-0 opacity-75" />
          </div>
        </div>

        <div className="flex flex-col items-center">
          <SpinningReelSvg size={196} speedClass="film-reel-spin-slow" />
        </div>
      </div>

      {/* Bottom counter-scrolling perforated filmstrip */}
      <div className="absolute inset-x-0 bottom-12 sm:bottom-16 opacity-90">
        <FilmTapeStrip reverse />
      </div>

      {/* Subtle vertical cinema side sprocket rails */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-y-0 left-0 w-4 sm:w-6 bg-[#0E0C0A] border-r border-[#2D2620] overflow-hidden"
      >
        <div className="film-vertical-sprockets w-full h-[200%]" />
      </div>
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-y-0 right-0 w-4 sm:w-6 bg-[#0E0C0A] border-l border-[#2D2620] overflow-hidden"
      >
        <div className="film-vertical-sprockets w-full h-[200%]" />
      </div>
    </div>
  );
}
