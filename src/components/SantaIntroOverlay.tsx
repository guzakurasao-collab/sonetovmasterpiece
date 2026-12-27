import { useEffect, useRef, useState } from 'react';
import { Snowflake } from 'lucide-react';
import { getEffectiveMusicVolume, subscribeGlobalMusicVolume } from '../utils/volumeBus';

const JINGLE_BELLS_AUDIO_URL = '/assets/aistudio/Jingle_Bells___Karaoke_fd86d1ea.mp3';
const JINGLE_START_SEC = 9; // 0:09
const SNOW_ONLY_MS = 7200; // 7.2s of snowflakes falling cleanly before Santa enters
const GREET_END_MS = 10800; // Santa enters, waves & greets
const WALK_END_MS = 14200; // Heavy snowstorm & Santa beckoning
const CROSSFADE_START_MS = 13200; // 3s overlap crossfade into Paketići (1:40) before Santa finishes
const TOTAL_END_MS = 16200; // Snow parts cleanly as Paketići reaches full volume

interface SantaIntroOverlayProps {
  onStartLoginCrossfade?: () => void;
  onFinished: () => void;
}

type SantaPhase = 'SNOW_ONLY' | 'GREET' | 'WALK_SNOW' | 'PART';

interface Flake {
  x: number;
  y: number;
  r: number;
  vx: number;
  vy: number;
  alpha: number;
}

