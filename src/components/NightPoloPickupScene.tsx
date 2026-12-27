import { useEffect, useState } from 'react';
import { Heart, Moon } from 'lucide-react';
import { CharacterConfig } from '../data/characterData';
import { SimsAvatarSvg } from './SimsAvatarSvg';
import { DateCarFrontScene } from './DateCarFrontScene';

type PoloPickupPhase =
  | 'EXIT_HOUSE'
  | 'CROSS_STREET'
  | 'DOOR_OPEN'
  | 'ENTER_SEAT'
  | 'DRIVE_AWAY'
  | 'DEPARTED';

interface NightPoloPickupSceneProps {
  characterConfig: CharacterConfig;
  playerName?: string;
}

const SKY_STARS = [
  { id: 1, left: 6, top: 8, size: 2.2, dur: 3.1, delay: 0.1 },
  { id: 2, left: 15, top: 18, size: 1.8, dur: 2.6, delay: 0.8 },
  { id: 3, left: 24, top: 6, size: 2.6, dur: 3.6, delay: 0.4 },
  { id: 4, left: 33, top: 15, size: 2, dur: 2.9, delay: 1.1 },
  { id: 5, left: 42, top: 9, size: 2.4, dur: 3.3, delay: 0.3 },
  { id: 6, left: 52, top: 19, size: 1.8, dur: 2.7, delay: 1.4 },
  { id: 7, left: 60, top: 7, size: 2.6, dur: 3.2, delay: 0.5 },
  { id: 8, left: 71, top: 14, size: 2, dur: 3.8, delay: 0.9 },
  { id: 9, left: 82, top: 6, size: 2.4, dur: 2.8, delay: 0.2 },
  { id: 10, left: 91, top: 17, size: 2, dur: 3.4, delay: 1.2 },
  { id: 11, left: 11, top: 27, size: 1.7, dur: 2.5, delay: 0.7 },
  { id: 12, left: 48, top: 26, size: 1.9, dur: 3.5, delay: 0.6 },
  { id: 13, left: 76, top: 24, size: 1.8, dur: 3.0, delay: 1.5 },
];

function PoloAlloyWheel({
  cx,
  cy,
  spinning,
}: {
  cx: number;
  cy: number;
  spinning: boolean;
}) {
  return (
    <g transform={`translate(${cx}, ${cy})`}>
      <circle cx="0" cy="0" r="30" fill="#0F1115" />
      <circle cx="0" cy="0" r="23" fill="#1F242E" />
      <g className={spinning ? 'movie-wheel-spin' : ''}>
        <circle cx="0" cy="0" r="20" fill="#CBD5E1" stroke="#64748B" strokeWidth="1.4" />
        {/* 5-spoke silver alloy rim matching the 2003 VW Polo photo */}
        {Array.from({ length: 5 }, (_, idx) => (
          <g key={idx} transform={`rotate(${idx * 72})`}>
            <polygon points="-4,-5 4,-5 6.5,-18 -6.5,-18" fill="#E2E8F0" stroke="#94A3B8" strokeWidth="0.7" />
            <circle cx="0" cy="-10" r="1.4" fill="#334155" />
          </g>
        ))}
        <circle cx="0" cy="0" r="6" fill="#E2E8F0" stroke="#475569" strokeWidth="1.2" />
        <text x="0" y="2.2" textAnchor="middle" fill="#334155" fontSize="5.2" fontWeight="900">
          VW
        </text>
      </g>
    </g>
  );
}

function NebojsaDriverMini({ x, y }: { x: number; y: number }) {
  return (
    <g transform={`translate(${x}, ${y})`}>
      {/* Buzzcut dark hair matching Nebojša */}
      <circle cx="0" cy="6.2" r="8.8" fill="#E2B290" />
      <path d="M-8.5 4.2 C-8.2 -4, 8.2 -4, 8.5 4.2 C5.2 -0.2, -5.2 -0.2, -8.5 4.2 Z" fill="#231D1A" />
      {/* Slight smile + dark brows */}
      <path d="M-6.2 4.2 Q-3.5 3 -1 4" fill="none" stroke="#1F1916" strokeWidth="1.1" strokeLinecap="round" />
      <circle cx="-3.6" cy="6.2" r="1.15" fill="#1F2937" />
      <path d="M-5 10 Q-2.2 12 0.2 10" fill="none" stroke="#9F5A4F" strokeWidth="1.2" strokeLinecap="round" />
      {/* Dark shirt/jacket */}
      <path d="M-10 14 Q0 13 10 16 L11 30 L-11 30 Z" fill="#1E293B" />
    </g>
  );
}

