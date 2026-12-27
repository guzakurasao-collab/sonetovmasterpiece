import { useEffect, useState } from 'react';
import { Heart, Moon } from 'lucide-react';
import { CharacterConfig } from '../data/characterData';
import { SimsAvatarSvg } from './SimsAvatarSvg';
import { NebojsaRealisticSvg } from './NebojsaRealisticSvg';
import { MindParkNightSvg } from './MindParkNightSvg';
import { SeptemberChatScene } from './SeptemberChatScene';
import { playKissSound } from '../utils/sound';

type DateSceneStage =
  | 'settle'
  | 'say_line'
  | 'kiss'
  | 'keep_driving'
  | 'drive_right_pass'
  | 'ending_slide'
  | 'september_chat';

interface DateCarFrontSceneProps {
  characterConfig: CharacterConfig;
  playerName?: string;
}

const REAR_STARS = [
  { id: 1, left: 10, top: 18, size: 2, dur: 2.8, delay: 0.2 },
  { id: 2, left: 24, top: 12, size: 2.4, dur: 3.4, delay: 0.9 },
  { id: 3, left: 42, top: 22, size: 1.8, dur: 2.6, delay: 0.4 },
  { id: 4, left: 58, top: 15, size: 2.2, dur: 3.1, delay: 1.1 },
  { id: 5, left: 74, top: 20, size: 2, dur: 3.6, delay: 0.3 },
  { id: 6, left: 88, top: 13, size: 2.4, dur: 2.9, delay: 0.7 },
];

const KISS_HEARTS = [
  { id: 1, x: -42, y: -62, size: 26, delay: 0, glyph: '❤️' },
  { id: 2, x: 38, y: -74, size: 30, delay: 140, glyph: '💖' },
  { id: 3, x: -12, y: -96, size: 24, delay: 260, glyph: '💕' },
  { id: 4, x: 56, y: -42, size: 22, delay: 380, glyph: '❤️' },
  { id: 5, x: -58, y: -32, size: 20, delay: 480, glyph: '💗' },
  { id: 6, x: 14, y: -112, size: 26, delay: 620, glyph: '💘' },
];