function SantaCharacterSvg({ phase }: { phase: SantaPhase }) {
  const isWalking = phase === 'WALK_SNOW';
  const isParting = phase === 'PART';

  return (
    <svg
      viewBox="0 0 260 320"
      className={`w-56 sm:w-72 md:w-80 h-auto drop-shadow-[0_24px_48px_rgba(0,0,0,0.65)] transition-all duration-1000 ease-out select-none ${
        isWalking
          ? 'santa-intro-walk scale-110'
          : isParting
            ? 'translate-x-48 opacity-0 scale-95'
            : 'santa-intro-bob'
      }`}
      aria-label="Deda Mraz"
    >
      {/* Ground snow shadow */}
      <ellipse cx="130" cy="304" rx="68" ry="11" fill="#000000" opacity="0.35" />

      {/* Left & right boots */}
      <g className={isWalking ? 'santa-leg-left' : ''}>
        <rect x="92" y="252" width="28" height="38" rx="8" fill="#1F242D" stroke="#0B0E14" strokeWidth="3" />
        <ellipse cx="102" cy="292" rx="22" ry="10" fill="#11151C" stroke="#0B0E14" strokeWidth="2.5" />
      </g>
      <g className={isWalking ? 'santa-leg-right' : ''}>
        <rect x="140" y="252" width="28" height="38" rx="8" fill="#1F242D" stroke="#0B0E14" strokeWidth="3" />
        <ellipse cx="158" cy="292" rx="22" ry="10" fill="#11151C" stroke="#0B0E14" strokeWidth="2.5" />
      </g>

      {/* Big cozy red coat torso */}
      <path
        d="M72 152 Q72 118 130 118 Q188 118 188 152 L198 250 Q198 264 182 264 L78 264 Q62 264 62 250 Z"
        fill="#DC2626"
        stroke="#7F1D1D"
        strokeWidth="3.2"
      />
      {/* White fur coat bottom trim & center stripe */}
      <rect x="58" y="246" width="144" height="22" rx="11" fill="#F8FAFC" stroke="#CBD5E1" strokeWidth="2" />
      <rect x="120" y="136" width="20" height="114" rx="8" fill="#F8FAFC" stroke="#CBD5E1" strokeWidth="1.5" />

      {/* Classic black belt + golden buckle */}
      <rect x="66" y="196" width="128" height="22" rx="5" fill="#111827" stroke="#030712" strokeWidth="2" />
      <rect x="110" y="190" width="40" height="34" rx="6" fill="none" stroke="#FACC15" strokeWidth="6" />
      <rect x="116" y="204" width="28" height="6" rx="2" fill="#FACC15" />

      {/* Left arm resting/swinging */}
      <g className={isWalking ? 'santa-arm-swing' : ''}>
        <path
          d="M76 144 Q48 166 44 202 L68 206 Q72 178 90 162 Z"
          fill="#DC2626"
          stroke="#7F1D1D"
          strokeWidth="3"
          strokeLinejoin="round"
        />
        <ellipse cx="55" cy="204" rx="14" ry="9" fill="#F8FAFC" stroke="#CBD5E1" strokeWidth="2" />
        <circle cx="54" cy="218" r="14" fill="#1E293B" stroke="#0B0E14" strokeWidth="2.5" />
      </g>

      {/* Right beckoning arm ("Ajde ovamo!") */}
      <g className={phase === 'GREET' ? 'santa-beckon-arm' : 'santa-wave-soft'}>
        <path
          d="M180 142 Q216 122 222 86 L196 82 Q190 108 166 128 Z"
          fill="#DC2626"
          stroke="#7F1D1D"
          strokeWidth="3"
          strokeLinejoin="round"
        />
        <ellipse cx="210" cy="84" rx="15" ry="9" fill="#F8FAFC" stroke="#CBD5E1" strokeWidth="2" />
        {/* White mitten waving inward */}
        <path
          d="M196 80 Q194 56 212 56 Q226 56 226 76 Q224 88 210 88 Z"
          fill="#F8FAFC"
          stroke="#94A3B8"
          strokeWidth="2.5"
        />
        <ellipse cx="196" cy="70" rx="6" ry="9" transform="rotate(-25 196 70)" fill="#F8FAFC" stroke="#94A3B8" strokeWidth="2" />
      </g>

      {/* Warm rosy face */}
      <circle cx="130" cy="96" r="42" fill="#FCD5B5" stroke="#D97706" strokeWidth="2" />
      {/* Rosy cheeks */}
      <ellipse cx="104" cy="102" rx="10" ry="6" fill="#F43F5E" opacity="0.35" />
      <ellipse cx="156" cy="102" rx="10" ry="6" fill="#F43F5E" opacity="0.35" />

      {/* Fluffy full white beard */}
      <path
        d="M84 102 Q78 144 102 162 Q116 174 130 168 Q144 174 158 162 Q182 144 176 102 Q156 116 130 116 Q104 116 84 102 Z"
        fill="#FFFFFF"
        stroke="#CBD5E1"
        strokeWidth="2.2"
      />
      {/* Mustache */}
      <path
        d="M98 112 Q116 98 130 112 Q144 98 162 112 Q148 126 130 118 Q112 126 98 112 Z"
        fill="#F8FAFC"
        stroke="#CBD5E1"
        strokeWidth="1.8"
      />
      {/* Happy laughing mouth */}
      <path d="M120 122 Q130 135 140 122 Z" fill="#991B1B" stroke="#7F1D1D" strokeWidth="1.5" />

      {/* Round red nose */}
      <circle cx="130" cy="103" r="8.5" fill="#EF4444" stroke="#B91C1C" strokeWidth="1.5" />
      <circle cx="127" cy="100" r="2.5" fill="#FCA5A5" />

      {/* Joyful smiling eyes & tiny round glasses */}
      <circle cx="114" cy="88" r="4.5" fill="#0F172A" />
      <circle cx="146" cy="88" r="4.5" fill="#0F172A" />
      <circle cx="112.5" cy="86.5" r="1.5" fill="#FFFFFF" />
      <circle cx="144.5" cy="86.5" r="1.5" fill="#FFFFFF" />
      <circle cx="114" cy="89" r="10.5" fill="none" stroke="#FACC15" strokeWidth="2" />
      <circle cx="146" cy="89" r="10.5" fill="none" stroke="#FACC15" strokeWidth="2" />
      <line x1="124.5" y1="89" x2="135.5" y2="89" stroke="#FACC15" strokeWidth="2" />

      {/* Classic fluffy red Santa hat with bouncing pom-pom */}
      <path
        d="M84 68 Q94 14 152 18 Q192 22 204 58 Q182 52 174 68 Z"
        fill="#DC2626"
        stroke="#7F1D1D"
        strokeWidth="3"
        strokeLinejoin="round"
      />
      <rect x="80" y="58" width="100" height="22" rx="11" fill="#F8FAFC" stroke="#CBD5E1" strokeWidth="2.2" />
      <circle cx="206" cy="60" r="14" fill="#FFFFFF" stroke="#CBD5E1" strokeWidth="2.2" />
    </svg>
  );
}

