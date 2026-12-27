import { useEffect, useState } from 'react';
import {
  ChevronLeft,
  ChevronRight,
  Gift,
  Heart,
  Music,
  Pause,
  Play,
  Sparkles,
  Sun,
} from 'lucide-react';
import { CharacterConfig } from '../data/characterData';
import { SimsAvatarSvg } from './SimsAvatarSvg';
import { NebojsaRealisticSvg } from './NebojsaRealisticSvg';
import { ReturnHomeGiftChatScene } from './ReturnHomeGiftChatScene';

type GiftSceneStage =
  | 'kitten_teaser'
  | 'kitten_reveal'
  | 'sunset_dialogue'
  | 'gift_walk'
  | 'back_inside';

type WalkPhase = 'exit_walk' | 'pick_up' | 'return_car';

interface DialogueStep {
  speaker: 'A' | 'S' | 'A_silent';
  text?: string;
  note?: string;
  aMood?: 'happy' | 'blush';
  sExpr?: 'calm' | 'smile' | 'bigSmile';
}

const DIALOGUE_STEPS: DialogueStep[] = [
  { speaker: 'A', text: 'Zašto si debil?', aMood: 'happy', sExpr: 'calm' },
  { speaker: 'S', text: 'Ne znam.. ali znam da mi značiš...', aMood: 'blush', sExpr: 'smile' },
  { speaker: 'A', text: 'A što smo došli baš ovde?', aMood: 'happy', sExpr: 'smile' },
  {
    speaker: 'S',
    text: 'Zar ne veruješ da se lepe stvari mogu opet desiti?',
    aMood: 'blush',
    sExpr: 'smile',
  },
  {
    speaker: 'A',
    text: 'Ja sam prva koja uvek kaže nema šanse, ali sa tobom..',
    aMood: 'blush',
    sExpr: 'smile',
  },
  { speaker: 'A', text: 'Od sudbine možda i pobegnem, ali..', aMood: 'blush', sExpr: 'calm' },
  { speaker: 'S', text: 'Šta ali?', aMood: 'blush', sExpr: 'calm' },
  { speaker: 'A', text: 'Od tebe ne mogu...', aMood: 'blush', sExpr: 'bigSmile' },
  { speaker: 'S', text: 'Značiš mi, Jeco...', aMood: 'blush', sExpr: 'bigSmile' },
  {
    speaker: 'A_silent',
    note: 'Ne odgovara... ali joj je mnogo drago da čuje.',
    aMood: 'blush',
    sExpr: 'bigSmile',
  },
  {
    speaker: 'S',
    text: "A je l' znaš što smo došli baš ovde?",
    aMood: 'happy',
    sExpr: 'smile',
  },
  { speaker: 'A', text: 'Nemam blage veze', aMood: 'happy', sExpr: 'bigSmile' },
  {
    speaker: 'S',
    text: 'Pa izađi iz auta i vidi šta se krije tamo ispred nas',
    aMood: 'happy',
    sExpr: 'bigSmile',
  },
  { speaker: 'A', text: 'Gde bre?', aMood: 'happy', sExpr: 'bigSmile' },
  {
    speaker: 'S',
    text: 'Tamo ispred, samo idi i videćeš',
    aMood: 'happy',
    sExpr: 'bigSmile',
  },
];

export interface SunriseGiftBoxSceneProps {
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
  onDjStop?: () => void;
}

/**
 * Ornate decorative gift box with burgundy-crimson wrap, gold satin ribbon & sparkling bow.
 */
function DecorativeGiftBoxSvg({ className = 'w-20 h-20' }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 120 120"
      className={`${className} overflow-visible drop-shadow-[0_12px_26px_rgba(251,191,36,0.5)]`}
      aria-label="Ukrasna poklon kutija"
    >
      <defs>
        <linearGradient id="giftBoxBody" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#BE123C" />
          <stop offset="55%" stopColor="#881337" />
          <stop offset="100%" stopColor="#4C0519" />
        </linearGradient>
        <linearGradient id="giftBoxLid" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#E11D48" />
          <stop offset="100%" stopColor="#9F1239" />
        </linearGradient>
        <linearGradient id="giftRibbonGold" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#FEF08A" />
          <stop offset="50%" stopColor="#F59E0B" />
          <stop offset="100%" stopColor="#B45309" />
        </linearGradient>
      </defs>

      {/* Soft radiant aura behind box */}
      <circle cx="60" cy="64" r="52" fill="#FDE047" opacity="0.18" />

      {/* Ground shadow */}
      <ellipse cx="60" cy="108" rx="40" ry="8" fill="#000" opacity="0.45" />

      {/* Box base */}
      <rect x="20" y="50" width="80" height="54" rx="7" fill="url(#giftBoxBody)" stroke="#FDE68A" strokeWidth="1.5" />
      {/* Subtle golden ornament dots pattern */}
      <circle cx="34" cy="68" r="2.2" fill="#FDE047" opacity="0.55" />
      <circle cx="86" cy="68" r="2.2" fill="#FDE047" opacity="0.55" />
      <circle cx="34" cy="88" r="2.2" fill="#FDE047" opacity="0.55" />
      <circle cx="86" cy="88" r="2.2" fill="#FDE047" opacity="0.55" />

      {/* Vertical gold ribbon on body */}
      <rect x="52" y="50" width="16" height="54" fill="url(#giftRibbonGold)" />
      {/* Horizontal gold ribbon accent */}
      <rect x="20" y="72" width="80" height="10" fill="url(#giftRibbonGold)" opacity="0.92" />

      {/* Lid */}
      <rect x="14" y="36" width="92" height="19" rx="5" fill="url(#giftBoxLid)" stroke="#FDE68A" strokeWidth="1.6" />
      <rect x="52" y="36" width="16" height="19" fill="url(#giftRibbonGold)" />

      {/* Ornate bow loops on top */}
      <path
        d="M 60 36 C 44 10, 22 18, 36 34 C 42 40, 54 38, 60 36 Z"
        fill="url(#giftRibbonGold)"
        stroke="#92400E"
        strokeWidth="1.2"
      />
      <path
        d="M 60 36 C 76 10, 98 18, 84 34 C 78 40, 66 38, 60 36 Z"
        fill="url(#giftRibbonGold)"
        stroke="#92400E"
        strokeWidth="1.2"
      />
      <circle cx="60" cy="34" r="7.5" fill="#FEF08A" stroke="#B45309" strokeWidth="1.5" />
    </svg>
  );
}