function PoloRearTurnNight({ config }: { config: CharacterConfig }) {
  return (
    <svg
      viewBox="0 0 260 190"
      className="w-[190px] sm:w-[240px] h-auto overflow-visible drop-shadow-[0_14px_24px_rgba(0,0,0,0.88)]"
      aria-label="Srebrni VW Polo KG 169 AX skreće desno ka MIND Parku"
    >
      <defs>
        <linearGradient id="rearPoloBody" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#F1F5F9" />
          <stop offset="45%" stopColor="#CBD5E1" />
          <stop offset="100%" stopColor="#64748B" />
        </linearGradient>
        <linearGradient id="rearHeadlightSpread" x1="0.5" y1="1" x2="0.5" y2="0">
          <stop offset="0%" stopColor="#FEF9C3" stopOpacity="0.62" />
          <stop offset="55%" stopColor="#FDE68A" stopOpacity="0.22" />
          <stop offset="100%" stopColor="#FEF9C3" stopOpacity="0" />
        </linearGradient>
        <radialGradient id="rearTailGlow" cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor="#EF4444" stopOpacity="0.9" />
          <stop offset="100%" stopColor="#EF4444" stopOpacity="0" />
        </radialGradient>
        <radialGradient id="rearBrakeGround" cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor="#DC2626" stopOpacity="0.48" />
          <stop offset="100%" stopColor="#DC2626" stopOpacity="0" />
        </radialGradient>
      </defs>

      {/* Headlight beams projecting forward-right along the curving road ahead */}
      <polygon points="48,72 -18,-62 118,-78 130,66" fill="url(#rearHeadlightSpread)" />
      <polygon points="130,66 112,-78 272,-54 214,72" fill="url(#rearHeadlightSpread)" />

      {/* Ground shadow & soft red taillight reflection on dark asphalt */}
      <ellipse cx="130" cy="158" rx="96" ry="18" fill="#000" opacity="0.72" />
      <ellipse cx="130" cy="166" rx="108" ry="20" fill="url(#rearBrakeGround)" />

      {/* Rear tires */}
      <rect x="40" y="122" width="32" height="44" rx="10" fill="#090B0E" />
      <rect x="188" y="122" width="32" height="44" rx="10" fill="#090B0E" />

      {/* Silver metallic VW Polo 9N hatchback body */}
      <path
        d="M 46 82 C 50 52, 62 34, 82 28 C 110 22, 150 22, 178 28 C 198 34, 210 52, 214 82 L 222 108 C 224 126, 222 142, 208 148 L 52 148 C 38 142, 36 126, 38 108 Z"
        fill="url(#rearPoloBody)"
        stroke="#475569"
        strokeWidth="1.8"
      />

      {/* Side mirrors */}
      <ellipse cx="38" cy="70" rx="11" ry="6" fill="#CBD5E1" stroke="#475569" strokeWidth="1.2" />
      <ellipse cx="222" cy="70" rx="11" ry="6" fill="#CBD5E1" stroke="#475569" strokeWidth="1.2" />

      {/* Rear windshield with cozy pink glow and silhouettes of Nebojša & her */}
      <path
        d="M 64 78 C 68 54, 78 40, 94 37 C 118 34, 142 34, 166 37 C 182 40, 192 54, 196 78 Z"
        fill="#0F172A"
        stroke="#1E293B"
        strokeWidth="2.4"
      />
      <path
        d="M 68 76 C 72 56, 82 43, 96 40 C 118 37, 142 37, 164 40 C 178 43, 188 56, 192 76 Z"
        fill="#F472B6"
        opacity="0.2"
      />
      {/* Passenger (left) & Nebojša (right) silhouettes */}
      <circle cx="104" cy="59" r="9.5" fill={config.hairColor} opacity="0.9" />
      <path d="M 88 76 C 90 66, 118 66, 120 76 Z" fill={config.topColor} opacity="0.88" />
      <circle cx="156" cy="57" r="9.5" fill="#1E1816" opacity="0.92" />
      <path d="M 140 76 C 142 66, 170 66, 172 76 Z" fill="#111827" opacity="0.92" />

      {/* High-mounted third brake light */}
      <rect x="114" y="34" width="32" height="4.5" rx="2" fill="#EF4444" />

      {/* VW rear emblem */}
      <circle cx="130" cy="96" r="8.5" fill="#0F172A" stroke="#E2E8F0" strokeWidth="1.4" />
      <text x="130" y="99" textAnchor="middle" fill="#E2E8F0" fontSize="7.4" fontWeight="900">
        VW
      </text>

      {/* Left & right Polo 9N red taillights + soft halo glow */}
      <ellipse cx="55" cy="100" rx="26" ry="20" fill="url(#rearTailGlow)" />
      <ellipse cx="205" cy="100" rx="26" ry="20" fill="url(#rearTailGlow)" />
      <rect x="41" y="84" width="26" height="30" rx="7" fill="#DC2626" stroke="#7F1D1D" strokeWidth="1.4" />
      <circle cx="54" cy="95" r="5.5" fill="#FCA5A5" />
      <rect x="193" y="84" width="26" height="30" rx="7" fill="#DC2626" stroke="#7F1D1D" strokeWidth="1.4" />
      <circle cx="206" cy="95" r="5.5" fill="#FCA5A5" />

      {/* Blinking amber RIGHT turn signal */}
      <rect
        x="198"
        y="102"
        width="17"
        height="8"
        rx="3"
        fill="#FBBF24"
        className="polo-blinker-amber"
      />

      {/* Black rear bumper rub strip */}
      <path d="M 40 124 L 220 124 L 220 132 L 40 132 Z" fill="#18181B" opacity="0.88" />

      {/* Crisp Serbian license plate: SRB | KG 169 AX */}
      <rect x="92" y="109" width="76" height="19" rx="3" fill="#F8FAFC" stroke="#0F172A" strokeWidth="1.3" />
      <rect x="92" y="109" width="12" height="19" rx="2" fill="#1D4ED8" />
      <text x="98" y="121.5" textAnchor="middle" fill="#FFFFFF" fontSize="5.2" fontWeight="900">
        SRB
      </text>
      <text x="136" y="122" textAnchor="middle" fill="#0F172A" fontSize="8.8" fontWeight="900" fontFamily="monospace">
        KG 169 AX
      </text>
    </svg>
  );
}

