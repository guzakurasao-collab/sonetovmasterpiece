import { useEffect, useState } from 'react';
import { Moon } from 'lucide-react';
import { CharacterConfig } from '../data/characterData';
import { SimsAvatarSvg } from './SimsAvatarSvg';

type PickupPhase =
  | 'EXIT_HOUSE'
  | 'CROSS_STREET'
  | 'DOOR_OPEN'
  | 'ENTER_SEAT'
  | 'DRIVE_AWAY'
  | 'DEPARTED';

interface NightCarPickupSceneProps {
  characterConfig: CharacterConfig;
  onComplete: () => void;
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
  { id: 14, left: 39, top: 22, size: 1.6, dur: 2.4, delay: 1.0 },
];

function OpelCorsaCWheel({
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
      <circle cx="0" cy="0" r="29" fill="#111318" />
      <circle cx="0" cy="0" r="23" fill="#232833" />
      <g className={spinning ? 'movie-wheel-spin' : ''}>
        <circle cx="0" cy="0" r="19" fill="#CBD5E1" stroke="#94A3B8" strokeWidth="1.5" />
        {/* 8-slot classic Opel Corsa C silver wheel cover */}
        {Array.from({ length: 8 }, (_, idx) => {
          const angle = idx * 45;
          return (
            <ellipse
              key={idx}
              cx="0"
              cy="-12.5"
              rx="2.7"
              ry="3.8"
              fill="#334155"
              transform={`rotate(${angle})`}
            />
          );
        })}
        <circle cx="0" cy="0" r="5.5" fill="#E2E8F0" stroke="#64748B" strokeWidth="1.2" />
        <line x1="-3.5" y1="0.8" x2="3.5" y2="-0.8" stroke="#475569" strokeWidth="1.3" />
      </g>
    </g>
  );
}

function BlondeCiciHead({ x, y, scale = 1 }: { x: number; y: number; scale?: number }) {
  return (
    <g transform={`translate(${x}, ${y}) scale(${scale})`}>
      {/* Platinum-blonde messy updo + darker ash roots matching Cici photo */}
      <circle cx="2" cy="-5" r="7" fill="#E7D6AE" />
      <path
        d="M-11 6 C-12 -10, 12 -11, 14 4 C16 14, 14 23, 8 25 L-9 24 C-13 19, -12 12, -11 6 Z"
        fill="#E7D6AE"
      />
      {/* Face */}
      <circle cx="-1" cy="7" r="9.2" fill="#DFAC82" />
      {/* Center roots & wavy tendrils */}
      <ellipse cx="1" cy="-2" rx="6" ry="3" fill="#6F5943" opacity="0.65" />
      <path d="M-10 3 C-8 -3, 2 -4, 8 1 C4 -1, -3 0, -9 7 Z" fill="#F8F0DA" />
      {/* Dark arched brow + eye + dusty-rose smile */}
      <path d="M-7 4 Q-4 2.5 -1 3.8" fill="none" stroke="#2B1D17" strokeWidth="1.2" strokeLinecap="round" />
      <circle cx="-4.2" cy="6.5" r="1.3" fill="#3B4236" />
      <path
        d="M-6.5 11 Q-3.2 13.8 0 11"
        fill="none"
        stroke="#B86B70"
        strokeWidth="1.4"
        strokeLinecap="round"
      />
      <ellipse cx="-0.5" cy="9.5" rx="2.2" ry="1.2" fill="#DC7575" opacity="0.55" />
      {/* Blush-pink bow-strap top */}
      <path d="M-10 16 Q-2 14 10 18 L12 31 L-12 31 Z" fill="#EAC0CA" />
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
      {/* Hair back */}
      <ellipse cx="1" cy="4" rx="10" ry="12" fill={config.hairColor} />
      {/* Face */}
      <circle cx="-1" cy="6" r="8.2" fill={config.skinTone} />
      {/* Hair top */}
      <path
        d="M-9 3 C-6 -6, 6 -6, 9 2 C4 -1, -3 -1, -9 4 Z"
        fill={config.hairColor}
      />
      <circle cx="-3.6" cy="5.6" r="1.2" fill="#1F2937" />
      <path
        d="M-5.5 9.8 Q-2.5 12.2 0.2 9.8"
        fill="none"
        stroke="#BE123C"
        strokeWidth="1.2"
        strokeLinecap="round"
      />
      {/* Outfit shoulder color */}
      <path
        d="M-9 14 Q0 13 9 16 L10 29 L-10 29 Z"
        fill={config.topColor}
      />
    </g>
  );
}

