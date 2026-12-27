import { useEffect, useState } from 'react';
import { ChevronLeft, ChevronRight, Moon, Music, Pause, Play, Sun } from 'lucide-react';
import { CharacterConfig } from '../data/characterData';
import { SunriseWindowPhotoScene } from './SunriseWindowPhotoScene';

interface LakeRoadArrivalSceneProps {
  characterConfig: CharacterConfig;
  playerName?: string;
  djTrackLabel: string;
  djHasAudio: boolean;
  djIsPlaying: boolean;
  djTrackIndex: number;
  djTotalTracks: number;
  onDjPrev: () => void;
  onDjNext: () => void;
  onDjTogglePlay: () => void;
  onDjEnsureTrack4?: () => void;
  onDjStop?: () => void;
}

/**
 * Rear-3/4 silver 2003 VW Polo 9N driving up the dirt country road
 * and parking on the LEFT beside the tall dry cornfield at night (pred zoru).
 */
function ParkedPoloSvg({
  config,
  parked,
}: {
  config: CharacterConfig;
  parked: boolean;
}) {
  return (
    <svg
      viewBox="0 0 260 190"
      className="w-[155px] sm:w-[205px] md:w-[235px] h-auto overflow-visible drop-shadow-[0_14px_24px_rgba(0,0,0,0.9)]"
      aria-label="Srebrni VW Polo KG 169 AX parkiran levo pored kukuruza"
    >
      <defs>
        <linearGradient id="pkPoloBody" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#E2E8F0" />
          <stop offset="48%" stopColor="#94A3B8" />
          <stop offset="100%" stopColor="#475569" />
        </linearGradient>
        <linearGradient id="pkBeam" x1="0.5" y1="1" x2="0.5" y2="0">
          <stop offset="0%" stopColor="#FEF9C3" stopOpacity={parked ? '0.28' : '0.68'} />
          <stop offset="60%" stopColor="#FDE68A" stopOpacity={parked ? '0.09' : '0.24'} />
          <stop offset="100%" stopColor="#FEF9C3" stopOpacity="0" />
        </linearGradient>
        <radialGradient id="pkTailGlow" cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor="#EF4444" stopOpacity={parked ? '0.65' : '0.92'} />
          <stop offset="100%" stopColor="#EF4444" stopOpacity="0" />
        </radialGradient>
      </defs>

      {/* Headlight beams projecting forward into the dark pre-dawn lane */}
      <polygon points="48,72 -26,-90 120,-105 130,66" fill="url(#pkBeam)" />
      <polygon points="130,66 112,-105 280,-85 214,72" fill="url(#pkBeam)" />

      {/* Ground shadow */}
      <ellipse cx="130" cy="158" rx="96" ry="18" fill="#000" opacity="0.78" />

      {/* Rear tires */}
      <rect x="40" y="122" width="32" height="44" rx="10" fill="#090B0E" />
      <rect x="188" y="122" width="32" height="44" rx="10" fill="#090B0E" />

      {/* Silver metallic Polo body */}
      <path
        d="M 46 82 C 50 52, 62 34, 82 28 C 110 22, 150 22, 178 28 C 198 34, 210 52, 214 82 L 222 108 C 224 126, 222 142, 208 148 L 52 148 C 38 142, 36 126, 38 108 Z"
        fill="url(#pkPoloBody)"
        stroke="#334155"
        strokeWidth="1.8"
      />
      <ellipse cx="38" cy="70" rx="11" ry="6" fill="#94A3B8" stroke="#334155" strokeWidth="1.2" />
      <ellipse cx="222" cy="70" rx="11" ry="6" fill="#94A3B8" stroke="#334155" strokeWidth="1.2" />

      {/* Rear windshield with cozy dim cabin glow */}
      <path
        d="M 64 78 C 68 54, 78 40, 94 37 C 118 34, 142 34, 166 37 C 182 40, 192 54, 196 78 Z"
        fill="#0F172A"
        stroke="#1E293B"
        strokeWidth="2.4"
      />
      <path
        d="M 68 76 C 72 56, 82 43, 96 40 C 118 37, 142 37, 164 40 C 178 43, 188 56, 192 76 Z"
        fill="#FDE68A"
        opacity={parked ? '0.16' : '0.1'}
      />
      {/* Silhouettes inside */}
      <circle cx="104" cy="59" r="9.5" fill={config.hairColor} opacity="0.88" />
      <path d="M 88 76 C 90 66, 118 66, 120 76 Z" fill={config.topColor} opacity="0.82" />
      <circle cx="156" cy="57" r="9.5" fill="#1E1816" opacity="0.9" />
      <path d="M 140 76 C 142 66, 170 66, 172 76 Z" fill="#111827" opacity="0.9" />

      {/* VW rear badge */}
      <circle cx="130" cy="96" r="8.5" fill="#0F172A" stroke="#CBD5E1" strokeWidth="1.4" />
      <text x="130" y="99" textAnchor="middle" fill="#E2E8F0" fontSize="7.4" fontWeight="900">
        VW
      </text>

      {/* Taillights */}
      <ellipse cx="55" cy="100" rx="26" ry="20" fill="url(#pkTailGlow)" />
      <ellipse cx="205" cy="100" rx="26" ry="20" fill="url(#pkTailGlow)" />
      <rect x="41" y="84" width="26" height="30" rx="7" fill="#B91C1C" stroke="#7F1D1D" strokeWidth="1.4" />
      <circle cx="54" cy="95" r="5" fill="#FCA5A5" opacity={parked ? '0.7' : '1'} />
      <rect x="193" y="84" width="26" height="30" rx="7" fill="#B91C1C" stroke="#7F1D1D" strokeWidth="1.4" />
      <circle cx="206" cy="95" r="5" fill="#FCA5A5" opacity={parked ? '0.7' : '1'} />

      {/* Black rub strip */}
      <path d="M 40 124 L 220 124 L 220 132 L 40 132 Z" fill="#18181B" opacity="0.9" />

      {/* Plate SRB · KG 169 AX */}
      <rect x="92" y="109" width="76" height="19" rx="3" fill="#E2E8F0" stroke="#0F172A" strokeWidth="1.3" />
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

/**
 * Animated pre-dawn dark illustration matching the user's Jezero country lane photo:
 * tall dry cornfield on the left, pale concrete/dirt lane straight toward the lake,
 * distant hills, bushes, red-roofed house & blue tarp shed on the right (NO red car!).
 */
function LakeRoadPreDawnSvg() {
  return (
    <svg
      viewBox="0 0 1280 720"
      className="absolute inset-0 w-full h-full object-cover select-none pointer-events-none"
      preserveAspectRatio="xMidYMid slice"
      aria-label="Put do jezera pred zoru"
    >
      <defs>
        {/* Dark moody pre-dawn sky (mostly dark mrak with faint violet-indigo horizon whisper) */}
        <linearGradient id="lrSky" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#02040B" />
          <stop offset="56%" stopColor="#070D21" />
          <stop offset="86%" stopColor="#141936" />
          <stop offset="100%" stopColor="#261F3B" />
        </linearGradient>
        <linearGradient id="lrCorn" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#4F3E28" />
          <stop offset="55%" stopColor="#3B2E1E" />
          <stop offset="100%" stopColor="#211A11" />
        </linearGradient>
        <linearGradient id="lrDirtRoad" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#46433E" />
          <stop offset="45%" stopColor="#363430" />
          <stop offset="100%" stopColor="#1E1D1B" />
        </linearGradient>
        <linearGradient id="lrGrass" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#182316" />
          <stop offset="100%" stopColor="#0D140C" />
        </linearGradient>
      </defs>

      {/* Dark pre-dawn sky */}
      <rect width="1280" height="320" fill="url(#lrSky)" />

      {/* Lingering pre-dawn stars */}
      {[
        [90, 44, 1.8], [210, 78, 1.5], [340, 38, 2.0], [490, 88, 1.4], [640, 46, 1.9],
        [790, 62, 1.6], [960, 42, 2.1], [1120, 92, 1.5], [1190, 52, 1.8],
      ].map(([cx, cy, r], i) => (
        <circle
          key={i}
          cx={cx}
          cy={cy}
          r={r}
          fill="#E2E8F0"
          className="hp-star"
          style={{ '--star-dur': `${2.6 + (i % 4) * 0.6}s`, '--star-delay': `${i * 0.3}s` } as React.CSSProperties}
        />
      ))}

      {/* Faint crescent moon */}
      <g transform="translate(260, 88)">
        <circle r="30" fill="#E2E8F0" opacity="0.1" />
        <circle r="15" fill="#F1F5F9" opacity="0.82" />
        <circle cx="6" cy="-4" r="13" fill="#050A19" />
      </g>

      {/* Rolling dark distant hills */}
      <path
        d="M0 296 Q140 256 280 270 Q430 242 560 226 Q710 218 860 252 Q1030 210 1280 184 L1280 326 L0 326 Z"
        fill="#0D1719"
      />

      {/* Glimpse of calm lake peeking over the left cornfield */}
      <rect x="200" y="274" width="440" height="24" fill="#1C3554" opacity="0.85" />
      <line x1="220" y1="283" x2="360" y2="283" stroke="#93C5FD" strokeWidth="1.5" opacity="0.3" />
      <line x1="420" y1="289" x2="540" y2="289" stroke="#93C5FD" strokeWidth="1.2" opacity="0.25" />

      {/* Ground grass fields left & right */}
      <rect y="294" width="1280" height="426" fill="url(#lrGrass)" />

      {/* RIGHT SIDE: Small red-roofed cottage & blue tarp shed behind fence */}
      <g transform="translate(915, 290)">
        {/* Cottage */}
        <polygon points="0,34 62,2 126,34" fill="#4A2118" />
        <rect x="8" y="34" width="108" height="48" fill="#2A2622" />
        <rect x="34" y="44" width="18" height="16" fill="#FDE68A" opacity="0.28" />
        {/* Blue tarp shed beside cottage (faithful to photo!) */}
        <polygon points="124,48 214,44 230,86 116,86" fill="#1D4ED8" opacity="0.7" />
        <polygon points="68,54 114,52 122,86 64,86" fill="#1E40AF" opacity="0.52" />
      </g>

      {/* Dark trees & thick bushes bordering the right side of the lane */}
      <g fill="#0F1C14">
        <circle cx="510" cy="272" r="56" />
        <circle cx="448" cy="296" r="46" />
        <circle cx="718" cy="278" r="58" />
        <circle cx="798" cy="294" r="64" />
        <circle cx="888" cy="316" r="60" />
        <circle cx="965" cy="306" r="48" />
        <circle cx="1142" cy="292" r="74" />
        <circle cx="1242" cy="284" r="68" />
      </g>

      {/* Pale concrete / dirt country road going straight down the middle toward the lake */}
      <polygon points="586,298 634,298 1030,720 262,720" fill="url(#lrDirtRoad)" />
      {/* Subtle double wheel ruts down the lane */}
      <line x1="600" y1="298" x2="498" y2="720" stroke="#57534E" strokeWidth="14" opacity="0.34" />
      <line x1="620" y1="298" x2="778" y2="720" stroke="#57534E" strokeWidth="14" opacity="0.34" />

      {/* LEFT SIDE: Tall dry golden-tan autumn cornfield swaying softly in pre-dawn breeze */}
      <g>
        <polygon points="0,290 482,290 456,422 0,554" fill="url(#lrCorn)" />
        {/* Individual tall dry cornstalk silhouettes */}
        {Array.from({ length: 48 }).map((_, i) => {
          const t = i / 47;
          const x = t * 448;
          const topY = 278 + t * 8;
          const botY = 548 - t * 130;
          return (
            <g
              key={i}
              className="cici-tendril-sway"
              style={{ animationDelay: `${(i % 7) * 280}ms` }}
            >
              <line
                x1={x}
                y1={botY}
                x2={x + (i % 2 === 0 ? 5 : -4)}
                y2={topY}
                stroke={i % 3 === 0 ? '#786042' : '#5E4A32'}
                strokeWidth={3.2 - t * 1.4}
                opacity="0.88"
              />
              {/* Dry corn leaves */}
              <path
                d={`M${x} ${topY + 34} Q${x + 12} ${topY + 26} ${x + 16} ${topY + 42}`}
                fill="none"
                stroke="#856B49"
                strokeWidth="2"
                opacity="0.65"
              />
            </g>
          );
        })}
      </g>

      {/* Wire fence posts along right side */}
      <g stroke="#3F444A" strokeWidth="2.5" opacity="0.6">
        <line x1="875" y1="365" x2="875" y2="412" />
        <line x1="955" y1="382" x2="955" y2="438" />
        <line x1="1045" y1="402" x2="1045" y2="466" />
        <line x1="875" y1="378" x2="1045" y2="416" strokeWidth="1" />
        <line x1="875" y1="395" x2="1045" y2="436" strokeWidth="1" />
      </g>

      {/* Moody dark night vignette (mrak pred zoru) */}
      <radialGradient id="lrDarkVig" cx="50%" cy="55%" r="68%">
        <stop offset="46%" stopColor="#02040B" stopOpacity="0" />
        <stop offset="100%" stopColor="#02040B" stopOpacity="0.72" />
      </radialGradient>
      <rect width="1280" height="720" fill="url(#lrDarkVig)" />
    </svg>
  );
}

export function LakeRoadArrivalScene({
  characterConfig,
  playerName,
  djTrackLabel,
  djHasAudio,
  djIsPlaying,
  djTrackIndex,
  djTotalTracks,
  onDjPrev,
  onDjNext,
  onDjTogglePlay,
  onDjEnsureTrack4,
  onDjStop,
}: LakeRoadArrivalSceneProps) {
  const heroName = playerName?.trim() || 'Tvoj lik';
  const [parked, setParked] = useState(false);
  const [showSunrise, setShowSunrise] = useState(false);

  useEffect(() => {
    const t = window.setTimeout(() => setParked(true), 2200);
    return () => window.clearTimeout(t);
  }, []);

  if (showSunrise) {
    return (
      <SunriseWindowPhotoScene
        characterConfig={characterConfig}
        playerName={playerName}
        djTrackLabel={djTrackLabel}
        djHasAudio={djHasAudio}
        djIsPlaying={djIsPlaying}
        djTrackIndex={djTrackIndex}
        djTotalTracks={djTotalTracks}
        onDjPrev={onDjPrev}
        onDjNext={onDjNext}
        onDjTogglePlay={onDjTogglePlay}
        onDjEnsureTrack4={onDjEnsureTrack4}
        onDjStop={onDjStop}
      />
    );
  }

  return (
    <div className="fixed inset-0 z-50 w-screen h-screen overflow-hidden bg-[#02040B] select-none flex items-center justify-center">
      {/* Animated pre-dawn country road to the lake */}
      <LakeRoadPreDawnSvg />

      {/* Silver 2003 VW Polo KG 169 AX pulls up and parks on the LEFT side beside the cornfield */}
      <div
        className="absolute z-20 transition-all duration-[2200ms] ease-out pointer-events-none flex flex-col items-center"
        style={{
          left: parked ? '33%' : '52%',
          bottom: parked ? '19%' : '-6%',
          transform: parked
            ? 'translateX(-50%) scale(0.92) rotate(-2deg)'
            : 'translateX(-50%) scale(1.18) rotate(0deg)',
        }}
      >
        <ParkedPoloSvg config={characterConfig} parked={parked} />
      </div>

      {/* Top minimal pill */}
      <div className="absolute top-6 inset-x-0 z-40 flex justify-center px-4 pointer-events-none">
        <div className="inline-flex items-center gap-2 px-5 py-1.5 rounded-full bg-black/68 backdrop-blur-md border border-white/15 text-xs sm:text-sm font-extrabold tracking-wide text-[#FEF08A] shadow-lg">
          <Moon className="w-3.5 h-3.5 text-[#BAE6FD]" />
          <span>{heroName} i Nebojša · Pred zoru kod jezera</span>
        </div>
      </div>

      {/* Persistent corner DJ mini-controller so she can keep changing songs anytime! */}
      <div className="fixed bottom-4 right-4 z-50 flex items-center gap-2 px-3 py-2 rounded-2xl bg-black/78 backdrop-blur-md border border-[#38BDF8]/35 shadow-[0_14px_34px_rgba(0,0,0,0.75)] text-white">
        <Music className={`w-4 h-4 shrink-0 ${djIsPlaying && djHasAudio ? 'text-[#F472B6] animate-pulse' : 'text-[#7DD3FC]'}`} />
        <div className="max-w-[130px] sm:max-w-[170px] leading-tight">
          <div className="text-[8.5px] uppercase tracking-wider font-extrabold text-[#7DD3FC]">
            AJDE DJ MEŠAJ ({djTrackIndex + 1}/{djTotalTracks})
          </div>
          <div className="text-[11px] font-bold truncate text-white/95">{djTrackLabel}</div>
        </div>
        <div className="flex items-center gap-1">
          <button
            type="button"
            onClick={onDjPrev}
            className="w-7 h-7 rounded-full bg-white/12 hover:bg-white/24 flex items-center justify-center cursor-pointer"
            aria-label="Prethodna pesma"
          >
            <ChevronLeft className="w-4 h-4" />
          </button>
          <button
            type="button"
            onClick={onDjTogglePlay}
            className="w-7 h-7 rounded-full bg-gradient-to-r from-[#2563EB] to-[#EC4899] flex items-center justify-center cursor-pointer"
            aria-label={djIsPlaying ? 'Pauza' : 'Pusti'}
          >
            {djIsPlaying ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5 ml-0.5" />}
          </button>
          <button
            type="button"
            onClick={onDjNext}
            className="w-7 h-7 rounded-full bg-white/12 hover:bg-white/24 flex items-center justify-center cursor-pointer"
            aria-label="Sledeća pesma"
          >
            <ChevronRight className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Bottom-left status + sunrise transition button */}
      <div className="fixed bottom-5 left-5 z-40 flex flex-wrap items-center gap-2.5">
        <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-black/58 border border-white/15 text-[11px] font-semibold text-white/80 pointer-events-none">
          {parked ? 'Parkirani sa leve strane, mrak pred zoru...' : 'Stižu putem ka jezeru...'}
        </div>
        {parked && (
          <button
            type="button"
            onClick={() => setShowSunrise(true)}
            className="movie-msg-in inline-flex items-center gap-2 px-5 py-2 rounded-full bg-gradient-to-r from-[#EA580C] to-[#F43F5E] border border-white/25 text-xs sm:text-sm font-extrabold text-white shadow-[0_10px_28px_rgba(234,88,12,0.5)] hover:scale-105 active:scale-95 transition-transform cursor-pointer"
          >
            <Sun className="w-4 h-4 text-[#FEF08A]" />
            <span>Sačekaj zoru →</span>
          </button>
        )}
      </div>
    </div>
  );
}