export function DateCarFrontScene({ characterConfig, playerName }: DateCarFrontSceneProps) {
  const heroName = playerName?.trim() || 'Tvoj lik';
  const [stage, setStage] = useState<DateSceneStage>('settle');
  const [endingSlideIdx, setEndingSlideIdx] = useState(0);
  const [visibleEndLines, setVisibleEndLines] = useState(1);

  const outfitNoCat: CharacterConfig = { ...characterConfig, catEnabled: false };

  const dramaticSlides = [
    {
      id: 'kiss_aftermath',
      bg: 'from-[#06030D] via-[#1B0928] to-[#040B1C]',
      glow: 'bg-[radial-gradient(circle_at_50%_45%,rgba(244,114,182,0.18)_0%,rgba(250,204,21,0.08)_42%,transparent_72%)]',
      lineDelayMs: 3200,
      accentClass:
        'text-5xl sm:text-7xl font-black text-[#FDE047] drop-shadow-[0_6px_34px_rgba(250,204,21,0.5)]',
      lines: [
        `Tako su ${heroName} i kid blejali, ljubili se i uživali...`,
        'Ni ne sluteći da će im biti tako prelepo, jer je sve spontano,',
        'sve dok...',
      ],
    },
    {
      id: 'good_days',
      bg: 'from-[#050816] via-[#131033] to-[#060A18]',
      glow: 'bg-[radial-gradient(circle_at_50%_48%,rgba(129,140,248,0.18)_0%,rgba(250,204,21,0.08)_48%,transparent_76%)]',
      lineDelayMs: 2600,
      accentClass:
        'text-4xl sm:text-6xl font-black text-[#FDE047] drop-shadow-[0_6px_34px_rgba(250,204,21,0.48)]',
      lines: [
        'Sve je bilo super danima...',
        'Dopisivali se.',
        'Čuli.',
        'Blejali.',
        'Sve dok se jednog dana...',
      ],
    },
    {
      id: 'confession_split',
      bg: 'from-[#0C0308] via-[#260714] to-[#07070F]',
      glow: 'bg-[radial-gradient(circle_at_50%_50%,rgba(244,63,94,0.22)_0%,rgba(127,29,29,0.16)_46%,transparent_78%)]',
      lineDelayMs: 4200,
      accentClass:
        'text-3xl sm:text-5xl font-black text-[#FDA4AF] drop-shadow-[0_6px_32px_rgba(244,63,94,0.5)]',
      lines: [
        `Kada su ${heroName} i kid bili kod njega i pričali o njima i kako im je lepo,`,
        `kid se otvorio i rekao sve što ${heroName} nije znala o njemu...`,
        'Ni ne sluteći da će to nju naljutiti i rastaviti ih skroz...',
      ],
    },
    {
      id: 'sad_cliffhanger',
      bg: 'from-[#040712] via-[#0F172A] to-[#05040B]',
      glow: 'bg-[radial-gradient(circle_at_50%_52%,rgba(56,189,248,0.14)_0%,rgba(250,204,21,0.12)_48%,transparent_78%)]',
      lineDelayMs: 4100,
      accentClass:
        'text-4xl sm:text-6xl font-black text-[#FDE047] drop-shadow-[0_6px_36px_rgba(250,204,21,0.55)]',
      lines: [
        'Kid, tako tužan, iz očajničkog pokušaja da se pomire, pokušavao je sve,',
        `ali ${heroName} nije ni obraćala pažnju više na to...`,
        'Sve dok jednog dana nisu zablejali i bilo je...',
        'Ako mi ne veruješ — uveri se i sama.',
      ],
    },
  ];

  const activeSlide = dramaticSlides[endingSlideIdx];

  // Auto-choreograph the front-windshield date & kiss sequence
  useEffect(() => {
    if (stage === 'settle') {
      const t = window.setTimeout(() => setStage('say_line'), 1900);
      return () => window.clearTimeout(t);
    }
    if (stage === 'say_line') {
      const t = window.setTimeout(() => setStage('kiss'), 3200);
      return () => window.clearTimeout(t);
    }
    if (stage === 'kiss') {
      playKissSound();
      const t = window.setTimeout(() => setStage('keep_driving'), 3400);
      return () => window.clearTimeout(t);
    }
    if (stage === 'keep_driving') {
      const t = window.setTimeout(() => {
        setStage('drive_right_pass');
      }, 3200);
      return () => window.clearTimeout(t);
    }
    if (stage === 'drive_right_pass') {
      const tEnd = window.setTimeout(() => {
        setEndingSlideIdx(0);
        setVisibleEndLines(1);
        setStage('ending_slide');
      }, 5400);
      return () => window.clearTimeout(tEnd);
    }
    if (stage === 'ending_slide' && visibleEndLines < activeSlide.lines.length) {
      const t = window.setTimeout(
        () => setVisibleEndLines((n) => n + 1),
        activeSlide.lineDelayMs
      );
      return () => window.clearTimeout(t);
    }
  }, [stage, endingSlideIdx, visibleEndLines, activeSlide.lines.length, activeSlide.lineDelayMs]);

  const isSaying = stage === 'say_line';
  const isKissing = stage === 'kiss';
  const isAfterKiss = stage === 'keep_driving';

  if (stage === 'september_chat') {
    return <SeptemberChatScene characterConfig={outfitNoCat} playerName={playerName} />;
  }

  if (stage === 'ending_slide') {
    const allLinesVisible = visibleEndLines >= activeSlide.lines.length;
    const hasNextSlide = endingSlideIdx < dramaticSlides.length - 1;

    function handleAdvanceSlide() {
      if (!allLinesVisible) {
        setVisibleEndLines((n) => n + 1);
        return;
      }
      if (hasNextSlide) {
        setEndingSlideIdx((i) => i + 1);
        setVisibleEndLines(1);
      } else {
        setStage('september_chat');
      }
    }

    return (
      <div
        key={activeSlide.id}
        onClick={handleAdvanceSlide}
        className={`fixed inset-0 z-50 bg-gradient-to-br ${activeSlide.bg} text-white flex flex-col items-center justify-center p-6 sm:p-10 text-center select-none cursor-pointer overflow-hidden transition-colors duration-700`}
      >
        <div
          aria-hidden="true"
          className={`pointer-events-none absolute inset-0 ${activeSlide.glow}`}
        />
        <div className="relative max-w-4xl space-y-5 sm:space-y-7">
          {activeSlide.lines.slice(0, visibleEndLines).map((line, idx) => {
            const isCliffhanger = idx === activeSlide.lines.length - 1;
            const isShortBeat =
              activeSlide.id === 'good_days' && idx >= 1 && idx <= 3;
            return (
              <p
                key={idx}
                className={`movie-msg-in font-display leading-snug tracking-tight ${
                  isCliffhanger
                    ? activeSlide.accentClass
                    : isShortBeat
                      ? 'text-3xl sm:text-5xl font-black text-white/95 drop-shadow-[0_4px_20px_rgba(0,0,0,0.85)]'
                      : 'text-xl sm:text-3xl md:text-4xl font-extrabold text-white/92 drop-shadow-[0_4px_20px_rgba(0,0,0,0.82)]'
                }`}
              >
                {line}
              </p>
            );
          })}
        </div>

        {/* Progress dots */}
        <div className="relative mt-10 flex items-center gap-2">
          {dramaticSlides.map((slide, idx) => (
            <span
              key={slide.id}
              className={`h-1.5 rounded-full transition-all duration-500 ${
                idx === endingSlideIdx
                  ? 'w-7 bg-[#FDE047]'
                  : idx < endingSlideIdx
                    ? 'w-2 bg-white/55'
                    : 'w-2 bg-white/20'
              }`}
            />
          ))}
        </div>

        <div className="relative mt-6 min-h-[44px] flex items-center justify-center">
          {!allLinesVisible ? (
            <span className="text-xs font-semibold text-white/55 tracking-wide">
              Klikni za sledeću rečenicu
            </span>
          ) : (
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                handleAdvanceSlide();
              }}
              className="px-6 py-2.5 rounded-full bg-white/12 hover:bg-white/22 border border-white/25 backdrop-blur-md text-sm font-extrabold text-[#FEF08A] shadow-[0_10px_28px_rgba(0,0,0,0.45)] transition-all cursor-pointer"
            >
              {hasNextSlide ? 'Sledeći slajd →' : 'Nastavi →'}
            </button>
          )}
        </div>
      </div>
    );
  }

  if (stage === 'drive_right_pass') {
    return (
      <div
        onClick={() => {
          setEndingSlideIdx(0);
          setVisibleEndLines(1);
          setStage('ending_slide');
        }}
        className="fixed inset-0 z-50 w-screen h-screen overflow-hidden bg-[#020612] flex items-center justify-center select-none cursor-pointer"
      >
        {/* Pinned 1033x599 stage so photo landmarks and car path align precisely on every viewport */}
        <div
          className="relative overflow-hidden bg-[#020612] shadow-2xl"
          style={{
            width: 'min(100vw, calc(100vh * 1033 / 599))',
            height: 'min(100vh, calc(100vw * 599 / 1033))',
          }}
        >
          {/* Fully animated illustrated night-time MIND Park intersection */}
          <MindParkNightSvg />

          {/* Silver 2003 VW Polo KG 169 AX turning RIGHT around the island toward MIND Park */}
          <div className="polo-turn-mindpark absolute z-20 flex flex-col items-center pointer-events-none">
            <div className="flex gap-1.5 mb-0.5 animate-bounce">
              <span className="text-base sm:text-lg">❤️</span>
              <span className="text-sm sm:text-base">💕</span>
            </div>
            <PoloRearTurnNight config={outfitNoCat} />
          </div>
        </div>

        {/* Top minimal label */}
        <div className="absolute top-6 inset-x-0 z-40 flex justify-center px-4 pointer-events-none">
          <div className="inline-flex items-center gap-2 px-5 py-1.5 rounded-full bg-black/62 backdrop-blur-md border border-white/15 text-xs sm:text-sm font-extrabold tracking-wide text-[#FEF08A] shadow-lg">
            <Heart className="w-3.5 h-3.5 fill-[#F472B6] text-[#F472B6]" />
            <span>{heroName} i Kid · G.Jarušice</span>
          </div>
        </div>

        {/* Bottom hint */}
        <div className="absolute bottom-5 inset-x-0 z-40 flex justify-center pointer-events-none">
          <div className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full bg-black/55 border border-white/15 text-[11px] font-semibold text-white/75">
            Klikni za nastavak
          </div>
        </div>
      </div>
    );
  }

  return (
    <div
      onClick={() => {
        if (stage === 'settle') setStage('say_line');
        else if (stage === 'say_line') setStage('kiss');
        else if (stage === 'kiss') setStage('keep_driving');
        else if (stage === 'keep_driving') {
          setStage('drive_right_pass');
        }
      }}
      className="fixed inset-0 z-50 w-screen h-screen overflow-hidden bg-[#03060E] select-none flex flex-col items-center justify-center cursor-pointer"
    >
      {/* NIGHT EXTERIOR & FRONT WINDSHIELD */}
      <div className="relative w-full h-full flex items-center justify-center">
        <div className="absolute inset-0 bg-gradient-to-b from-[#040817] via-[#0B142C] to-[#111827]" />

        {REAR_STARS.map((s) => (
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

        {/* Passing warm streetlamps */}
        <div aria-hidden="true" className="pointer-events-none absolute inset-0 overflow-hidden">
          {[0, 0.85, 1.7].map((delay, idx) => (
            <div
              key={`l-${idx}`}
              className="car-lamp-left absolute left-[36%] top-[34%] flex flex-col items-center"
              style={{ animationDelay: `${delay}s` }}
            >
              <div className="w-8 h-8 rounded-full bg-[#FDE68A] shadow-[0_0_38px_18px_rgba(245,158,11,0.55)]" />
              <div className="w-1.5 h-32 bg-[#0B1120]/70" />
            </div>
          ))}
          {[0.35, 1.2, 2.0].map((delay, idx) => (
            <div
              key={`r-${idx}`}
              className="car-lamp-right absolute right-[36%] top-[34%] flex flex-col items-center"
              style={{ animationDelay: `${delay}s` }}
            >
              <div className="w-8 h-8 rounded-full bg-[#FDE68A] shadow-[0_0_38px_18px_rgba(245,158,11,0.55)]" />
              <div className="w-1.5 h-32 bg-[#0B1120]/70" />
            </div>
          ))}
        </div>

        {/* Windshield cabin */}
        <div className="movie-car-idle relative w-full h-full max-w-[1440px] overflow-hidden">
          {/* Interior headliner */}
          <div className="absolute inset-x-0 top-0 h-[14%] bg-gradient-to-b from-[#070A12] via-[#131823] to-[#1D2433]" />

          {/* Rear window horizon */}
          <div className="absolute left-[18%] right-[18%] top-[17%] h-[34%] rounded-t-3xl bg-gradient-to-b from-[#050B1B] via-[#0B1530] to-[#18233A] border-t-4 border-[#1B2230] shadow-inner overflow-hidden">
            <div className="absolute left-[22%] bottom-4 w-3 h-3 rounded-full bg-[#EF4444]/75 blur-[2px] animate-pulse" />
            <div className="absolute right-[24%] bottom-5 w-2.5 h-2.5 rounded-full bg-[#FDE68A]/70 blur-[2px] animate-pulse" />
            <div className="absolute inset-x-0 bottom-0 h-[28%] bg-[#0D111A] rounded-t-xl border-t border-white/5" />
          </div>

          {/* Rear-view mirror */}
          <div className="absolute left-1/2 -translate-x-1/2 top-[10%] z-30 flex flex-col items-center pointer-events-none">
            <div className="w-2 h-8 bg-[#0E1117]" />
            <div className="w-36 sm:w-44 h-10 sm:h-11 rounded-[14px] bg-gradient-to-b from-[#1E2433] to-[#0B0F17] border-2 border-[#334155]/75 shadow-[0_12px_26px_rgba(0,0,0,0.8)] flex items-center justify-center">
              <div className="w-[88%] h-[68%] rounded-[9px] bg-gradient-to-b from-[#0A1328] via-[#1B253B] to-[#0C121F] flex items-center justify-center gap-5">
                <span className="w-2 h-2 rounded-full bg-[#FDE68A]/65 blur-[1px]" />
                <span className="w-2 h-2 rounded-full bg-[#FDE68A]/55 blur-[1px]" />
              </div>
            </div>
          </div>

          {/* Romantic warm pink ambient cabin glow during the kiss! */}
          {isKissing && (
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 z-25 bg-[radial-gradient(circle_at_50%_54%,rgba(244,114,182,0.34)_0%,rgba(251,113,133,0.14)_35%,transparent_65%)] movie-msg-in"
            />
          )}

          {/* LEFT SEAT (PASSENGER): Chosen character leaning over so lips TOUCH Nebojša! */}
          <div
            className={`absolute bottom-[13%] sm:bottom-[12%] z-20 flex flex-col items-center transition-all duration-700 ease-out ${
              isKissing ? 'left-1/2' : 'left-[2%] sm:left-[10%] md:left-[14%]'
            }`}
            style={{
              transform: isKissing
                ? 'translateX(-82%) translateY(-4px) rotate(16deg)'
                : 'translateX(0) rotate(0deg)',
            }}
            data-seat="passenger"
          >
            {/* Speech bubble */}
            {isSaying && (
              <div className="movie-msg-in absolute -top-24 sm:-top-28 left-1/2 -translate-x-1/2 w-[250px] sm:w-[310px] z-40 pointer-events-none">
                <div className="relative rounded-2xl bg-gradient-to-br from-[#FFF1F2] to-[#FCE7F3] border-2 border-[#F472B6] px-4 py-2.5 text-[#1E1B2E] shadow-[0_12px_30px_rgba(0,0,0,0.55)] text-center">
                  <div className="text-[13px] sm:text-[15px] font-extrabold leading-snug">
                    Ja ovo moram da uradim...
                  </div>
                  <span className="absolute -bottom-2.5 left-1/2 -translate-x-1/2 w-4 h-4 bg-[#FCE7F3] border-r-2 border-b-2 border-[#F472B6] rotate-45" />
                </div>
              </div>
            )}

            <div className="relative flex flex-col items-center">
              <div
                aria-hidden="true"
                className="absolute -top-4 w-36 sm:w-44 h-32 sm:h-36 rounded-[28px] bg-gradient-to-b from-[#1F242F] to-[#11151D] border border-white/8 shadow-2xl"
              />
              <div
                aria-hidden="true"
                className="absolute bottom-0 -z-10 w-60 sm:w-76 h-56 sm:h-64 rounded-t-[44px] bg-gradient-to-b from-[#1B202B] to-[#0C0F16] border-t border-white/8"
              />
              <div className="relative h-[285px] sm:h-[340px] md:h-[385px] w-[260px] sm:w-[310px] md:w-[345px] overflow-hidden flex items-start justify-center">
                <SimsAvatarSvg
                  config={{ ...outfitNoCat, headPose: 'upright' }}
                  mood="happy"
                  hidePlumbob
                  className="h-[510px] sm:h-[605px] md:h-[685px] w-auto shrink-0 -mt-[42px] sm:-mt-[50px] md:-mt-[56px] brightness-[1.06] drop-shadow-[0_14px_26px_rgba(0,0,0,0.65)]"
                />
              </div>
            </div>
          </div>

          {/* RIGHT SEAT (DRIVER): Nebojša leaning in so their lips touch at center! */}
          <div
            className={`absolute bottom-[13%] sm:bottom-[12%] z-20 flex flex-col items-center transition-all duration-700 ease-out ${
              isKissing ? 'right-1/2' : 'right-[2%] sm:right-[10%] md:right-[14%]'
            }`}
            style={{
              transform: isKissing
                ? 'translateX(80%) translateY(-2px) rotate(-14deg)'
                : 'translateX(0) rotate(0deg)',
            }}
            data-seat="driver"
          >
            <div className="relative flex flex-col items-center">
              <div
                aria-hidden="true"
                className="absolute -top-4 w-36 sm:w-44 h-32 sm:h-36 rounded-[28px] bg-gradient-to-b from-[#1F242F] to-[#11151D] border border-white/8 shadow-2xl"
              />
              <div
                aria-hidden="true"
                className="absolute bottom-0 -z-10 w-60 sm:w-76 h-56 sm:h-64 rounded-t-[44px] bg-gradient-to-b from-[#1B202B] to-[#0C0F16] border-t border-white/8"
              />

              <NebojsaRealisticSvg
                smilingBig={isKissing || isAfterKiss}
                blushing={isKissing || isAfterKiss}
                className="h-[285px] sm:h-[340px] md:h-[385px] w-auto drop-shadow-[0_14px_26px_rgba(0,0,0,0.72)]"
              />

              {/* Seatbelt strap */}
              <div
                aria-hidden="true"
                className="pointer-events-none absolute right-[24%] bottom-[2%] w-4 h-36 bg-gradient-to-b from-[#2A2F3A] to-[#151820] border-x border-black/40 rotate-[24deg] rounded-sm opacity-90"
              />

              {/* VW steering wheel with Nebojša's hands holding it */}
              <div className="absolute -bottom-8 sm:-bottom-10 left-1/2 -translate-x-1/2 z-30 pointer-events-none">
                <div className="cici-steer-sway relative w-44 sm:w-52 h-28 sm:h-32">
                  <svg viewBox="0 0 220 140" className="w-full h-full drop-shadow-[0_-6px_18px_rgba(0,0,0,0.85)]">
                    <ellipse cx="110" cy="92" rx="92" ry="68" fill="none" stroke="#141820" strokeWidth="17" />
                    <ellipse cx="110" cy="92" rx="92" ry="68" fill="none" stroke="#334155" strokeWidth="2.5" opacity="0.45" />
                    <path d="M22 92 L82 96" stroke="#1C222D" strokeWidth="15" strokeLinecap="round" />
                    <path d="M198 92 L138 96" stroke="#1C222D" strokeWidth="15" strokeLinecap="round" />
                    <rect x="76" y="76" width="68" height="44" rx="18" fill="#181D27" stroke="#334155" strokeWidth="1.5" />
                    {/* VW emblem on center of Polo steering wheel */}
                    <circle cx="110" cy="98" r="10.5" fill="#0F172A" stroke="#CBD5E1" strokeWidth="1.8" />
                    <text x="110" y="101.5" textAnchor="middle" fill="#E2E8F0" fontSize="9" fontWeight="900">
                      VW
                    </text>
                    {/* Nebojša's hands gripping the wheel */}
                    <ellipse cx="42" cy="54" rx="16" ry="12" fill="#E3B193" transform="rotate(-22 42 54)" stroke="#A66D49" strokeWidth="1.3" />
                    <ellipse cx="178" cy="54" rx="16" ry="12" fill="#E3B193" transform="rotate(22 178 54)" stroke="#A66D49" strokeWidth="1.3" />
                  </svg>
                </div>
              </div>
            </div>
          </div>

          {/* Kiss mark & floating hearts burst lifted slightly ABOVE their touching lips so the kiss stays clearly visible! */}
          {isKissing && (
            <div className="pointer-events-none absolute left-1/2 -translate-x-1/2 bottom-[58%] sm:bottom-[62%] z-40 flex items-center justify-center">
              <span className="text-4xl sm:text-5xl drop-shadow-[0_8px_22px_rgba(244,114,182,0.85)] animate-bounce">
                💋
              </span>
              {KISS_HEARTS.map((h) => (
                <span
                  key={h.id}
                  className="movie-eye-heart absolute drop-shadow-[0_4px_12px_rgba(244,114,182,0.65)]"
                  style={
                    {
                      fontSize: `${h.size}px`,
                      '--eh-x': `${h.x}px`,
                      '--eh-y': `${h.y}px`,
                      animationDelay: `${h.delay}ms`,
                    } as React.CSSProperties
                  }
                >
                  {h.glyph}
                </span>
              ))}
            </div>
          )}

          {/* Dashboard bottom edge & wipers */}
          <div className="absolute inset-x-0 bottom-0 h-[15%] sm:h-[14%] z-30 bg-gradient-to-b from-[#171C27] via-[#0F131B] to-[#06080D] border-t-2 border-[#334155]/45 shadow-[0_-14px_40px_rgba(0,0,0,0.85)]">
            <div className="absolute right-[22%] top-2 w-40 h-5 rounded-full bg-[#38BDF8]/18 blur-md" />
            <div className="absolute left-[14%] -top-2 w-[36%] h-1.5 rounded-full bg-[#0A0D13] rotate-[-3deg]" />
            <div className="absolute right-[14%] -top-2 w-[34%] h-1.5 rounded-full bg-[#0A0D13] rotate-[3deg]" />
          </div>

          {/* Silver metallic Polo A-pillars & roof lip */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-y-0 left-0 w-10 sm:w-20 bg-gradient-to-r from-[#CBD5E1] via-[#1E2430] to-transparent z-40"
            style={{ clipPath: 'polygon(0 0, 100% 0, 48% 100%, 0 100%)' }}
          />
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-y-0 right-0 w-10 sm:w-20 bg-gradient-to-l from-[#CBD5E1] via-[#1E2430] to-transparent z-40"
            style={{ clipPath: 'polygon(0 0, 100% 0, 100% 100%, 52% 100%)' }}
          />
          <div className="pointer-events-none absolute inset-x-0 top-0 h-3 sm:h-4 bg-gradient-to-b from-[#CBD5E1] to-[#475569]/50 z-40" />

          {/* Sweeping glass reflections */}
          <div aria-hidden="true" className="pointer-events-none absolute inset-0 overflow-hidden z-30">
            <div className="windshield-glint absolute inset-y-0 w-36 bg-gradient-to-r from-transparent via-[#FEF3C7]/35 to-transparent" />
          </div>
        </div>
      </div>

      {/* Night vignette */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 z-40 bg-[radial-gradient(circle_at_50%_46%,transparent_54%,rgba(2,6,18,0.68)_100%)]"
      />

      {/* Top minimal pill */}
      <div className="absolute top-6 inset-x-0 z-50 flex justify-center px-4 pointer-events-none">
        <div className="inline-flex items-center gap-2 px-5 py-1.5 rounded-full bg-black/62 backdrop-blur-md border border-white/15 text-xs sm:text-sm font-extrabold tracking-wide text-[#FEF08A] shadow-lg">
          <Moon className="w-3.5 h-3.5 text-[#FDE047]" />
          <span>{heroName} i Kid · KG 169 AX</span>
        </div>
      </div>

      {/* Bottom subtle hint */}
      <div className="absolute bottom-5 inset-x-0 z-50 flex justify-center pointer-events-none">
        <div className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full bg-black/55 border border-white/15 text-[11px] font-semibold text-white/75">
          {isKissing ? 'Poljubac 💋' : 'Klikni za sledeći trenutak'}
        </div>
      </div>
    </div>
  );
}