function WhiteOpelCorsaC({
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
        viewBox="0 0 430 190"
        className="w-[330px] sm:w-[430px] lg:w-[490px] h-auto overflow-visible drop-shadow-[0_18px_28px_rgba(0,0,0,0.75)]"
        aria-label="Bela Opel Corsa C"
      >
        <defs>
          <linearGradient id="corsaWhiteBody" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#FFFFFF" />
            <stop offset="55%" stopColor="#F1F5F9" />
            <stop offset="100%" stopColor="#CBD5E1" />
          </linearGradient>
          <linearGradient id="corsaGlassNight" x1="0" y1="0" x2="0.4" y2="1">
            <stop offset="0%" stopColor="#334155" stopOpacity="0.92" />
            <stop offset="50%" stopColor="#1E293B" stopOpacity="0.88" />
            <stop offset="100%" stopColor="#0F172A" stopOpacity="0.95" />
          </linearGradient>
          <linearGradient id="corsaHeadlightBeam" x1="1" y1="0.5" x2="0" y2="0.5">
            <stop offset="0%" stopColor="#FEF9C3" stopOpacity="0.78" />
            <stop offset="40%" stopColor="#FDE68A" stopOpacity="0.32" />
            <stop offset="100%" stopColor="#FDE68A" stopOpacity="0" />
          </linearGradient>
          <linearGradient id="corsaBrakeGlow" x1="0" y1="0.5" x2="1" y2="0.5">
            <stop offset="0%" stopColor="#EF4444" stopOpacity="0.72" />
            <stop offset="100%" stopColor="#EF4444" stopOpacity="0" />
          </linearGradient>
        </defs>

        {/* Ground contact shadow */}
        <ellipse cx="215" cy="162" rx="186" ry="15" fill="#000000" opacity="0.62" />

        {/* Night exhaust puffs while idling / accelerating */}
        <g opacity={driving ? 0.9 : 0.45}>
          <circle
            cx="396"
            cy="145"
            r="7"
            fill="#CBD5E1"
            className="movie-exhaust-puff"
          />
          <circle
            cx="404"
            cy="142"
            r="5"
            fill="#94A3B8"
            className="movie-exhaust-puff"
            style={{ animationDelay: '0.45s' }}
          />
        </g>

        {/* Front headlight beam illuminating the dark Opornica road */}
        <polygon
          points={`42,102 ${driving ? -260 : -180},62 ${driving ? -280 : -190},166 42,126`}
          fill="url(#corsaHeadlightBeam)"
          style={{ transition: 'opacity 400ms ease' }}
        />

        {/* Soft rear red tail-light glow */}
        <ellipse cx="408" cy="76" rx="34" ry="22" fill="url(#corsaBrakeGlow)" />

        {/* Main 3-door Opel Corsa C hatchback body (facing left, faithful to photo) */}
        <path
          d="M 42 132
             C 34 128, 34 108, 44 98
             C 56 85, 84 74, 128 69
             C 162 42, 194 24, 244 21
             C 296 18, 338 22, 362 42
             C 374 53, 384 76, 390 100
             C 394 114, 395 128, 386 135
             L 360 138
             L 124 140
             L 52 136 Z"
          fill="url(#corsaWhiteBody)"
          stroke="#94A3B8"
          strokeWidth="1.8"
          strokeLinejoin="round"
        />

        {/* Subtle hood & shoulder crease line */}
        <path
          d="M 52 98 C 94 84, 148 77, 198 76 L 382 78"
          fill="none"
          stroke="#E2E8F0"
          strokeWidth="2.2"
          opacity="0.9"
        />

        {/* Rear high-mounted red Corsa C tail-light */}
        <path
          d="M 366 48 C 378 56, 386 73, 388 88 L 376 86 C 374 71, 368 58, 359 50 Z"
          fill="#DC2626"
          stroke="#7F1D1D"
          strokeWidth="1.2"
        />
        <path
          d="M 368 54 C 375 61, 380 71, 382 81"
          fill="none"
          stroke="#FCA5A5"
          strokeWidth="2.4"
          strokeLinecap="round"
        />

        {/* Rounded front headlight (Corsa C teardrop) */}
        <path
          d="M 45 99 C 56 89, 76 85, 86 92 C 88 99, 82 110, 68 112 C 53 114, 42 108, 45 99 Z"
          fill="#FEF9C3"
          stroke="#64748B"
          strokeWidth="1.8"
        />
        <circle cx="63" cy="100" r="6.5" fill="#FFFFFF" opacity="0.95" />

        {/* Classic black front bumper rub strip */}
        <path d="M 37 119 L 76 122 L 75 128 L 38 125 Z" fill="#18181B" />

        {/* Small oval side blinker behind front wheel */}
        <ellipse cx="146" cy="96" rx="4.5" ry="2.6" fill="#E2E8F0" stroke="#94A3B8" strokeWidth="0.9" />

        {/* Cabin greenhouse windows + interior */}
        {/* Rear quarter window */}
        <path
          d="M 284 32 C 316 33, 344 41, 356 64 C 358 68, 355 72, 349 72 L 284 73 Z"
          fill="url(#corsaGlassNight)"
          stroke="#111827"
          strokeWidth="2.5"
          strokeLinejoin="round"
        />

        {/* Main front door window opening */}
        <path
          d="M 142 73 C 170 48, 200 34, 240 32 L 274 32 L 274 74 Z"
          fill={doorOpen ? '#1E293B' : 'url(#corsaGlassNight)'}
          stroke="#111827"
          strokeWidth="2.5"
          strokeLinejoin="round"
        />

        {/* Warm interior dome glow when door opens or passengers seated */}
        {(doorOpen || passengerInside) && (
          <path
            d="M 146 73 C 173 49, 202 36, 240 34 L 273 34 L 273 73 Z"
            fill="#FDE68A"
            opacity={doorOpen ? 0.36 : 0.16}
          />
        )}

        {/* Steering wheel inside (left/driver position) */}
        <ellipse
          cx="176"
          cy="66"
          rx="4"
          ry="11"
          fill="none"
          stroke="#0F172A"
          strokeWidth="3"
          transform="rotate(-18 176 66)"
        />

        {/* Blonde friend Cici ALWAYS clearly visible behind the wheel */}
        <BlondeCiciHead x={208} y={45} scale={0.94} />

        {/* Player character seated right beside her as suvozač once inside */}
        {passengerInside && (
          <PassengerCharacterMini config={config} x={244} y={47} />
        )}

        {/* Window reflection sheen (only when door closed) */}
        {!doorOpen && (
          <path
            d="M 164 68 L 194 37 L 210 37 L 180 68 Z"
            fill="#E0F2FE"
            opacity="0.22"
          />
        )}

        {/* Matte black B-pillar */}
        <rect x="274" y="30" width="11" height="45" fill="#18181B" />

        {/* Door outline seam (or dark open interior cavity when door swings open!) */}
        {doorOpen ? (
          <>
            {/* Dark interior cabin opening */}
            <path
              d="M 168 74 L 276 74 L 276 135 L 178 135 Z"
              fill="#0F172A"
              stroke="#334155"
              strokeWidth="1.5"
            />
            {/* Front passenger seat silhouette */}
            <path d="M 232 82 L 260 82 L 265 130 L 228 130 Z" fill="#334155" />
            {/* Swung-open white 3-door panel angled outward toward camera */}
            <g
              style={{
                transformOrigin: '168px 104px',
                transform: 'perspective(300px) rotateY(-56deg) translateX(-16px)',
                transition: 'transform 520ms cubic-bezier(0.22, 1, 0.36, 1)',
              }}
            >
              <path
                d="M 168 74 L 274 74 L 274 134 L 178 134 Z"
                fill="url(#corsaWhiteBody)"
                stroke="#64748B"
                strokeWidth="2"
              />
              <rect x="176" y="114" width="98" height="6.5" rx="3" fill="#18181B" />
              <ellipse cx="256" cy="96" rx="8.5" ry="5.5" fill="#18181B" />
            </g>
          </>
        ) : (
          <path
            d="M 168 74 L 276 74 L 276 134 L 178 134 Z"
            fill="none"
            stroke="#94A3B8"
            strokeWidth="1.4"
          />
        )}

        {/* Prominent matte BLACK side rub strip along the Corsa C flank */}
        {!doorOpen && (
          <rect x="166" y="113" width="176" height="6.5" rx="3.2" fill="#18181B" />
        )}

        {/* Matte BLACK door handle (when door closed) */}
        {!doorOpen && (
          <ellipse cx="258" cy="95" rx="8.5" ry="5" fill="#18181B" />
        )}

        {/* Matte BLACK side wing mirror */}
        <path
          d="M 160 72 C 154 64, 174 61, 181 70 C 183 75, 177 81, 166 80 Z"
          fill="#18181B"
        />

        {/* Matte BLACK Corsa C wheel-arch flares */}
        <path
          d="M 74 140 A 38 38 0 0 1 150 140"
          fill="none"
          stroke="#18181B"
          strokeWidth="9"
          strokeLinecap="round"
        />
        <path
          d="M 296 140 A 36 36 0 0 1 368 140"
          fill="none"
          stroke="#18181B"
          strokeWidth="8.5"
          strokeLinecap="round"
        />

        {/* Wheel wells */}
        <circle cx="112" cy="140" r="32" fill="#090B0E" />
        <circle cx="332" cy="140" r="31" fill="#090B0E" />

        {/* Signature 7/8-slot silver Corsa C wheels */}
        <OpelCorsaCWheel cx={112} cy={140} spinning={driving} />
        <OpelCorsaCWheel cx={332} cy={140} spinning={driving} />
      </svg>
    </div>
  );
}