/**
 * Exterior sunrise/sunset country road scene where Polo sits left with headlights glowing
 * toward the ornate decorative gift box resting on the dirt lane ahead.
 */
function LakeGiftExteriorSvg() {
  return (
    <svg
      viewBox="0 0 1280 720"
      className="absolute inset-0 w-full h-full object-cover select-none pointer-events-none"
      preserveAspectRatio="xMidYMid slice"
      aria-label="Put pored jezera u crveno-narandžasti zalazak sunca"
    >
      <defs>
        <linearGradient id="gbSky" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#140A2B" />
          <stop offset="30%" stopColor="#581C47" />
          <stop offset="58%" stopColor="#BE123C" />
          <stop offset="80%" stopColor="#EA580C" />
          <stop offset="94%" stopColor="#FB923C" />
          <stop offset="100%" stopColor="#FDE047" />
        </linearGradient>
        <radialGradient id="gbSun" cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor="#FEF9C3" stopOpacity="1" />
          <stop offset="32%" stopColor="#FDE047" stopOpacity="0.88" />
          <stop offset="68%" stopColor="#FB923C" stopOpacity="0.45" />
          <stop offset="100%" stopColor="#DC2626" stopOpacity="0" />
        </radialGradient>
        <linearGradient id="gbRoad" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#7C5440" />
          <stop offset="55%" stopColor="#4E352E" />
          <stop offset="100%" stopColor="#261A18" />
        </linearGradient>
        <linearGradient id="gbBeam" x1="0" y1="0.5" x2="1" y2="0.5">
          <stop offset="0%" stopColor="#FEF9C3" stopOpacity="0.56" />
          <stop offset="60%" stopColor="#FDE68A" stopOpacity="0.2" />
          <stop offset="100%" stopColor="#FEF9C3" stopOpacity="0" />
        </linearGradient>
      </defs>

      <rect width="1280" height="390" fill="url(#gbSky)" />
      <circle cx="720" cy="316" r="220" fill="url(#gbSun)" className="sunrise-pulse-glow" />
      <circle cx="720" cy="322" r="56" fill="#FEF08A" opacity="0.96" />

      {/* Clouds */}
      <g opacity="0.52">
        <ellipse cx="320" cy="140" rx="190" ry="24" fill="#F97316" />
        <ellipse cx="990" cy="126" rx="220" ry="26" fill="#E11D48" />
        <ellipse cx="640" cy="96" rx="160" ry="16" fill="#FDBA74" />
      </g>

      {/* Distant hills & glowing lake */}
      <path
        d="M0 342 Q180 296 360 318 Q540 282 720 302 Q900 278 1080 304 Q1190 278 1280 292 L1280 392 L0 392 Z"
        fill="#2A1120"
      />
      <rect x="0" y="346" width="1280" height="60" fill="#9A3412" opacity="0.72" />
      <line x1="620" y1="360" x2="820" y2="360" stroke="#FEF08A" strokeWidth="4" opacity="0.7" strokeLinecap="round" />
      <line x1="650" y1="374" x2="790" y2="374" stroke="#FDBA74" strokeWidth="3" opacity="0.65" strokeLinecap="round" />

      {/* Ground & country road */}
      <rect y="398" width="1280" height="322" fill="#2A1614" />
      <polygon points="0,446 1280,432 1280,720 0,720" fill="url(#gbRoad)" />
      {/* Headlight beam from parked silver Polo on the left illuminating the gift box ahead */}
      <polygon points="445,512 1030,458 1060,645 435,585" fill="url(#gbBeam)" />

      {/* Tall cornstalks on far left horizon */}
      <g opacity="0.82">
        {Array.from({ length: 18 }).map((_, i) => {
          const x = i * 24;
          const h = 95 + (i % 4) * 16;
          return (
            <line
              key={i}
              x1={x}
              y1={426}
              x2={x + (i % 2 === 0 ? 7 : -6)}
              y2={426 - h}
              stroke="#431407"
              strokeWidth="4.5"
              className="cici-tendril-sway"
              style={{ animationDelay: `${(i % 5) * 260}ms` }}
            />
          );
        })}
      </g>
    </svg>
  );
}

/**
 * Compact side-profile silver 2003 VW Polo parked on the left side facing right toward the gift box.
 */