function PassengerCharacterMini({
  config,
  x,
  y,
}: {
  config: CharacterConfig;
  x: number;
  y: number;
}) {
  return (
    <g transform={`translate(${x}, ${y})`}>
      <ellipse cx="1" cy="4" rx="10" ry="12" fill={config.hairColor} />
      <circle cx="-1" cy="6" r="8.2" fill={config.skinTone} />
      <path d="M-9 3 C-6 -6, 6 -6, 9 2 C4 -1, -3 -1, -9 4 Z" fill={config.hairColor} />
      <circle cx="-3.6" cy="5.6" r="1.2" fill="#1F2937" />
      <path
        d="M-5.5 9.8 Q-2.5 12.2 0.2 9.8"
        fill="none"
        stroke="#BE123C"
        strokeWidth="1.2"
        strokeLinecap="round"
      />
      <path d="M-9 14 Q0 13 9 16 L10 29 L-10 29 Z" fill={config.topColor} />
    </g>
  );
}

function SilverVwPolo2003({
  doorOpen,
  passengerInside,
  driving,
  config,
}: {
  doorOpen: boolean;
  passengerInside: boolean;
  driving: boolean;
  config: CharacterConfig;
}) {
  return (
    <div className={driving ? '' : 'movie-car-idle'}>
      <svg
        viewBox="0 0 460 205"
        className="w-[345px] sm:w-[445px] lg:w-[510px] h-auto overflow-visible drop-shadow-[0_20px_30px_rgba(0,0,0,0.8)]"
        aria-label="Srebrni VW Polo 2003 KG 169 AX"
      >
        <defs>
          <linearGradient id="poloSilverBody" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#F1F5F9" />
            <stop offset="32%" stopColor="#CBD5E1" />
            <stop offset="72%" stopColor="#94A3B8" />
            <stop offset="100%" stopColor="#64748B" />
          </linearGradient>
          <linearGradient id="poloHoodShine" x1="0" y1="0" x2="1" y2="0.4">
            <stop offset="0%" stopColor="#FFFFFF" stopOpacity="0.65" />
            <stop offset="55%" stopColor="#E2E8F0" stopOpacity="0.2" />
            <stop offset="100%" stopColor="#94A3B8" stopOpacity="0" />
          </linearGradient>
          <linearGradient id="poloGlassNight" x1="0" y1="0" x2="0.4" y2="1">
            <stop offset="0%" stopColor="#334155" stopOpacity="0.92" />
            <stop offset="55%" stopColor="#1E293B" stopOpacity="0.88" />
            <stop offset="100%" stopColor="#0F172A" stopOpacity="0.96" />
          </linearGradient>
          <linearGradient id="poloHeadlightBeam" x1="1" y1="0.5" x2="0" y2="0.5">
            <stop offset="0%" stopColor="#FEF9C3" stopOpacity="0.84" />
            <stop offset="40%" stopColor="#FDE68A" stopOpacity="0.34" />
            <stop offset="100%" stopColor="#FDE68A" stopOpacity="0" />
          </linearGradient>
          <linearGradient id="poloBrakeGlow" x1="0" y1="0.5" x2="1" y2="0.5">
            <stop offset="0%" stopColor="#EF4444" stopOpacity="0.78" />
            <stop offset="100%" stopColor="#EF4444" stopOpacity="0" />
          </linearGradient>
        </defs>

        {/* Ground contact shadow */}
        <ellipse cx="228" cy="166" rx="194" ry="15" fill="#000000" opacity="0.65" />

        {/* Subtle night exhaust puffs */}
        <g opacity={driving ? 0.9 : 0.45}>
          <circle cx="418" cy="147" r="7" fill="#CBD5E1" className="movie-exhaust-puff" />
          <circle
            cx="426"
            cy="144"
            r="5"
            fill="#94A3B8"
            className="movie-exhaust-puff"
            style={{ animationDelay: '0.42s' }}
          />
        </g>

        {/* Warm headlight beam illuminating the night road */}
        <polygon
          points={`44,104 ${driving ? -265 : -185},58 ${driving ? -285 : -195},172 44,132`}
          fill="url(#poloHeadlightBeam)"
        />

        {/* Tail-light red glow */}
        <ellipse cx="424" cy="96" rx="34" ry="20" fill="url(#poloBrakeGlow)" />

        {/* Main 5-door VW Polo 9N (2003) silver metallic body */}
        <path
          d="M 42 136
             C 34 130, 34 106, 46 95
             C 62 82, 92 72, 136 68
             C 168 41, 198 24, 248 22
             C 308 20, 358 24, 382 42
             C 394 52, 405 78, 410 105
             C 413 120, 412 133, 400 139
             L 372 142
             L 124 143
             L 48 139 Z"
          fill="url(#poloSilverBody)"
          stroke="#475569"
          strokeWidth="1.8"
          strokeLinejoin="round"
        />

        {/* Metallic hood reflection highlight */}
        <path
          d="M 54 94 C 90 79, 134 72, 178 72 L 188 79 C 142 82, 95 88, 52 102 Z"
          fill="url(#poloHoodShine)"
        />

        {/* Iconic 2003 VW Polo 9N shoulder crease */}
        <path
          d="M 148 79 L 398 76"
          fill="none"
          stroke="#F8FAFC"
          strokeWidth="1.8"
          opacity="0.72"
        />

        {/* Black front grille & chrome VW badge hint on the nose */}
        <path d="M 38 99 L 52 96 L 52 109 L 36 109 Z" fill="#18181B" />
        <circle cx="43" cy="103" r="4.8" fill="#E2E8F0" stroke="#334155" strokeWidth="1" />
        <path d="M40.5 100.5 L42.3 105.2 L43.6 101.8 L44.9 105.2 L46.2 100.5" fill="none" stroke="#1E293B" strokeWidth="0.9" />

        {/* Iconic 2003 Polo 9N DUAL ROUND headlights (large outer + smaller inner round!) */}
        <circle cx="62" cy="96" r="10.5" fill="#FEF9C3" stroke="#64748B" strokeWidth="1.6" />
        <circle cx="62" cy="96" r="5.5" fill="#FFFFFF" opacity="0.95" />
        <circle cx="49" cy="100" r="6" fill="#FEF08A" stroke="#64748B" strokeWidth="1.2" />

        {/* Lower black bumper grille & round fog light */}
        <path d="M 37 125 L 82 128 L 80 135 L 39 133 Z" fill="#111827" />
        <circle cx="54" cy="130" r="3.4" fill="#FEF9C3" opacity="0.9" />

        {/* Iconic black front bumper rub strip */}
        <path d="M 35 116 L 86 120 L 84 126 L 36 122 Z" fill="#18181B" />

        {/* Red tail-light assembly */}
        <path
          d="M 392 78 C 402 80, 408 92, 409 108 L 396 106 C 395 92, 391 83, 386 79 Z"
          fill="#DC2626"
          stroke="#7F1D1D"
          strokeWidth="1.2"
        />

        {/* Rear door window (5-door Polo!) */}
        <path
          d="M 284 32 L 348 33 C 368 35, 382 48, 388 71 L 284 72 Z"
          fill="url(#poloGlassNight)"
          stroke="#111827"
          strokeWidth="2.4"
          strokeLinejoin="round"
        />

        {/* Main front door window */}
        <path
          d="M 148 72 C 174 47, 204 34, 244 32 L 274 32 L 274 73 Z"
          fill={doorOpen ? '#1E293B' : 'url(#poloGlassNight)'}
          stroke="#111827"
          strokeWidth="2.4"
          strokeLinejoin="round"
        />

        {/* Interior warm dome light when door opens */}
        {(doorOpen || passengerInside) && (
          <path
            d="M 152 72 C 178 48, 206 36, 244 34 L 273 34 L 273 72 Z"
            fill="#FDE68A"
            opacity={doorOpen ? 0.38 : 0.16}
          />
        )}

        {/* Steering wheel */}
        <ellipse
          cx="182"
          cy="66"
          rx="4"
          ry="11"
          fill="none"
          stroke="#0F172A"
          strokeWidth="3"
          transform="rotate(-18 182 66)"
        />

        {/* Nebojša behind the wheel */}
        <NebojsaDriverMini x={212} y={46} />

        {/* Player character seated beside him once inside */}
        {passengerInside && <PassengerCharacterMini config={config} x={248} y={47} />}

        {/* Glass reflection streak */}
        {!doorOpen && (
          <path d="M 172 68 L 200 37 L 216 37 L 188 68 Z" fill="#E0F2FE" opacity="0.22" />
        )}

        {/* Matte black B-pillar between front & rear door */}
        <rect x="273" y="31" width="11" height="43" fill="#18181B" />

        {/* Side antenna on roof */}
        <line x1="336" y1="22" x2="352" y2="3" stroke="#1E293B" strokeWidth="2.2" strokeLinecap="round" />

        {/* Front door open vs closed */}
        {doorOpen ? (
          <>
            <path
              d="M 174 73 L 274 73 L 274 136 L 184 136 Z"
              fill="#0F172A"
              stroke="#334155"
              strokeWidth="1.5"
            />
            <path d="M 234 82 L 262 82 L 266 132 L 230 132 Z" fill="#334155" />
            <g
              style={{
                transformOrigin: '174px 104px',
                transform: 'perspective(300px) rotateY(-56deg) translateX(-16px)',
                transition: 'transform 520ms cubic-bezier(0.22, 1, 0.36, 1)',
              }}
            >
              <path
                d="M 174 73 L 272 73 L 272 135 L 184 135 Z"
                fill="url(#poloSilverBody)"
                stroke="#475569"
                strokeWidth="2"
              />
              <rect x="180" y="114" width="90" height="6.5" rx="3" fill="#18181B" />
              <ellipse cx="256" cy="95" rx="8" ry="4.8" fill="#18181B" />
            </g>
          </>
        ) : (
          <>
            <path
              d="M 174 73 L 274 73 L 274 136 L 184 136 Z"
              fill="none"
              stroke="#64748B"
              strokeWidth="1.3"
            />
            <path
              d="M 274 73 L 368 73 L 372 126 L 274 136 Z"
              fill="none"
              stroke="#64748B"
              strokeWidth="1.3"
            />
            {/* Black protective side rub strip across both doors */}
            <rect x="168" y="114" width="194" height="6.5" rx="3.2" fill="#18181B" />
            {/* Silver door handles */}
            <rect x="248" y="88" width="16" height="5" rx="2.5" fill="#E2E8F0" stroke="#475569" strokeWidth="1" />
            <rect x="336" y="88" width="16" height="5" rx="2.5" fill="#E2E8F0" stroke="#475569" strokeWidth="1" />
          </>
        )}

        {/* Silver body-colored side mirror (matching photo!) */}
        <path
          d="M 164 72 C 158 64, 178 61, 185 70 C 187 76, 180 81, 169 80 Z"
          fill="#CBD5E1"
          stroke="#475569"
          strokeWidth="1.4"
        />

        {/* Small round side blinker behind front wheel arch */}
        <circle cx="152" cy="95" r="2.8" fill="#F1F5F9" stroke="#64748B" strokeWidth="0.9" />

        {/* Wheel wells */}
        <circle cx="114" cy="143" r="33" fill="#090B0E" />
        <circle cx="348" cy="143" r="33" fill="#090B0E" />

        {/* 5-spoke silver alloy wheels */}
        <PoloAlloyWheel cx={114} cy={143} spinning={driving} />
        <PoloAlloyWheel cx={348} cy={143} spinning={driving} />

        {/* Prominent Serbian license plate: SRB | KG 169 AX */}
        <g transform="translate(8, 134)">
          <rect
            x="0"
            y="0"
            width="84"
            height="22"
            rx="3"
            fill="#F8FAFC"
            stroke="#0F172A"
            strokeWidth="2"
          />
          <rect x="1.5" y="1.5" width="11" height="19" rx="1.5" fill="#1D4ED8" />
          <text x="7" y="17" textAnchor="middle" fill="#FFFFFF" fontSize="5.2" fontWeight="900">
            SRB
          </text>
          <text
            x="48"
            y="15.5"
            textAnchor="middle"
            fill="#0F172A"
            fontSize="11.2"
            fontWeight="900"
            fontFamily="monospace"
            letterSpacing="0.4"
          >
            KG 169 AX
          </text>
        </g>
        {/* Subtle bracket connecting plate neatly onto the front bumper */}
        <line x1="48" y1="129" x2="48" y2="134" stroke="#334155" strokeWidth="2.5" />
      </svg>
    </div>
  );
}