export function NightCarPickupScene({
  characterConfig,
  onComplete,
}: NightCarPickupSceneProps) {
  const [phase, setPhase] = useState<PickupPhase>('EXIT_HOUSE');

  useEffect(() => {
    const timers: number[] = [];
    timers.push(window.setTimeout(() => setPhase('CROSS_STREET'), 2400));
    timers.push(window.setTimeout(() => setPhase('DOOR_OPEN'), 5400));
    timers.push(window.setTimeout(() => setPhase('ENTER_SEAT'), 6500));
    timers.push(window.setTimeout(() => setPhase('DRIVE_AWAY'), 8200));
    timers.push(window.setTimeout(() => setPhase('DEPARTED'), 11200));
    timers.push(window.setTimeout(() => onComplete(), 13400));
    return () => timers.forEach((id) => window.clearTimeout(id));
  }, [onComplete]);

  // Ensure no cat ever appears going out to the city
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

      {/* FULL NIGHT STREET SVG (recreates Opornica photo: Toyota left, curving road, yellow Опорница/Opornica sign, grey fence w/ P signs, utility poles, beige house w/ red roof on RIGHT) */}
      <svg
        viewBox="0 0 1280 720"
        preserveAspectRatio="xMidYMax slice"
        className="absolute inset-0 w-full h-full pointer-events-none"
        aria-hidden="true"
      >
        <defs>
          <linearGradient id="nightGrass" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#14221D" />
            <stop offset="100%" stopColor="#0C1513" />
          </linearGradient>
          <linearGradient id="nightRoad" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#1E2430" />
            <stop offset="100%" stopColor="#141820" />
          </linearGradient>
          <linearGradient id="nightPaving" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#3B3A42" />
            <stop offset="100%" stopColor="#26242C" />
          </linearGradient>
          <radialGradient id="porchWarmGlow" cx="50%" cy="30%" r="70%">
            <stop offset="0%" stopColor="#FDE68A" stopOpacity="0.62" />
            <stop offset="55%" stopColor="#F59E0B" stopOpacity="0.22" />
            <stop offset="100%" stopColor="#F59E0B" stopOpacity="0" />
          </radialGradient>
        </defs>

        {/* Distant dark horizon treeline */}
        <path
          d="M0 315 Q180 288 380 308 T760 300 T1120 296 L1280 308 L1280 385 L0 385 Z"
          fill="#0D191F"
        />

        {/* Grass / fields on both sides */}
        <rect x="0" y="340" width="1280" height="380" fill="url(#nightGrass)" />

        {/* Left industrial / Toyota-style dealership building */}
        <g opacity="0.92">
          <rect x="0" y="274" width="230" height="72" fill="#2A3242" />
          <rect x="190" y="260" width="118" height="86" fill="#354054" />
          <rect x="190" y="260" width="118" height="7" fill="#991B1B" />
          <rect x="296" y="260" width="12" height="86" fill="#991B1B" />
          {/* Lit showroom windows at night */}
          <rect x="206" y="280" width="22" height="22" fill="#475569" />
          <rect x="234" y="280" width="22" height="22" fill="#FDE68A" opacity="0.25" />
          <circle cx="277" cy="291" r="11" fill="none" stroke="#CBD5E1" strokeWidth="2" opacity="0.6" />
          <ellipse cx="277" cy="291" rx="9" ry="4" fill="none" stroke="#CBD5E1" strokeWidth="1.5" opacity="0.55" />
          {/* Low yard fence */}
          <rect x="0" y="330" width="380" height="16" fill="#1F2937" />
        </g>

        {/* Distant small red-roofed house nestled in green trees */}
        <g>
          <ellipse cx="670" cy="300" rx="110" ry="62" fill="#102521" />
          <ellipse cx="775" cy="296" rx="95" ry="66" fill="#0F201D" />
          <ellipse cx="595" cy="316" rx="68" ry="46" fill="#152E28" />
          <rect x="740" y="314" width="52" height="36" fill="#6D5E4C" />
          <polygon points="734,316 766,294 798,316" fill="#7C3121" />
        </g>

        {/* Curving two-lane asphalt road on the LEFT */}
        <path
          d="M 465 340 L 495 340 Q 485 450 560 720 L 20 720 Q 250 475 465 340 Z"
          fill="url(#nightRoad)"
        />
        {/* Side gravel lane on far left */}
        <path d="M 0 510 L 320 400 L 145 720 L 0 720 Z" fill="#252B33" opacity="0.7" />
        {/* White road edge lines */}
        <path
          d="M 468 340 Q 260 472 72 720"
          fill="none"
          stroke="#CBD5E1"
          strokeWidth="3"
          opacity="0.55"
        />
        <path
          d="M 492 340 Q 478 448 548 720"
          fill="none"
          stroke="#CBD5E1"
          strokeWidth="3"
          opacity="0.55"
        />
        {/* Dashed white center line */}
        <path
          d="M 480 340 Q 374 456 298 720"
          fill="none"
          stroke="#E2E8F0"
          strokeWidth="4.5"
          strokeDasharray="24 22"
          opacity="0.72"
        />

        {/* Interlocking concrete brick parking yard in RIGHT foreground */}
        <polygon
          points="720,445 1280,530 1280,720 535,720 495,525"
          fill="url(#nightPaving)"
        />
        <polygon points="840,515 1135,565 1030,680 715,610" fill="#4C3B40" opacity="0.45" />

        {/* Utility concrete poles & overhead power lines */}
        <g stroke="#0F172A" strokeLinecap="round">
          <rect x="615" y="198" width="9" height="176" fill="#475569" stroke="none" />
          <rect x="582" y="198" width="76" height="6" fill="#64748B" stroke="none" />
          <rect x="546" y="255" width="5" height="98" fill="#3F4B5D" stroke="none" />
          <path d="M0 165 Q300 212 586 201" fill="none" stroke="#1E293B" strokeWidth="1.6" />
          <path d="M0 185 Q305 232 620 202" fill="none" stroke="#1E293B" strokeWidth="1.6" />
          <path d="M652 201 Q960 220 1280 125" fill="none" stroke="#1E293B" strokeWidth="1.8" />
          <path d="M620 202 Q950 182 1280 64" fill="none" stroke="#1E293B" strokeWidth="1.8" />
        </g>

        {/* Yellow Serbian road sign: Опорница / Opornica */}
        <g>
          <rect x="544" y="314" width="4.5" height="72" fill="#64748B" />
          <rect x="572" y="314" width="4.5" height="72" fill="#64748B" />
          <rect
            x="530"
            y="296"
            width="62"
            height="32"
            rx="3"
            fill="#EAB308"
            stroke="#111827"
            strokeWidth="2.4"
          />
          <polygon points="534,312 541,305 541,319" fill="#111827" />
          <text
            x="564"
            y="310"
            textAnchor="middle"
            fill="#0F172A"
            fontSize="8.5"
            fontWeight="800"
            fontFamily="sans-serif"
          >
            Опорница
          </text>
          <text
            x="564"
            y="322"
            textAnchor="middle"
            fill="#0F172A"
            fontSize="8"
            fontWeight="700"
            fontFamily="sans-serif"
          >
            Opornica
          </text>
        </g>

        {/* RIGHT: BEIGE/CREAM 2-STORY SERBIAN HOUSE (faithful to attached street photo!) */}
        <g>
          {/* Warm night porch light glow spilling into yard */}
          <ellipse cx="1075" cy="390" rx="165" ry="118" fill="url(#porchWarmGlow)" />

          {/* Main beige 2-story house body */}
          <rect x="858" y="255" width="218" height="162" fill="#B5A68E" stroke="#5A5043" strokeWidth="1.5" />
          {/* Slightly darker right side wing */}
          <rect x="1010" y="268" width="230" height="148" fill="#9D8E78" />

          {/* Triangular front gable on left (upper story) */}
          <polygon points="842,262 938,188 1036,262" fill="#BFA98B" stroke="#5A5043" strokeWidth="1.5" />
          {/* Terracotta red-orange hipped roof */}
          <polygon points="834,264 938,184 1044,264 1030,270 938,200 846,270" fill="#A64628" />
          <polygon points="938,184 1140,192 1218,266 1034,266" fill="#923B22" stroke="#5F2312" strokeWidth="1.5" />
          {/* Roof tile ribbing */}
          <g stroke="#7A2D18" strokeWidth="1.3" opacity="0.55">
            <line x1="975" y1="205" x2="1055" y2="266" />
            <line x1="1015" y1="205" x2="1095" y2="266" />
            <line x1="1055" y1="205" x2="1135" y2="266" />
            <line x1="1095" y1="205" x2="1175" y2="266" />
          </g>

          {/* Upper-floor balcony & railing on left side */}
          <rect x="852" y="286" width="118" height="24" fill="none" stroke="#475569" strokeWidth="2" />
          <line x1="870" y1="286" x2="870" y2="310" stroke="#475569" strokeWidth="1.5" />
          <line x1="890" y1="286" x2="890" y2="310" stroke="#475569" strokeWidth="1.5" />
          <line x1="910" y1="286" x2="910" y2="310" stroke="#475569" strokeWidth="1.5" />
          <line x1="930" y1="286" x2="930" y2="310" stroke="#475569" strokeWidth="1.5" />
          <line x1="950" y1="286" x2="950" y2="310" stroke="#475569" strokeWidth="1.5" />
          <rect x="846" y="308" width="128" height="7" fill="#7D7262" />

          {/* Upper story softly lit bedroom window + gable window */}
          <rect x="922" y="220" width="32" height="26" fill="#1E293B" stroke="#E2E8F0" strokeWidth="2" />
          <rect x="888" y="274" width="44" height="32" fill="#FDE68A" opacity="0.28" stroke="#E2E8F0" strokeWidth="2" />
          <rect x="980" y="274" width="32" height="26" fill="#1E293B" stroke="#E2E8F0" strokeWidth="2" />

          {/* Ground-floor house door (where she exits!) */}
          <rect x="996" y="344" width="34" height="68" fill={phase === 'EXIT_HOUSE' ? '#FDE68A' : '#334155'} stroke="#1E293B" strokeWidth="2" />
          <rect x="916" y="342" width="34" height="26" fill="#1E293B" stroke="#CBD5E1" strokeWidth="2" />

          {/* Iconic covered porch/veranda on RIGHT with orange terracotta tiled awning */}
          <polygon points="972,334 1086,282 1268,334 1268,342 972,342" fill="#B24A29" stroke="#6B2814" strokeWidth="1.8" />
          {/* Porch warm ceiling bulb */}
          <circle cx="1055" cy="347" r="5" fill="#FEF08A" />
          {/* Slender porch columns */}
          <rect x="986" y="342" width="8" height="76" fill="#52525B" />
          <rect x="1116" y="342" width="8" height="76" fill="#52525B" />
          <rect x="1222" y="342" width="8" height="76" fill="#52525B" />
        </g>

        {/* Grey metal sliding fence / wall with blue P parking signs */}
        <g>
          {/* Open sliding gate section on left (she walks out here!) */}
          <rect x="708" y="362" width="186" height="90" fill="#5B616A" stroke="#2D323A" strokeWidth="2" />
          {/* Right solid parking wall section */}
          <polygon points="914,394 1280,456 1280,555 914,466" fill="#4B5159" stroke="#272B33" strokeWidth="2" />
          {/* Two iconic blue P parking signs */}
          <g transform="translate(972, 415)">
            <rect width="30" height="24" rx="2" fill="#1D4ED8" stroke="#E2E8F0" strokeWidth="1.5" />
            <text x="15" y="18" textAnchor="middle" fill="#FFFFFF" fontSize="16" fontWeight="900" fontFamily="sans-serif">P</text>
          </g>
          <g transform="translate(1152, 444)">
            <rect width="36" height="28" rx="2" fill="#1D4ED8" stroke="#E2E8F0" strokeWidth="1.5" />
            <text x="18" y="21" textAnchor="middle" fill="#FFFFFF" fontSize="19" fontWeight="900" fontFamily="sans-serif">P</text>
          </g>
          {/* Yellow shop sign edge on far right */}
          <rect x="1228" y="366" width="52" height="58" rx="4" fill="#D4C98E" stroke="#3F3F46" strokeWidth="2" opacity="0.88" />
          <text x="1248" y="405" fill="#18181B" fontSize="30" fontWeight="900" fontFamily="sans-serif">M</text>
        </g>

        {/* Small garden hedge/shrub near porch */}
        <ellipse cx="1095" cy="404" rx="48" ry="26" fill="#1B3022" />
        <ellipse cx="1142" cy="410" rx="38" ry="22" fill="#15261B" />
      </svg>

      {/* ANIMATED WHITE 3-DOOR OPEL CORSA C (parked on left road, drives away left down Opornica road!) */}
      <div
        className="absolute left-[4%] sm:left-[10%] bottom-[13%] sm:bottom-[14%] z-20 will-change-transform"
        style={{
          transform: driving
            ? 'translate3d(-120vw, -22px, 0) scale(0.82)'
            : 'translate3d(0, 0, 0) scale(1)',
          transition: driving
            ? 'transform 2.9s cubic-bezier(0.32, 0, 0.75, 0.5)'
            : 'none',
        }}
      >
        <WhiteOpelCorsaC
          doorOpen={doorOpen}
          passengerInside={passengerInside}
          driving={driving}
          config={outfitNoCat}
        />
      </div>

      {/* PLAYER'S CHARACTER (exits house on RIGHT in dark -> crosses street to LEFT -> enters Corsa C as suvozač! NO CAT!) */}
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

      {/* Subtle night vignette for cinematic depth */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_50%_55%,transparent_48%,rgba(2,6,18,0.72)_100%)]"
      />

      {/* Minimal top night label */}
      <div className="absolute top-5 inset-x-0 z-40 flex justify-center px-4 pointer-events-none">
        <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-black/60 backdrop-blur-md border border-white/15 text-xs font-extrabold tracking-wide text-[#E2E8F0]">
          <Moon className="w-3.5 h-3.5 text-[#FDE047]" />
          <span>Petak uveče · Opornica</span>
        </div>
      </div>

      {/* Clean transition card straight into front-windshield driving scene */}
      {phase === 'DEPARTED' && (
        <div className="fixed inset-0 z-50 bg-[#050816]/86 backdrop-blur-sm flex flex-col items-center justify-center p-6 text-center movie-msg-in">
          <h2 className="font-display text-5xl sm:text-7xl font-black text-[#FDE047] drop-shadow-[0_6px_26px_rgba(250,204,21,0.35)] leading-none">
            Na putu do Trezora
          </h2>
        </div>
      )}
    </div>
  );
}