function SidePoloParkedRightSvg() {
  return (
    <svg
      viewBox="0 0 430 190"
      className="w-[240px] sm:w-[340px] md:w-[400px] h-auto overflow-visible drop-shadow-[0_18px_30px_rgba(0,0,0,0.88)]"
      aria-label="Parkirani srebrni VW Polo KG 169 AX"
    >
      <defs>
        <linearGradient id="spBody" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#FED7AA" />
          <stop offset="28%" stopColor="#CBD5E1" />
          <stop offset="68%" stopColor="#94A3B8" />
          <stop offset="100%" stopColor="#475569" />
        </linearGradient>
      </defs>
      <ellipse cx="215" cy="166" rx="188" ry="15" fill="#000" opacity="0.72" />
      <path
        d="M 28 134 C 24 98, 34 80, 56 72 L 90 60 C 122 24, 168 20, 232 22 L 298 68 C 344 74, 384 88, 396 112 L 392 142 L 36 142 Z"
        fill="url(#spBody)"
        stroke="#334155"
        strokeWidth="2.4"
      />
      {/* Windows */}
      <path d="M 98 66 L 144 30 L 204 30 L 204 66 Z" fill="#1E293B" stroke="#0F172A" strokeWidth="2" />
      <path d="M 218 30 L 278 32 L 306 66 L 218 66 Z" fill="#0F172A" stroke="#1E293B" strokeWidth="2" />
      {/* Headlight glow */}
      <path d="M 366 94 L 394 98 L 390 116 L 362 114 Z" fill="#FEF08A" />
      <path d="M 28 90 L 44 92 L 42 116 L 28 114 Z" fill="#DC2626" />
      <rect x="92" y="118" width="248" height="6" rx="3" fill="#18181B" />
      {/* Plate */}
      <rect x="330" y="122" width="54" height="13" rx="2" fill="#F8FAFC" stroke="#0F172A" strokeWidth="1" />
      <text x="357" y="131.5" textAnchor="middle" fill="#0F172A" fontSize="6.6" fontWeight="900" fontFamily="monospace">
        KG 169 AX
      </text>
      {/* Wheels */}
      {[104, 326].map((cx) => (
        <g key={cx}>
          <circle cx={cx} cy="142" r="28" fill="#090B0E" />
          <circle cx={cx} cy="142" r="17" fill="#CBD5E1" stroke="#475569" strokeWidth="1.6" />
          <circle cx={cx} cy="142" r="6" fill="#334155" />
        </g>
      ))}
    </svg>
  );
}

/**
 * Persistent bottom-right DJ mini-controller.
 */
function DjCornerPlayer({
  djTrackLabel,
  djHasAudio,
  djIsPlaying,
  djTrackIndex,
  djTotalTracks,
  onDjPrev,
  onDjNext,
  onDjTogglePlay,
}: Pick<
  SunriseGiftBoxSceneProps,
  | 'djTrackLabel'
  | 'djHasAudio'
  | 'djIsPlaying'
  | 'djTrackIndex'
  | 'djTotalTracks'
  | 'onDjPrev'
  | 'onDjNext'
  | 'onDjTogglePlay'
>) {
  return (
    <div className="fixed bottom-4 right-4 z-[60] flex items-center gap-2 px-3 py-2 rounded-2xl bg-black/78 backdrop-blur-md border border-[#FB923C]/45 shadow-[0_14px_34px_rgba(0,0,0,0.75)] text-white">
      <Music
        className={`w-4 h-4 shrink-0 ${
          djIsPlaying && djHasAudio ? 'text-[#FDBA74] animate-pulse' : 'text-[#FB923C]'
        }`}
      />
      <div className="max-w-[125px] sm:max-w-[165px] leading-tight">
        <div className="text-[8.5px] uppercase tracking-wider font-extrabold text-[#FDBA74]">
          AJDE DJ MEŠAJ ({djTrackIndex + 1}/{djTotalTracks})
        </div>
        <div className="text-[11px] font-bold truncate text-white/95">{djTrackLabel}</div>
      </div>
      <div className="flex items-center gap-1">
        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            onDjPrev();
          }}
          className="w-7 h-7 rounded-full bg-white/12 hover:bg-white/24 flex items-center justify-center cursor-pointer"
          aria-label="Prethodna pesma"
        >
          <ChevronLeft className="w-4 h-4" />
        </button>
        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            onDjTogglePlay();
          }}
          className="w-7 h-7 rounded-full bg-gradient-to-r from-[#EA580C] to-[#EC4899] flex items-center justify-center cursor-pointer"
          aria-label={djIsPlaying ? 'Pauza' : 'Pusti'}
        >
          {djIsPlaying ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5 ml-0.5" />}
        </button>
        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            onDjNext();
          }}
          className="w-7 h-7 rounded-full bg-white/12 hover:bg-white/24 flex items-center justify-center cursor-pointer"
          aria-label="Sledeća pesma"
        >
          <ChevronRight className="w-4 h-4" />
        </button>
      </div>
    </div>
  );
}

