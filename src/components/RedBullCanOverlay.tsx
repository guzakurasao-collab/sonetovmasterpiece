import { useEffect, useRef, useState } from 'react';
import { playCanOpenPopSound, playCanTapSound } from '../utils/sound';

interface RedBullCanOverlayProps {
  muted: boolean;
  onFinished: () => void;
}

interface FizzBubble {
  id: number;
  x: number;
  y: number;
  size: number;
  color: string;
  driftX: number;
  speed: number;
}

const CLICKS_TO_OPEN = 5;

export function RedBullCanOverlay({ muted, onFinished }: RedBullCanOverlayProps) {
  const [clicks, setClicks] = useState(0);
  const [opened, setOpened] = useState(false);
  const [shakeTick, setShakeTick] = useState(0);
  const [bubbles, setBubbles] = useState<FizzBubble[]>([]);
  const bubbleIdRef = useRef(0);
  const finishTimerRef = useRef<number | null>(null);

  useEffect(() => {
    return () => {
      if (finishTimerRef.current !== null) {
        window.clearTimeout(finishTimerRef.current);
      }
    };
  }, []);

  function spawnFizz(count: number, big: boolean) {
    const colors = ['#FFFFFF', '#FDE047', '#E1262D', '#93C5FD'];
    const created: FizzBubble[] = [];
    for (let i = 0; i < count; i++) {
      bubbleIdRef.current += 1;
      created.push({
        id: bubbleIdRef.current,
        x: 50 + (Math.random() - 0.5) * (big ? 58 : 28),
        y: big ? 22 : 24,
        size: big ? 6 + Math.random() * 11 : 4 + Math.random() * 6,
        color: colors[i % colors.length],
        driftX: (Math.random() - 0.5) * (big ? 140 : 60),
        speed: big ? 0.65 + Math.random() * 0.45 : 0.45 + Math.random() * 0.25,
      });
    }
    setBubbles((prev) => [...prev.slice(-26), ...created]);
  }

  function handleTapCan() {
    if (opened) return;
    const next = clicks + 1;
    setClicks(next);
    setShakeTick((t) => t + 1);

    if (next >= CLICKS_TO_OPEN) {
      setOpened(true);
      playCanOpenPopSound(muted);
      spawnFizz(24, true);
      finishTimerRef.current = window.setTimeout(() => {
        onFinished();
      }, 1750);
    } else {
      playCanTapSound(muted, next);
      spawnFizz(6, false);
    }
  }

  const progressPct = Math.min(100, (clicks / CLICKS_TO_OPEN) * 100);
  const tabTiltDeg = opened ? 52 : (clicks / CLICKS_TO_OPEN) * 24;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Otvori Red Bull limenku"
      className="fixed inset-0 z-50 bg-[#070B14]/88 backdrop-blur-md flex flex-col items-center justify-center p-6 text-center select-none"
    >
      <div className="relative flex flex-col items-center gap-6 max-w-sm w-full">
        <div className="space-y-1.5">
          <p className="text-xs font-mono uppercase tracking-[0.22em] text-[#FACC15]">
            {opened ? 'PSSST! OTVORENO!' : `Klikaj na limenku (${clicks}/${CLICKS_TO_OPEN})`}
          </p>
          <h2 className="font-display text-4xl sm:text-5xl font-extrabold text-[#F4F5F7] leading-none">
            {opened ? 'Red Bull je otvoren!' : 'Otvori Red Bull'}
          </h2>
        </div>

        {/* Interactive Red Bull Can Button */}
        <button
          type="button"
          onClick={handleTapCan}
          disabled={opened}
          aria-label="Stisni i otvori Red Bull limenku"
          className={`relative p-4 rounded-2xl focus:outline-none ${
            opened ? 'cursor-default' : 'cursor-pointer active:scale-95 transition-transform'
          }`}
        >
          {/* Fizzy bubbles popping out from top of the can */}
          <div className="pointer-events-none absolute inset-x-0 -top-10 bottom-10 overflow-visible">
            {bubbles.map((b) => (
              <span
                key={b.id}
                className="fizz-bubble absolute rounded-full opacity-90"
                style={{
                  left: `${b.x}%`,
                  top: `${b.y}%`,
                  width: `${b.size}px`,
                  height: `${b.size}px`,
                  backgroundColor: b.color,
                  boxShadow: `0 0 10px ${b.color}`,
                  '--fizz-x': `${b.driftX}px`,
                  '--fizz-dur': `${b.speed}s`,
                } as React.CSSProperties}
              />
            ))}
          </div>

          {/* Detailed SVG Red Bull Can */}
          <div
            key={shakeTick}
            className={opened ? 'can-pop-burst' : shakeTick > 0 ? 'can-shake' : ''}
          >
            <svg viewBox="0 0 140 250" className="w-40 sm:w-48 h-auto drop-shadow-[0_24px_48px_rgba(0,0,0,0.8)]">
              {/* Top silver pull-tab flipping up */}
              <g
                transform={`translate(70, 26) rotate(${-tabTiltDeg})`}
                style={{ transition: 'transform 160ms ease-out' }}
              >
                <rect x="-14" y="-12" width="28" height="14" rx="7" fill="#E2E8F0" stroke="#64748B" strokeWidth="2" />
                <circle cx="0" cy="-5" r="3.5" fill="#1E293B" />
              </g>

              {/* Can silver lid */}
              <ellipse cx="70" cy="30" rx="46" ry="12" fill="#CBD5E1" stroke="#94A3B8" strokeWidth="2" />
              <ellipse cx="70" cy="30" rx="38" ry="8" fill={opened ? '#111827' : '#E2E8F0'} />
              {opened && (
                <ellipse cx="70" cy="28" rx="18" ry="5" fill="#FDE047" opacity="0.65" />
              )}

              {/* Metallic neck */}
              <path d="M24 30 L28 46 L112 46 L116 30 Z" fill="#94A3B8" />

              {/* Main Red Bull checkered blue/silver body */}
              <defs>
                <linearGradient id="rbSilver" x1="0" y1="0" x2="1" y2="0">
                  <stop offset="0%" stopColor="#94A3B8" />
                  <stop offset="35%" stopColor="#F1F5F9" />
                  <stop offset="65%" stopColor="#CBD5E1" />
                  <stop offset="100%" stopColor="#64748B" />
                </linearGradient>
                <linearGradient id="rbNavy" x1="0" y1="0" x2="1" y2="0">
                  <stop offset="0%" stopColor="#091532" />
                  <stop offset="38%" stopColor="#1D438A" />
                  <stop offset="70%" stopColor="#0F2654" />
                  <stop offset="100%" stopColor="#060D21" />
                </linearGradient>
              </defs>

              <rect x="24" y="46" width="92" height="178" rx="4" fill="url(#rbNavy)" />
              {/* Diagonal silver quadrants */}
              <polygon points="24,46 70,46 70,136 24,136" fill="url(#rbNavy)" />
              <polygon points="70,46 116,46 116,136 70,136" fill="url(#rbSilver)" />
              <polygon points="24,136 70,136 70,224 24,224" fill="url(#rbSilver)" />
              <polygon points="70,136 116,136 116,224 70,224" fill="url(#rbNavy)" />

              {/* Yellow sun circle & twin crimson bull accents */}
              <circle cx="70" cy="134" r="24" fill="#FACC15" />
              <path
                d="M44 138 Q56 124 68 134 Q58 144 44 138 Z"
                fill="#E1262D"
              />
              <path
                d="M96 138 Q84 124 72 134 Q82 144 96 138 Z"
                fill="#E1262D"
              />

              {/* Red Bull title band */}
              <rect x="24" y="74" width="92" height="30" fill="#E1262D" opacity="0.92" />
              <text
                x="70"
                y="95"
                textAnchor="middle"
                fill="#FFFFFF"
                fontFamily="Barlow Condensed, sans-serif"
                fontWeight="800"
                fontSize="22"
                letterSpacing="1"
              >
                RED BULL
              </text>

              {/* Specular vertical sheen */}
              <rect x="34" y="46" width="10" height="178" fill="rgba(255,255,255,0.22)" />

              {/* Bottom rim */}
              <path d="M24 222 Q70 238 116 222 L116 228 Q70 244 24 228 Z" fill="#94A3B8" />
            </svg>
          </div>
        </button>

        {/* Progress Bar */}
        <div className="w-full max-w-[240px] space-y-2">
          <div className="w-full h-2.5 rounded-full bg-[#1D2434] overflow-hidden border border-[#2E384E]">
            <div
              className="h-full rounded-full transition-all duration-150"
              style={{
                width: `${progressPct}%`,
                background: opened
                  ? 'linear-gradient(90deg, #FACC15, #2DD4BF)'
                  : 'linear-gradient(90deg, #E1262D, #FACC15)',
              }}
            />
          </div>
          <p className="text-xs text-[#A3AAB7]">
            {opened
              ? 'Vraćam te na početni ekran...'
              : 'Klikći brzo da je otvoriš'}
          </p>
        </div>
      </div>
    </div>
  );
}