export function NightPoloPickupScene({ characterConfig, playerName }: NightPoloPickupSceneProps) {
  const [phase, setPhase] = useState<PoloPickupPhase>('EXIT_HOUSE');
  const [inDateCar, setInDateCar] = useState(false);
  const heroName = playerName?.trim() || 'Tvoj lik';

  useEffect(() => {
    const timers: number[] = [];
    timers.push(window.setTimeout(() => setPhase('CROSS_STREET'), 2400));
    timers.push(window.setTimeout(() => setPhase('DOOR_OPEN'), 5400));
    timers.push(window.setTimeout(() => setPhase('ENTER_SEAT'), 6500));
    timers.push(window.setTimeout(() => setPhase('DRIVE_AWAY'), 8200));
    timers.push(window.setTimeout(() => setPhase('DEPARTED'), 11200));
    timers.push(window.setTimeout(() => setInDateCar(true), 13800));
    return () => timers.forEach((id) => window.clearTimeout(id));
  }, []);

  if (inDateCar) {
    return <DateCarFrontScene characterConfig={characterConfig} playerName={playerName} />;
  }

  const outfitNoCat: CharacterConfig = { ...characterConfig, catEnabled: false };
  const isWalking = phase === 'EXIT_HOUSE' || phase === 'CROSS_STREET';
  const doorOpen = phase === 'DOOR_OPEN' || phase === 'ENTER_SEAT';
  const passengerInside =
    phase === 'ENTER_SEAT' || phase === 'DRIVE_AWAY' || phase === 'DEPARTED';
  const driving = phase === 'DRIVE_AWAY' || phase === 'DEPARTED';

  const characterPositionClass =
    phase === 'EXIT_HOUSE'
      ? 'left-[77%] bottom-[29%] scale-[0.74] opacity-100'
      : phase === 'CROSS_STREET'
        ? 'left-[45%] bottom-[17%] scale-[0.88] opacity-100'
        : phase === 'DOOR_OPEN'
          ? 'left-[39.5%] bottom-[16.5%] scale-[0.86] opacity-100'
          : 'left-[38%] bottom-[17%] scale-[0.7] opacity-0';

  return (
    <div className="fixed inset-0 z-50 w-screen h-screen overflow-hidden bg-[#040814] select-none">
      {/* NIGHT SKY */}
      <div className="absolute inset-0 bg-gradient-to-b from-[#030612] via-[#091229] to-[#131E3A]" />

      {/* Stars */}
      {SKY_STARS.map((s) => (
        <span
          key={s.id}
          className="hp-star absolute rounded-full bg-[#F8FAFC] shadow-[0_0_6px_#BAE6FD]"
          style={
            {
              left: `${s.left}%`,
              top: `${s.top}%`,
              width: `${s.size}px`,
              height: `${s.size}px`,
              '--star-dur': `${s.dur}s`,
              '--star-delay': `${s.delay}s`,
            } as React.CSSProperties
          }
        />
      ))}

      {/* Crescent Moon */}
      <div className="absolute left-[14%] top-[8%] w-14 sm:w-16 h-14 sm:h-16 rounded-full bg-[#FEF9C3] shadow-[0_0_52px_18px_rgba(224,242,254,0.3)]">
        <div className="absolute -top-1.5 -right-2 w-12 sm:w-14 h-12 sm:h-14 rounded-full bg-[#060D21]" />
      </div>

      {/* SAME OPORNICA NIGHT STREET & BEIGE HOUSE ON THE RIGHT */}
      <svg
        viewBox="0 0 1280 720"
        preserveAspectRatio="xMidYMax slice"
        className="absolute inset-0 w-full h-full pointer-events-none"
        aria-hidden="true"
      >
        <defs>
          <linearGradient id="poloNightGrass" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#14221D" />
            <stop offset="100%" stopColor="#0C1513" />
          </linearGradient>
          <linearGradient id="poloNightRoad" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#1E2430" />
            <stop offset="100%" stopColor="#141820" />
          </linearGradient>
          <linearGradient id="poloNightPaving" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#3B3A42" />
            <stop offset="100%" stopColor="#26242C" />
          </linearGradient>
          <radialGradient id="poloPorchGlow" cx="50%" cy="30%" r="70%">
            <stop offset="0%" stopColor="#FDE68A" stopOpacity="0.62" />
            <stop offset="55%" stopColor="#F59E0B" stopOpacity="0.22" />
            <stop offset="100%" stopColor="#F59E0B" stopOpacity="0" />
          </radialGradient>
        </defs>

        <path d="M0 315 Q180 288 380 308 T760 300 T1120 296 L1280 308 L1280 385 L0 385 Z" fill="#0D191F" />
        <rect x="0" y="340" width="1280" height="380" fill="url(#poloNightGrass)" />

        <g opacity="0.92">
          <rect x="0" y="274" width="230" height="72" fill="#2A3242" />
          <rect x="190" y="260" width="118" height="86" fill="#354054" />
          <rect x="190" y="260" width="118" height="7" fill="#991B1B" />
          <rect x="296" y="260" width="12" height="86" fill="#991B1B" />
          <rect x="206" y="280" width="22" height="22" fill="#475569" />
          <rect x="234" y="280" width="22" height="22" fill="#FDE68A" opacity="0.25" />
          <rect x="0" y="330" width="380" height="16" fill="#1F2937" />
        </g>

        <g>
          <ellipse cx="670" cy="300" rx="110" ry="62" fill="#102521" />
          <ellipse cx="775" cy="296" rx="95" ry="66" fill="#0F201D" />
          <ellipse cx="595" cy="316" rx="68" ry="46" fill="#152E28" />
          <rect x="740" y="314" width="52" height="36" fill="#6D5E4C" />
          <polygon points="734,316 766,294 798,316" fill="#7C3121" />
        </g>

        <path d="M 465 340 L 495 340 Q 485 450 560 720 L 20 720 Q 250 475 465 340 Z" fill="url(#poloNightRoad)" />
        <path d="M 0 510 L 320 400 L 145 720 L 0 720 Z" fill="#252B33" opacity="0.7" />
        <path d="M 468 340 Q 260 472 72 720" fill="none" stroke="#CBD5E1" strokeWidth="3" opacity="0.55" />
        <path d="M 492 340 Q 478 448 548 720" fill="none" stroke="#CBD5E1" strokeWidth="3" opacity="0.55" />
        <path d="M 480 340 Q 374 456 298 720" fill="none" stroke="#E2E8F0" strokeWidth="4.5" strokeDasharray="24 22" opacity="0.72" />

        <polygon points="720,445 1280,530 1280,720 535,720 495,525" fill="url(#poloNightPaving)" />
        <polygon points="840,515 1135,565 1030,680 715,610" fill="#4C3B40" opacity="0.45" />

        <g stroke="#0F172A" strokeLinecap="round">
          <rect x="615" y="198" width="9" height="176" fill="#475569" stroke="none" />
          <rect x="582" y="198" width="76" height="6" fill="#64748B" stroke="none" />
          <rect x="546" y="255" width="5" height="98" fill="#3F4B5D" stroke="none" />
          <path d="M0 165 Q300 212 586 201" fill="none" stroke="#1E293B" strokeWidth="1.6" />
          <path d="M0 185 Q305 232 620 202" fill="none" stroke="#1E293B" strokeWidth="1.6" />
          <path d="M652 201 Q960 220 1280 125" fill="none" stroke="#1E293B" strokeWidth="1.8" />
          <path d="M620 202 Q950 182 1280 64" fill="none" stroke="#1E293B" strokeWidth="1.8" />
        </g>

        <g>
          <rect x="544" y="314" width="4.5" height="72" fill="#64748B" />
          <rect x="572" y="314" width="4.5" height="72" fill="#64748B" />
          <rect x="530" y="296" width="62" height="32" rx="3" fill="#EAB308" stroke="#111827" strokeWidth="2.4" />
          <polygon points="534,312 541,305 541,319" fill="#111827" />
          <text x="564" y="310" textAnchor="middle" fill="#0F172A" fontSize="8.5" fontWeight="800" fontFamily="sans-serif">
            Опорница
          </text>
          <text x="564" y="322" textAnchor="middle" fill="#0F172A" fontSize="8" fontWeight="700" fontFamily="sans-serif">
            Opornica
          </text>
        </g>

        {/* Beige 2-story Serbian house on RIGHT */}
        <g>
          <ellipse cx="1075" cy="390" rx="165" ry="118" fill="url(#poloPorchGlow)" />
          <rect x="858" y="255" width="218" height="162" fill="#B5A68E" stroke="#5A5043" strokeWidth="1.5" />
          <rect x="1010" y="268" width="230" height="148" fill="#9D8E78" />
          <polygon points="842,262 938,188 1036,262" fill="#BFA98B" stroke="#5A5043" strokeWidth="1.5" />
          <polygon points="834,264 938,184 1044,264 1030,270 938,200 846,270" fill="#A64628" />
          <polygon points="938,184 1140,192 1218,266 1034,266" fill="#923B22" stroke="#5F2312" strokeWidth="1.5" />
          <g stroke="#7A2D18" strokeWidth="1.3" opacity="0.55">
            <line x1="975" y1="205" x2="1055" y2="266" />
            <line x1="1015" y1="205" x2="1095" y2="266" />
            <line x1="1055" y1="205" x2="1135" y2="266" />
            <line x1="1095" y1="205" x2="1175" y2="266" />
          </g>
          <rect x="852" y="286" width="118" height="24" fill="none" stroke="#475569" strokeWidth="2" />
          <rect x="846" y="308" width="128" height="7" fill="#7D7262" />
          <rect x="922" y="220" width="32" height="26" fill="#1E293B" stroke="#E2E8F0" strokeWidth="2" />
          <rect x="888" y="274" width="44" height="32" fill="#FDE68A" opacity="0.28" stroke="#E2E8F0" strokeWidth="2" />
          <rect x="980" y="274" width="32" height="26" fill="#1E293B" stroke="#E2E8F0" strokeWidth="2" />
          <rect
            x="996"
            y="344"
            width="34"
            height="68"
            fill={phase === 'EXIT_HOUSE' ? '#FDE68A' : '#334155'}
            stroke="#1E293B"
            strokeWidth="2"
          />
          <rect x="916" y="342" width="34" height="26" fill="#1E293B" stroke="#CBD5E1" strokeWidth="2" />
          <polygon points="972,334 1086,282 1268,334 1268,342 972,342" fill="#B24A29" stroke="#6B2814" strokeWidth="1.8" />
          <circle cx="1055" cy="347" r="5" fill="#FEF08A" />
          <rect x="986" y="342" width="8" height="76" fill="#52525B" />
          <rect x="1116" y="342" width="8" height="76" fill="#52525B" />
          <rect x="1222" y="342" width="8" height="76" fill="#52525B" />
        </g>

        <g>
          <rect x="708" y="362" width="186" height="90" fill="#5B616A" stroke="#2D323A" strokeWidth="2" />
          <polygon points="914,394 1280,456 1280,555 914,466" fill="#4B5159" stroke="#272B33" strokeWidth="2" />
          <g transform="translate(972, 415)">
            <rect width="30" height="24" rx="2" fill="#1D4ED8" stroke="#E2E8F0" strokeWidth="1.5" />
            <text x="15" y="18" textAnchor="middle" fill="#FFFFFF" fontSize="16" fontWeight="900" fontFamily="sans-serif">P</text>
          </g>
          <g transform="translate(1152, 444)">
            <rect width="36" height="28" rx="2" fill="#1D4ED8" stroke="#E2E8F0" strokeWidth="1.5" />
            <text x="18" y="21" textAnchor="middle" fill="#FFFFFF" fontSize="19" fontWeight="900" fontFamily="sans-serif">P</text>
          </g>
        </g>

        <ellipse cx="1095" cy="404" rx="48" ry="26" fill="#1B3022" />
        <ellipse cx="1142" cy="410" rx="38" ry="22" fill="#15261B" />
      </svg>

      {/* ANIMATED SILVER METALLIC 2003 VW POLO (KG 169 AX) */}
      <div
        className="absolute left-[4%] sm:left-[10%] bottom-[13%] sm:bottom-[14%] z-20 will-change-transform"
        style={{
          transform: driving
            ? 'translate3d(-120vw, -22px, 0) scale(0.82)'
            : 'translate3d(0, 0, 0) scale(1)',
          transition: driving ? 'transform 2.9s cubic-bezier(0.32, 0, 0.75, 0.5)' : 'none',
        }}
      >
        <SilverVwPolo2003
          doorOpen={doorOpen}
          passengerInside={passengerInside}
          driving={driving}
          config={outfitNoCat}
        />
      </div>

      {/* PLAYER CHARACTER exiting house on right -> crossing street -> entering Polo passenger side */}
      <div
        className={`absolute z-30 origin-bottom -translate-x-1/2 pointer-events-none transition-all duration-[2500ms] ease-[cubic-bezier(0.25,0.46,0.45,0.94)] ${characterPositionClass}`}
      >
        <div className={isWalking ? 'movie-walk-bob' : ''}>
          <SimsAvatarSvg
            config={outfitNoCat}
            mood="happy"
            hidePlumbob
            className="h-44 sm:h-52 md:h-56 w-auto brightness-[0.9] drop-shadow-[0_12px_20px_rgba(0,0,0,0.75)]"
          />
        </div>
      </div>

      {/* Vignette */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_50%_55%,transparent_48%,rgba(2,6,18,0.72)_100%)]"
      />

      {/* Minimal top label */}
      <div className="absolute top-5 inset-x-0 z-40 flex justify-center px-4 pointer-events-none">
        <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-black/62 backdrop-blur-md border border-white/15 text-xs font-extrabold tracking-wide text-[#E2E8F0]">
          <Moon className="w-3.5 h-3.5 text-[#FDE047]" />
          <span>Prvi dejt · KG 169 AX</span>
        </div>
      </div>

      {/* Departed teaser card leading into front-windshield date scene */}
      {phase === 'DEPARTED' && (
        <div
          onClick={() => setInDateCar(true)}
          className="fixed inset-0 z-50 bg-[#050816]/88 backdrop-blur-sm flex flex-col items-center justify-center p-6 text-center gap-4 movie-msg-in cursor-pointer"
        >
          <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-[#831843]/75 border border-[#F472B6]/60 text-xs font-black uppercase tracking-[0.2em] text-[#FCE7F3]">
            <Heart className="w-3.5 h-3.5 fill-[#F472B6] text-[#F472B6]" />
            KG 169 AX
          </div>
          <h2 className="font-display text-5xl sm:text-7xl font-black text-[#FDE047] drop-shadow-[0_6px_26px_rgba(250,204,21,0.35)] leading-none">
            Na prvom dejtu
          </h2>
          <p className="max-w-md text-base sm:text-xl font-extrabold text-[#F8FAFC] leading-relaxed">
            {heroName} i Kid su na dejtu
          </p>
        </div>
      )}
    </div>
  );
}