export function SunriseGiftBoxScene({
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
  onDjStop,
}: SunriseGiftBoxSceneProps) {
  const heroName = playerName?.trim() || 'Tvoj lik';
  const outfitNoCat: CharacterConfig = { ...characterConfig, catEnabled: false };

  const [stage, setStage] = useState<GiftSceneStage>('kitten_teaser');
  const [teaserBeat, setTeaserBeat] = useState(1);
  const [stepIdx, setStepIdx] = useState(0);
  const [walkPhase, setWalkPhase] = useState<WalkPhase>('exit_walk');
  const [showReturnScene, setShowReturnScene] = useState(false);

  const djProps = {
    djTrackLabel,
    djHasAudio,
    djIsPlaying,
    djTrackIndex,
    djTotalTracks,
    onDjPrev,
    onDjNext,
    onDjTogglePlay,
  };

  useEffect(() => {
    if (stage !== 'kitten_teaser') return;
    const t = window.setTimeout(() => setTeaserBeat(2), 1800);
    return () => window.clearTimeout(t);
  }, [stage]);

  // Choreograph A exiting the car, walking forward to find the ornate box, picking it up, and bringing it back inside!
  useEffect(() => {
    if (stage !== 'gift_walk') return;
    setWalkPhase('exit_walk');
    const tPick = window.setTimeout(() => setWalkPhase('pick_up'), 2600);
    const tReturn = window.setTimeout(() => setWalkPhase('return_car'), 5100);
    const tInside = window.setTimeout(() => setStage('back_inside'), 7800);
    return () => {
      window.clearTimeout(tPick);
      window.clearTimeout(tReturn);
      window.clearTimeout(tInside);
    };
  }, [stage]);

  if (showReturnScene) {
    return (
      <ReturnHomeGiftChatScene
        characterConfig={characterConfig}
        playerName={playerName}
        {...djProps}
        onDjStop={onDjStop}
      />
    );
  }

  /* ================= STAGE 1: KITTEN TEASER ================= */
  if (stage === 'kitten_teaser') {
    return (
      <div className="fixed inset-0 z-50 w-screen h-screen overflow-hidden bg-gradient-to-br from-[#0A0512] via-[#26111F] to-[#1A0D06] text-white flex flex-col items-center justify-center p-6 sm:p-10 text-center select-none">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_50%_46%,rgba(251,146,60,0.24)_0%,rgba(244,114,182,0.14)_42%,transparent_74%)]"
        />

        <div className="relative z-20 max-w-3xl space-y-6">
          <p className="movie-msg-in font-display text-3xl sm:text-5xl md:text-6xl font-extrabold leading-tight tracking-tight text-white/95 drop-shadow-[0_6px_26px_rgba(0,0,0,0.85)]">
            A ako se baš baš ne sećaš, sa nama na kratko je bio i jedan šmeker mali...
          </p>

          {teaserBeat >= 2 && (
            <p className="movie-msg-in font-display text-4xl sm:text-6xl font-black text-[#FDE047] drop-shadow-[0_6px_30px_rgba(250,204,21,0.5)]">
              Želiš da ga vidiš?
            </p>
          )}
        </div>

        <div className="relative z-20 mt-10">
          <button
            type="button"
            onClick={() => setStage('kitten_reveal')}
            className="inline-flex items-center gap-2.5 px-7 py-3 rounded-full bg-gradient-to-r from-[#EA580C] via-[#F43F5E] to-[#EC4899] border border-white/25 text-sm sm:text-base font-black text-white shadow-[0_14px_34px_rgba(234,88,12,0.48)] hover:scale-105 active:scale-95 transition-transform cursor-pointer"
          >
            <Sparkles className="w-4 h-4 text-[#FEF08A]" />
            <span>Želim da ga vidim →</span>
          </button>
        </div>

        <DjCornerPlayer {...djProps} />
      </div>
    );
  }

  /* ================= STAGE 2: KITTEN PHOTO REVEAL ================= */
  if (stage === 'kitten_reveal') {
    return (
      <div className="fixed inset-0 z-50 w-screen h-screen overflow-hidden bg-[#07050A] text-white flex flex-col items-center justify-center p-4 sm:p-8 select-none">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_50%_46%,rgba(251,191,36,0.2)_0%,rgba(234,88,12,0.12)_42%,rgba(4,3,8,0.96)_78%)]"
        />

        <div className="relative z-20 mb-4 inline-flex items-center gap-2 px-5 py-1.5 rounded-full bg-black/68 border border-[#FDBA74]/45 text-xs sm:text-sm font-extrabold tracking-wide text-[#FEF08A] shadow-lg">
          <Sparkles className="w-4 h-4 text-[#FDBA74]" />
          <span>Mali šmeker 🐱</span>
        </div>

        <div className="relative z-20 max-w-full rounded-3xl p-2 sm:p-3 bg-gradient-to-br from-[#FDE047]/45 via-[#FB923C]/30 to-[#0F172A]/90 border border-white/20 shadow-[0_24px_80px_rgba(0,0,0,0.92)] movie-msg-in">
          <div className="overflow-hidden rounded-2xl bg-black flex items-center justify-center">
            <img
              src="/assets/aistudio/IMG_3958_0ff70e69.jpg"
              alt="Mali šmeker mače"
              className="max-h-[64vh] sm:max-h-[68vh] w-auto max-w-[88vw] object-contain rounded-2xl"
            />
          </div>
        </div>

        <button
          type="button"
          onClick={() => {
            setStepIdx(0);
            setStage('sunset_dialogue');
          }}
          className="relative z-20 mt-6 inline-flex items-center gap-2 px-7 py-2.5 rounded-full bg-gradient-to-r from-[#EA580C] to-[#F43F5E] border border-white/25 text-sm sm:text-base font-extrabold text-white shadow-[0_12px_30px_rgba(234,88,12,0.48)] hover:scale-105 active:scale-95 transition-transform cursor-pointer"
        >
          <span>Nastavi →</span>
        </button>

        <DjCornerPlayer {...djProps} />
      </div>
    );
  }

  /* ================= STAGE 4: WALKING OUTSIDE TO FIND DECORATIVE GIFT BOX ================= */
  if (stage === 'gift_walk') {
    const walkerLeft =
      walkPhase === 'exit_walk'
        ? '66%'
        : walkPhase === 'pick_up'
          ? '72%'
          : '36%';
    const holdingBox = walkPhase === 'pick_up' || walkPhase === 'return_car';
    const facingLeft = walkPhase === 'return_car';

    return (
      <div className="fixed inset-0 z-50 w-screen h-screen overflow-hidden bg-[#140812] select-none flex items-center justify-center">
        <LakeGiftExteriorSvg />

        <div className="relative z-20 w-full h-full max-w-[1320px]">
          {/* Parked silver VW Polo KG 169 AX on the left */}
          <div className="absolute left-[4%] sm:left-[8%] bottom-[13%] sm:bottom-[14%] z-20 pointer-events-none">
            <SidePoloParkedRightSvg />
          </div>

          {/* Ornate gift box resting on the road ahead (disappears from ground once she picks it up) */}
          {!holdingBox && (
            <div className="absolute left-[75%] sm:left-[76%] bottom-[14%] sm:bottom-[15%] z-20 -translate-x-1/2 flex flex-col items-center pointer-events-none">
              <div className="flex gap-2 mb-1 animate-bounce">
                <Sparkles className="w-5 h-5 text-[#FEF08A]" />
                <Sparkles className="w-4 h-4 text-[#FDA4AF]" />
              </div>
              <DecorativeGiftBoxSvg className="w-16 h-16 sm:w-22 sm:h-22" />
            </div>
          )}

          {/* Chosen character exiting the car, walking to find the box, picking it up & walking back inside */}
          <div
            className="absolute bottom-[13%] sm:bottom-[14%] z-30 flex flex-col items-center transition-all duration-[2300ms] ease-in-out pointer-events-none"
            style={{
              left: walkerLeft,
              transform: 'translateX(-50%)',
            }}
          >
            {/* Status bubble above her head */}
            <div
              key={walkPhase}
              className="movie-msg-in mb-2 px-4 py-1.5 rounded-2xl bg-[#FFF7ED] border-2 border-[#FB923C] text-[#2C140A] text-xs sm:text-sm font-extrabold shadow-lg whitespace-nowrap"
            >
              {walkPhase === 'exit_walk'
                ? 'Čekaj... šta je ovo ispred?'
                : walkPhase === 'pick_up'
                  ? 'Jaooo, vidi ovu kutiju!'
                  : 'Vraćam se u kola sa njom!'}
            </div>

            <div
              className={`relative flex items-center justify-center ${
                walkPhase === 'pick_up' ? 'scale-105' : 'movie-walk-bob'
              }`}
              style={{
                transform: facingLeft ? 'scaleX(-1)' : 'scaleX(1)',
              }}
            >
              <SimsAvatarSvg
                config={outfitNoCat}
                mood="happy"
                hidePlumbob
                className="h-[190px] sm:h-[245px] md:h-[280px] w-auto drop-shadow-[0_14px_24px_rgba(0,0,0,0.65)]"
              />
              {/* Holding the ornate decorative box in front of her once picked up! */}
              {holdingBox && (
                <div
                  className="absolute right-[-18px] sm:right-[-24px] top-[44%] z-40 movie-msg-in"
                  style={{ transform: facingLeft ? 'scaleX(-1)' : 'scaleX(1)' }}
                >
                  <DecorativeGiftBoxSvg className="w-12 h-12 sm:w-16 sm:h-16" />
                </div>
              )}
            </div>
          </div>
        </div>

        <div className="absolute top-6 inset-x-0 z-40 flex justify-center px-4 pointer-events-none">
          <div className="inline-flex items-center gap-2 px-5 py-1.5 rounded-full bg-black/62 backdrop-blur-md border border-[#FDE047]/40 text-xs sm:text-sm font-extrabold tracking-wide text-[#FEF08A] shadow-lg">
            <Gift className="w-4 h-4 text-[#FDA4AF]" />
            <span>
              {walkPhase === 'exit_walk'
                ? `${heroName} izlazi ispred kola...`
                : walkPhase === 'pick_up'
                  ? `${heroName} nalazi ukrasnu kutiju!`
                  : `${heroName} se vraća u auto...`}
            </span>
          </div>
        </div>

        <DjCornerPlayer {...djProps} />
      </div>
    );
  }

  /* ================= STAGE 3 & STAGE 5: WARM SUNSET/SUNRISE CABIN VIEW ================= */
  const isBackInside = stage === 'back_inside';
  const currentStep = DIALOGUE_STEPS[stepIdx];
  const isLastDialogue = stepIdx >= DIALOGUE_STEPS.length - 1;
  const isBlushHappy =
    isBackInside || currentStep.speaker === 'A_silent' || currentStep.aMood === 'blush';

  function handleNextStep() {
    if (isBackInside) return;
    if (!isLastDialogue) {
      setStepIdx((i) => i + 1);
    } else {
      setStage('gift_walk');
    }
  }

  function handlePrevStep() {
    if (stepIdx > 0) setStepIdx((i) => i - 1);
  }

  return (
    <div
      onClick={() => {
        if (!isBackInside) handleNextStep();
      }}
      className={`fixed inset-0 z-50 w-screen h-screen overflow-hidden bg-[#120714] select-none flex items-center justify-center ${
        isBackInside ? '' : 'cursor-pointer'
      }`}
    >
      {/* Blazing red-orange-amber sunset/sunrise sky washing across the parked Polo cabin */}
      <div className="absolute inset-0 bg-gradient-to-b from-[#1E1032] via-[#9A1D24] to-[#FB923C]" />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute left-1/2 -translate-x-1/2 bottom-[24%] w-[560px] h-[560px] rounded-full bg-[radial-gradient(circle,rgba(254,240,138,0.92)_0%,rgba(251,146,60,0.6)_34%,rgba(220,38,38,0.28)_64%,transparent_80%)] sunrise-pulse-glow"
      />

      <div className="relative w-full h-full max-w-[1440px] overflow-hidden">
        {/* Headliner */}
        <div className="absolute inset-x-0 top-0 h-[14%] bg-gradient-to-b from-[#070A12] via-[#17121E] to-[#24161D]" />

        {/* Rear windshield sunset horizon */}
        <div className="absolute left-[14%] right-[14%] top-[16%] h-[36%] rounded-t-3xl border-t-4 border-[#1B2230] shadow-inner overflow-hidden bg-gradient-to-b from-[#3B1330] via-[#C2410C] to-[#FDE047]">
          <svg
            viewBox="0 0 800 180"
            className="absolute inset-x-0 bottom-0 w-full h-[55%]"
            preserveAspectRatio="none"
          >
            <path
              d="M0 110 Q160 66 320 96 Q480 62 640 88 Q740 72 800 84 L800 180 L0 180 Z"
              fill="#220E18"
            />
          </svg>
        </div>

        {/* Rear-view mirror */}
        <div className="absolute left-1/2 -translate-x-1/2 top-[10%] z-30 flex flex-col items-center pointer-events-none">
          <div className="w-2 h-8 bg-[#0E1117]" />
          <div className="w-36 sm:w-44 h-10 sm:h-11 rounded-[14px] bg-gradient-to-b from-[#2A1B20] to-[#0B0F17] border-2 border-[#7C2D12]/60 shadow-[0_12px_26px_rgba(0,0,0,0.8)] flex items-center justify-center">
            <div className="w-[88%] h-[68%] rounded-[9px] bg-gradient-to-b from-[#451A25] via-[#C2410C] to-[#FDBA74]/85" />
          </div>
        </div>

        {/* Soft romantic blush glow behind her when she's touched by "Značiš mi, Jeco..." */}
        {!isBackInside && currentStep.speaker === 'A_silent' && (
          <div
            aria-hidden="true"
            className="pointer-events-none absolute left-[12%] top-[24%] w-72 h-72 rounded-full bg-[radial-gradient(circle,rgba(244,114,182,0.42)_0%,transparent_72%)] animate-pulse z-10"
          />
        )}

        {/* LEFT SEAT (PASSENGER): A */}
        <div className="absolute bottom-[13%] sm:bottom-[12%] left-[4%] sm:left-[12%] md:left-[16%] z-20 flex flex-col items-center">
          {/* Speech bubble for A (or silent touched blush hearts!) */}
          {!isBackInside && currentStep.speaker === 'A' && currentStep.text && (
            <div
              key={`a-${stepIdx}`}
              className="movie-msg-in absolute -top-28 sm:-top-32 left-1/2 -translate-x-1/2 w-[250px] sm:w-[320px] z-40 pointer-events-none"
            >
              <div className="relative rounded-2xl bg-gradient-to-br from-[#FFF7ED] to-[#FFEDD5] border-2 border-[#FB923C] px-4 py-2.5 text-[#2C140A] shadow-[0_14px_34px_rgba(0,0,0,0.55)] text-center">
                <div className="text-[13px] sm:text-[15.5px] font-extrabold leading-snug">
                  {currentStep.text}
                </div>
                <span className="absolute -bottom-2.5 left-1/2 -translate-x-1/2 w-4 h-4 bg-[#FFEDD5] border-r-2 border-b-2 border-[#FB923C] rotate-45" />
              </div>
            </div>
          )}

          {!isBackInside && currentStep.speaker === 'A_silent' && (
            <div className="movie-msg-in absolute -top-28 sm:-top-32 left-1/2 -translate-x-1/2 flex flex-col items-center z-40 pointer-events-none">
              <div className="flex items-center gap-2 text-2xl sm:text-3xl animate-bounce drop-shadow-[0_4px_14px_rgba(244,114,182,0.85)]">
                <span>🥹</span>
                <span>❤️</span>
                <span>😊</span>
              </div>
              <div className="mt-1 px-4 py-1.5 rounded-full bg-[#FCE7F3]/95 border-2 border-[#F472B6] text-[#831843] text-[12px] sm:text-[13px] font-extrabold shadow-lg whitespace-nowrap">
                {currentStep.note}
              </div>
            </div>
          )}

          {isBackInside && (
            <div className="movie-msg-in absolute -top-24 sm:-top-28 left-1/2 -translate-x-1/2 w-[250px] sm:w-[300px] z-40 pointer-events-none">
              <div className="relative rounded-2xl bg-gradient-to-br from-[#FFF1F2] to-[#FFE4E6] border-2 border-[#FB7185] px-4 py-2.5 text-[#2C140A] shadow-[0_14px_34px_rgba(0,0,0,0.55)] text-center">
                <div className="text-[13px] sm:text-[15px] font-extrabold leading-snug">
                  Našla sam ovu kutiju... šta je unutra?
                </div>
                <span className="absolute -bottom-2.5 left-1/2 -translate-x-1/2 w-4 h-4 bg-[#FFE4E6] border-r-2 border-b-2 border-[#FB7185] rotate-45" />
              </div>
            </div>
          )}

          <div className="relative flex flex-col items-center">
            <div
              aria-hidden="true"
              className="absolute -top-4 w-36 sm:w-44 h-32 sm:h-36 rounded-[28px] bg-gradient-to-b from-[#2A1D22] to-[#11121A] border border-[#FB923C]/20 shadow-2xl"
            />
            <div
              aria-hidden="true"
              className="absolute bottom-0 -z-10 w-60 sm:w-76 h-56 sm:h-64 rounded-t-[44px] bg-gradient-to-b from-[#24161D] to-[#0C0F16] border-t border-white/8"
            />
            <div
              className={`relative h-[285px] sm:h-[340px] md:h-[385px] w-[260px] sm:w-[310px] md:w-[345px] overflow-hidden flex items-start justify-center transition-transform duration-500 ${
                currentStep.speaker === 'A_silent' ? 'scale-[1.03]' : ''
              }`}
            >
              <SimsAvatarSvg
                config={outfitNoCat}
                mood="happy"
                hidePlumbob
                className={`h-[510px] sm:h-[605px] md:h-[685px] w-auto shrink-0 -mt-[42px] sm:-mt-[50px] md:-mt-[56px] sepia-[0.14] saturate-[1.18] drop-shadow-[0_14px_26px_rgba(67,20,7,0.65)] ${
                  isBlushHappy ? 'brightness-[1.12]' : 'brightness-[1.06]'
                }`}
              />
              {/* Soft rosy cheek blush overlay when she's genuinely touched */}
              {isBlushHappy && (
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute top-[22%] left-1/2 -translate-x-1/2 w-28 h-12 rounded-full bg-[radial-gradient(circle,rgba(244,114,182,0.45)_0%,transparent_72%)] blur-sm"
                />
              )}
            </div>

            {/* Ornate decorative gift box resting on her lap once she comes back inside! */}
            {isBackInside && (
              <div className="absolute -bottom-5 sm:-bottom-6 z-40 movie-msg-in pointer-events-none">
                <DecorativeGiftBoxSvg className="w-28 h-28 sm:w-36 sm:h-36" />
              </div>
            )}
          </div>
        </div>

        {/* RIGHT SEAT (DRIVER): Nebojša (S) */}
        <div className="absolute bottom-[13%] sm:bottom-[12%] right-[4%] sm:right-[12%] md:right-[16%] z-20 flex flex-col items-center">
          {!isBackInside && currentStep.speaker === 'S' && currentStep.text && (
            <div
              key={`s-${stepIdx}`}
              className="movie-msg-in absolute -top-28 sm:-top-32 left-1/2 -translate-x-1/2 w-[250px] sm:w-[325px] z-40 pointer-events-none"
            >
              <div className="relative rounded-2xl bg-gradient-to-br from-[#FFF1F2] to-[#FFE4E6] border-2 border-[#FB7185] px-4 py-2.5 text-[#2C140A] shadow-[0_14px_34px_rgba(0,0,0,0.55)] text-center">
                <div className="text-[13px] sm:text-[15.5px] font-extrabold leading-snug">
                  {currentStep.text}
                </div>
                <span className="absolute -bottom-2.5 left-1/2 -translate-x-1/2 w-4 h-4 bg-[#FFE4E6] border-r-2 border-b-2 border-[#FB7185] rotate-45" />
              </div>
            </div>
          )}

          <div className="relative flex flex-col items-center">
            <div
              aria-hidden="true"
              className="absolute -top-4 w-36 sm:w-44 h-32 sm:h-36 rounded-[28px] bg-gradient-to-b from-[#2A1D22] to-[#11121A] border border-[#FB923C]/20 shadow-2xl"
            />
            <div
              aria-hidden="true"
              className="absolute bottom-0 -z-10 w-60 sm:w-76 h-56 sm:h-64 rounded-t-[44px] bg-gradient-to-b from-[#24161D] to-[#0C0F16] border-t border-white/8"
            />

            <NebojsaRealisticSvg
              expression={isBackInside ? 'bigSmile' : currentStep.sExpr ?? 'smile'}
              blushing={
                isBackInside ||
                currentStep.speaker === 'A_silent' ||
                stepIdx === 1 ||
                stepIdx === 8
              }
              className="h-[285px] sm:h-[340px] md:h-[385px] w-auto brightness-[1.06] sepia-[0.14] saturate-[1.15] drop-shadow-[0_14px_26px_rgba(67,20,7,0.72)]"
            />

            {/* Parked VW steering wheel */}
            <div className="absolute -bottom-8 sm:-bottom-10 left-1/2 -translate-x-1/2 z-30 pointer-events-none">
              <div className="relative w-44 sm:w-52 h-28 sm:h-32">
                <svg viewBox="0 0 220 140" className="w-full h-full drop-shadow-[0_-6px_18px_rgba(0,0,0,0.85)]">
                  <ellipse cx="110" cy="92" rx="92" ry="68" fill="none" stroke="#181316" strokeWidth="17" />
                  <path d="M22 92 L82 96" stroke="#22191E" strokeWidth="15" strokeLinecap="round" />
                  <path d="M198 92 L138 96" stroke="#22191E" strokeWidth="15" strokeLinecap="round" />
                  <rect x="76" y="76" width="68" height="44" rx="18" fill="#181D27" stroke="#7C2D12" strokeWidth="1.5" />
                  <circle cx="110" cy="98" r="10.5" fill="#0F172A" stroke="#FDBA74" strokeWidth="1.8" />
                  <text x="110" y="101.5" textAnchor="middle" fill="#FED7AA" fontSize="9" fontWeight="900">
                    VW
                  </text>
                </svg>
              </div>
            </div>
          </div>
        </div>

        {/* Warm crimson-orange sunset wash */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 z-30 bg-[radial-gradient(ellipse_at_50%_42%,rgba(251,146,60,0.32)_0%,rgba(234,88,12,0.2)_42%,rgba(153,27,27,0.12)_72%,transparent_96%)] mix-blend-screen"
        />

        {/* Dashboard */}
        <div className="absolute inset-x-0 bottom-0 h-[15%] sm:h-[14%] z-30 bg-gradient-to-b from-[#2A1614] via-[#140E14] to-[#06050A] border-t-2 border-[#FB923C]/35 shadow-[0_-14px_40px_rgba(0,0,0,0.85)]">
          <div className="absolute left-[14%] -top-2 w-[36%] h-1.5 rounded-full bg-[#0A0D13] rotate-[-3deg]" />
          <div className="absolute right-[14%] -top-2 w-[34%] h-1.5 rounded-full bg-[#0A0D13] rotate-[3deg]" />
        </div>

        {/* A-pillars */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-y-0 left-0 w-10 sm:w-20 bg-gradient-to-r from-[#FDBA74]/75 via-[#261820] to-transparent z-40"
          style={{ clipPath: 'polygon(0 0, 100% 0, 48% 100%, 0 100%)' }}
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-y-0 right-0 w-10 sm:w-20 bg-gradient-to-l from-[#FDBA74]/75 via-[#261820] to-transparent z-40"
          style={{ clipPath: 'polygon(0 0, 100% 0, 100% 100%, 52% 100%)' }}
        />
      </div>

      {/* Top minimal pill */}
      <div className="absolute top-6 inset-x-0 z-50 flex justify-center px-4 pointer-events-none">
        <div className="inline-flex items-center gap-2 px-5 py-1.5 rounded-full bg-black/62 backdrop-blur-md border border-[#FB923C]/45 text-xs sm:text-sm font-extrabold tracking-wide text-[#FED7AA] shadow-lg">
          {isBackInside ? (
            <>
              <Gift className="w-4 h-4 text-[#FDA4AF]" />
              <span>{heroName} drži ukrasnu kutiju...</span>
            </>
          ) : (
            <>
              <Sun className="w-4 h-4 text-[#FDBA74]" />
              <span>
                {heroName} i Nebojša · Razgovor ({stepIdx + 1}/{DIALOGUE_STEPS.length})
              </span>
              {currentStep.speaker === 'A_silent' && (
                <Heart className="w-3.5 h-3.5 fill-[#F472B6] text-[#F472B6]" />
              )}
            </>
          )}
        </div>
      </div>

      {/* Bottom-left manual dialogue controls */}
      {!isBackInside && (
        <div className="fixed bottom-5 left-5 z-50 flex items-center gap-2">
          {stepIdx > 0 && (
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                handlePrevStep();
              }}
              className="px-3.5 py-2 rounded-full bg-black/65 hover:bg-black/82 border border-white/20 text-xs sm:text-sm font-bold text-white/90 cursor-pointer"
            >
              ← Nazad
            </button>
          )}
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              handleNextStep();
            }}
            className="inline-flex items-center gap-2 px-5 py-2 rounded-full bg-gradient-to-r from-[#EA580C] to-[#F43F5E] border border-white/25 text-xs sm:text-sm font-extrabold text-white shadow-[0_10px_28px_rgba(234,88,12,0.5)] hover:scale-105 active:scale-95 transition-transform cursor-pointer"
          >
            <span>{isLastDialogue ? 'Izađi iz auta →' : 'Dalje →'}</span>
          </button>
        </div>
      )}

      {isBackInside && (
        <div className="fixed bottom-5 left-5 z-50">
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              setShowReturnScene(true);
            }}
            className="movie-msg-in inline-flex items-center gap-2 px-6 py-2.5 rounded-full bg-gradient-to-r from-[#EA580C] to-[#F43F5E] border border-white/25 text-xs sm:text-sm font-extrabold text-white shadow-[0_12px_30px_rgba(234,88,12,0.5)] hover:scale-105 active:scale-95 transition-transform cursor-pointer"
          >
            <span>Nastavi →</span>
          </button>
        </div>
      )}

      <DjCornerPlayer {...djProps} />
    </div>
  );
}