export function SantaIntroOverlay({ onStartLoginCrossfade, onFinished }: SantaIntroOverlayProps) {
  const [phase, setPhase] = useState<SantaPhase>('SNOW_ONLY');
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const phaseRef = useRef<SantaPhase>('SNOW_ONLY');
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const fadeFactorRef = useRef<number>(1);
  const crossfadeFiredRef = useRef<boolean>(false);
  const onFinishedRef = useRef(onFinished);
  const onCrossfadeRef = useRef(onStartLoginCrossfade);

  useEffect(() => {
    phaseRef.current = phase;
  }, [phase]);

  useEffect(() => {
    onFinishedRef.current = onFinished;
  }, [onFinished]);

  useEffect(() => {
    onCrossfadeRef.current = onStartLoginCrossfade;
  }, [onStartLoginCrossfade]);

  // Play bundled Jingle Bells karaoke starting from 0:09 for the full snow + Santa intro
  useEffect(() => {
    const audio = new Audio(JINGLE_BELLS_AUDIO_URL);
    audio.preload = 'auto';
    audio.loop = false;
    audioRef.current = audio;

    const applyVol = () => {
      audio.volume = Math.max(0, Math.min(1, getEffectiveMusicVolume() * fadeFactorRef.current));
    };

    const unsubVol = subscribeGlobalMusicVolume(applyVol);

    const seekAndPlay = () => {
      try {
        audio.currentTime = JINGLE_START_SEC;
      } catch {
        // Wait for metadata if needed
      }
      applyVol();
      audio.play().catch(() => {});
    };

    const handleTimeGuard = () => {
      if (audio.currentTime < JINGLE_START_SEC - 0.5 && audio.readyState >= 1) {
        audio.currentTime = JINGLE_START_SEC;
      }
    };

    audio.ontimeupdate = handleTimeGuard;

    if (audio.readyState >= 1) {
      seekAndPlay();
    } else {
      audio.addEventListener(
        'loadedmetadata',
        () => {
          seekAndPlay();
        },
        { once: true }
      );
      audio.load();
      audio.play().catch(() => {});
    }

    // Smooth 3s crossfade-out starting at 13.2s so Paketići (1:40) blends right over Jingle Bells
    const startMs = performance.now();
    const fadeTimer = window.setInterval(() => {
      const elapsed = performance.now() - startMs;
      if (elapsed >= CROSSFADE_START_MS && !crossfadeFiredRef.current) {
        crossfadeFiredRef.current = true;
        onCrossfadeRef.current?.();
      }
      if (elapsed < 600) {
        // Soft 0.6s ease-in right at 0:09
        fadeFactorRef.current = Math.min(1, elapsed / 600);
      } else if (elapsed > CROSSFADE_START_MS) {
        const rem = Math.max(0, (TOTAL_END_MS - elapsed) / (TOTAL_END_MS - CROSSFADE_START_MS));
        // Gentle equal-power-like curve for a silky DJ crossfade
        fadeFactorRef.current = Math.sin(rem * Math.PI * 0.5);
      } else {
        fadeFactorRef.current = 1;
      }
      applyVol();
    }, 50);

    // Retry cleanly on user interaction if browser ever paused autoplay
    const resumeOnGesture = () => {
      if (audio.paused && phaseRef.current !== 'PART') {
        if (audio.readyState >= 1 && audio.currentTime < JINGLE_START_SEC - 0.5) {
          audio.currentTime = JINGLE_START_SEC;
        }
        applyVol();
        audio.play().catch(() => {});
      }
    };
    window.addEventListener('pointerdown', resumeOnGesture);
    window.addEventListener('keydown', resumeOnGesture);

    return () => {
      window.clearInterval(fadeTimer);
      window.removeEventListener('pointerdown', resumeOnGesture);
      window.removeEventListener('keydown', resumeOnGesture);
      unsubVol();
      audio.ontimeupdate = null;
      audio.pause();
      audioRef.current = null;
    };
  }, []);

  // Choreography timeline: 7.2s pure snowfall -> Santa waves & greets -> heavy snow -> part
  useEffect(() => {
    const t1 = window.setTimeout(() => setPhase('GREET'), SNOW_ONLY_MS);
    const t2 = window.setTimeout(() => setPhase('WALK_SNOW'), GREET_END_MS);
    const t3 = window.setTimeout(() => setPhase('PART'), WALK_END_MS);
    const t4 = window.setTimeout(() => onFinishedRef.current(), TOTAL_END_MS);
    return () => {
      window.clearTimeout(t1);
      window.clearTimeout(t2);
      window.clearTimeout(t3);
      window.clearTimeout(t4);
    };
  }, []);

  // Rich snowfall canvas that drifts peacefully during the first 7+ seconds and swells with Santa
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let rafId = 0;
    const flakes: Flake[] = Array.from({ length: 340 }, () => ({
      x: Math.random() * window.innerWidth,
      y: Math.random() * window.innerHeight,
      r: 1.8 + Math.random() * 6.5,
      vx: -35 + Math.random() * 70,
      vy: 58 + Math.random() * 185,
      alpha: 0.45 + Math.random() * 0.55,
    }));

    let lastTime = performance.now();
    let stormStart = performance.now();

    function draw(now: number) {
      if (!canvas || !ctx) return;
      const dt = Math.min(0.05, Math.max(0.001, (now - lastTime) / 1000));
      lastTime = now;

      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const w = window.innerWidth;
      const h = window.innerHeight;
      if (canvas.width !== Math.round(w * dpr) || canvas.height !== Math.round(h * dpr)) {
        canvas.width = Math.round(w * dpr);
        canvas.height = Math.round(h * dpr);
      }

      ctx.save();
      ctx.scale(dpr, dpr);
      ctx.clearRect(0, 0, w, h);

      const activePhase = phaseRef.current;
      const elapsedSec = (now - stormStart) / 1000;
      const walkElapsed = Math.max(0, elapsedSec - GREET_END_MS / 1000);

      const speedMult =
        activePhase === 'SNOW_ONLY'
          ? 0.65
          : activePhase === 'GREET'
            ? 0.85
            : activePhase === 'WALK_SNOW'
              ? 2.35
              : 1.85;

      const densityCount =
        activePhase === 'SNOW_ONLY'
          ? Math.min(145, 70 + Math.floor(elapsedSec * 12))
          : activePhase === 'GREET'
            ? 155
            : activePhase === 'WALK_SNOW'
              ? Math.min(flakes.length, 165 + Math.floor(walkElapsed * 120))
              : flakes.length;

      // Subtle swirling blizzard mist during heavy snow phase
      if (activePhase === 'WALK_SNOW') {
        const mistAlpha = Math.min(0.62, walkElapsed * 0.32);
        ctx.fillStyle = `rgba(241, 245, 249, ${mistAlpha})`;
        ctx.fillRect(0, 0, w, h);
      }

      for (let i = 0; i < densityCount; i++) {
        const f = flakes[i];
        const partDrift = activePhase === 'PART' ? (f.x < w * 0.5 ? -340 : 340) : 0;
        f.x += (f.vx + partDrift) * dt * (activePhase === 'PART' ? 1.15 : speedMult);
        f.y += f.vy * dt * speedMult;

        if (activePhase !== 'PART') {
          if (f.y > h + 16) {
            f.y = -16;
            f.x = Math.random() * w;
          }
          if (f.x < -16) f.x = w + 16;
          if (f.x > w + 16) f.x = -16;
        }

        ctx.globalAlpha = f.alpha;
        ctx.fillStyle = '#FFFFFF';
        ctx.beginPath();
        ctx.arc(f.x, f.y, f.r * (activePhase === 'WALK_SNOW' ? 1.35 : 1), 0, Math.PI * 2);
        ctx.fill();
      }

      ctx.restore();
      rafId = window.requestAnimationFrame(draw);
    }

    rafId = window.requestAnimationFrame(draw);
    return () => window.cancelAnimationFrame(rafId);
  }, []);

  const showSanta = phase !== 'SNOW_ONLY';

  return (
    <div
      role="dialog"
      aria-label="Deda Mraz uvod"
      className={`fixed inset-0 z-[60] overflow-hidden flex flex-col items-center justify-center transition-opacity duration-1000 ${
        phase === 'PART' ? 'opacity-0 pointer-events-none' : 'opacity-100'
      }`}
      style={{
        background:
          phase === 'WALK_SNOW'
            ? 'linear-gradient(180deg, #1E293B 0%, #334155 55%, #CBD5E1 100%)'
            : 'linear-gradient(180deg, #090E1A 0%, #17233B 58%, #293855 100%)',
      }}
    >
      {/* Glowing winter moon */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute top-12 right-12 sm:top-16 sm:right-24 w-24 h-24 sm:w-32 sm:h-32 rounded-full bg-[#FEF9C3] shadow-[0_0_90px_34px_rgba(254,249,195,0.4)] opacity-90"
      />

      {/* Snowy horizon hills */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 bottom-0 h-32 sm:h-40 rounded-t-[50%] bg-gradient-to-t from-[#E2E8F0] to-[#F8FAFC] shadow-[0_-20px_50px_rgba(255,255,255,0.2)]"
      />

      {/* Dynamic escalating blizzard snow layer */}
      <canvas ref={canvasRef} className="pointer-events-none fixed inset-0 z-20 w-full h-full" />

      {/* Center Stage: Speech Bubble + Animated Deda Mraz (enters after 7.2s snowfall) */}
      <div
        className={`relative z-10 flex flex-col items-center justify-center px-6 transition-all duration-700 ease-out ${
          showSanta
            ? 'opacity-100 translate-y-0 scale-100'
            : 'opacity-0 translate-y-24 scale-90 pointer-events-none'
        }`}
      >
        <div
          className={`mb-2 sm:mb-3 transition-all duration-500 ${
            phase === 'GREET'
              ? 'opacity-100 scale-100 translate-y-0'
              : phase === 'WALK_SNOW'
                ? 'opacity-95 scale-105 -translate-y-2'
                : 'opacity-0 scale-90'
          }`}
        >
          <div className="relative px-7 py-3.5 rounded-3xl bg-white border-4 border-[#DC2626] shadow-[0_14px_38px_rgba(0,0,0,0.45)] text-center">
            <p className="font-display text-3xl sm:text-5xl font-black text-[#B91C1C] leading-none tracking-wide">
              {phase === 'WALK_SNOW' ? 'AJDE OVAMO!' : 'HO HO HO!'}
            </p>
            <p className="text-xs sm:text-sm font-bold text-[#1E293B] mt-1 inline-flex items-center gap-1.5">
              <Snowflake className="w-3.5 h-3.5 text-[#0EA5E9]" />
              {phase === 'WALK_SNOW' ? 'Pazi, gust sneg stiže...' : 'Hajde sa mnom, krećemo!'}
            </p>
            <span
              aria-hidden="true"
              className="absolute -bottom-3 left-1/2 -translate-x-1/2 w-5 h-5 bg-white border-r-4 border-b-4 border-[#DC2626] rotate-45"
            />
          </div>
        </div>

        <SantaCharacterSvg phase={phase} />
      </div>
    </div>
  );
}
