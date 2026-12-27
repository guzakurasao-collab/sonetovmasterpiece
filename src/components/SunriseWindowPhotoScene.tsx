import { useEffect, useState } from 'react';
import {
  Camera,
  ChevronLeft,
  ChevronRight,
  Music,
  Pause,
  Play,
  Sun,
  TriangleAlert,
} from 'lucide-react';
import { CharacterConfig } from '../data/characterData';
import { SimsAvatarSvg } from './SimsAvatarSvg';
import { NebojsaRealisticSvg } from './NebojsaRealisticSvg';
import { SunriseGiftBoxScene } from './SunriseGiftBoxScene';

type SunriseStage =
  | 'sunrise_chat'
  | 'lean_out_photo'
  | 'remember_slide'
  | 'warning_popup'
  | 'photo_reveal';

export interface SunriseWindowPhotoSceneProps {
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
 * Compact black iPhone SE (classic matte black body, thick bezels, small rear lens)
 * held upward toward the sunrise sky.
 */
function HandHoldingIphoneSeSvg() {
  return (
    <svg
      viewBox="0 0 96 112"
      className="w-16 sm:w-20 h-auto overflow-visible drop-shadow-[0_10px_22px_rgba(0,0,0,0.65)]"
      aria-label="Crni iPhone SE okrenut ka nebu"
    >
      {/* Raised forearm leaning out from car window */}
      <path
        d="M 10 112 C 18 88, 28 70, 42 54 L 62 64 C 52 82, 42 98, 34 112 Z"
        fill="#E9B89C"
        stroke="#B98265"
        strokeWidth="1.4"
      />
      {/* Black iPhone SE chassis angled upward */}
      <g transform="translate(46, 36) rotate(-28)">
        <rect
          x="-15"
          y="-26"
          width="30"
          height="52"
          rx="6"
          fill="#111318"
          stroke="#475569"
          strokeWidth="1.5"
        />
        {/* Matte screen/camera back glint */}
        <rect x="-12" y="-22" width="24" height="44" rx="4" fill="#1F2430" />
        {/* Tiny sunrise reflection across glass */}
        <path
          d="M -11 -10 L 11 -20 L 11 -4 L -11 6 Z"
          fill="#FB923C"
          opacity="0.34"
        />
        {/* Classic round rear camera lens & flash dot */}
        <circle cx="-6" cy="-16" r="3" fill="#05070B" stroke="#64748B" strokeWidth="1" />
        <circle cx="-6" cy="-16" r="1.2" fill="#38BDF8" opacity="0.8" />
        <circle cx="0" cy="-16" r="1.4" fill="#FEF3C7" />
        {/* Classic small Home/logo circle hint */}
        <circle cx="0" cy="18" r="2.2" fill="#334155" opacity="0.7" />
      </g>
      {/* Fingers gripping the phone */}
      <ellipse cx="44" cy="49" rx="6.5" ry="4.5" fill="#E9B89C" stroke="#B98265" strokeWidth="1" />
      <ellipse cx="52" cy="54" rx="6" ry="4" fill="#E9B89C" stroke="#B98265" strokeWidth="1" />
      <ellipse cx="58" cy="47" rx="5.5" ry="3.8" fill="#E9B89C" stroke="#B98265" strokeWidth="1" />
    </svg>
  );
}

/**
 * Exterior sunrise side-3/4 view of the parked silver 2003 VW Polo (KG 169 AX)
 * with rolled-down passenger window so the chosen character leans out to snap the sky!
 */
function SunriseExteriorLandscapeSvg() {
  return (
    <svg
      viewBox="0 0 1280 720"
      className="absolute inset-0 w-full h-full object-cover select-none pointer-events-none"
      preserveAspectRatio="xMidYMid slice"
      aria-label="Izlazak crveno-narandžastog sunca iznad jezera i kukuruzišta"
    >
      <defs>
        <linearGradient id="srSkyGrad" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#140C2E" />
          <stop offset="28%" stopColor="#4A1942" />
          <stop offset="56%" stopColor="#B91C1C" />
          <stop offset="78%" stopColor="#EA580C" />
          <stop offset="93%" stopColor="#FB923C" />
          <stop offset="100%" stopColor="#FDE047" />
        </linearGradient>
        <radialGradient id="srSunDisc" cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor="#FEF9C3" stopOpacity="1" />
          <stop offset="32%" stopColor="#FDE047" stopOpacity="0.92" />
          <stop offset="62%" stopColor="#FB923C" stopOpacity="0.52" />
          <stop offset="100%" stopColor="#DC2626" stopOpacity="0" />
        </radialGradient>
        <linearGradient id="srLakeGrad" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#F97316" stopOpacity="0.88" />
          <stop offset="48%" stopColor="#9A3412" stopOpacity="0.85" />
          <stop offset="100%" stopColor="#2A1024" stopOpacity="0.95" />
        </linearGradient>
        <linearGradient id="srGroundGrad" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#431F16" />
          <stop offset="52%" stopColor="#261614" />
          <stop offset="100%" stopColor="#120B0D" />
        </linearGradient>
        <linearGradient id="srRoadGrad" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#6D4B3B" />
          <stop offset="55%" stopColor="#432F2B" />
          <stop offset="100%" stopColor="#241918" />
        </linearGradient>
      </defs>

      {/* Blazing red-orange sunrise sky */}
      <rect width="1280" height="390" fill="url(#srSkyGrad)" />

      {/* Glowing sunrise clouds */}
      <g opacity="0.55">
        <ellipse cx="260" cy="148" rx="185" ry="26" fill="#F97316" />
        <ellipse cx="235" cy="154" rx="140" ry="18" fill="#FDE047" opacity="0.45" />
        <ellipse cx="960" cy="126" rx="220" ry="28" fill="#DC2626" opacity="0.7" />
        <ellipse cx="940" cy="134" rx="150" ry="18" fill="#FB923C" opacity="0.6" />
        <ellipse cx="620" cy="96" rx="165" ry="16" fill="#FB7185" opacity="0.45" />
      </g>

      {/* Glowing sun peaking over the distant hills */}
      <circle
        cx="545"
        cy="318"
        r="210"
        fill="url(#srSunDisc)"
        className="sunrise-pulse-glow"
      />
      <circle cx="545" cy="322" r="56" fill="#FEF08A" opacity="0.96" />

      {/* Distant dark rolling hills silhouetted against the blazing sunrise */}
      <path
        d="M0 342 Q150 296 310 318 Q455 288 595 304 Q760 278 930 308 Q1100 264 1280 286 L1280 392 L0 392 Z"
        fill="#2A1120"
      />

      {/* Calm lake strip reflecting fiery orange-gold sunrise */}
      <rect x="0" y="346" width="1280" height="62" fill="url(#srLakeGrad)" />
      <g opacity="0.68">
        <line x1="470" y1="358" x2="620" y2="358" stroke="#FEF08A" strokeWidth="4" strokeLinecap="round" />
        <line x1="440" y1="370" x2="650" y2="370" stroke="#FDBA74" strokeWidth="3.5" strokeLinecap="round" />
        <line x1="490" y1="382" x2="600" y2="382" stroke="#FB923C" strokeWidth="3" strokeLinecap="round" />
        <line x1="180" y1="364" x2="310" y2="364" stroke="#FB923C" strokeWidth="2.5" opacity="0.55" />
        <line x1="780" y1="372" x2="940" y2="372" stroke="#FDBA74" strokeWidth="2.5" opacity="0.5" />
      </g>

      {/* Warm sunlit ground & Jezero country lane */}
      <rect y="400" width="1280" height="320" fill="url(#srGroundGrad)" />
      <polygon points="0,455 1280,418 1280,720 0,720" fill="url(#srRoadGrad)" opacity="0.72" />

      {/* Tall swaying golden-crimson cornfield silhouettes along far left edge */}
      <g opacity="0.88">
        {Array.from({ length: 28 }).map((_, i) => {
          const x = i * 24 - 10;
          const h = 110 + (i % 4) * 18;
          return (
            <line
              key={i}
              x1={x}
              y1={426}
              x2={x + (i % 2 === 0 ? 8 : -7)}
              y2={426 - h}
              stroke={i % 3 === 0 ? '#7C2D12' : '#431407'}
              strokeWidth="4.5"
              className="cici-tendril-sway"
              style={{ animationDelay: `${(i % 6) * 240}ms` }}
            />
          );
        })}
      </g>
    </svg>
  );
}

/**
 * Persistent bottom-right DJ mini-controller so music stays alive across the entire sunrise flow.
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
  SunriseWindowPhotoSceneProps,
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

export function SunriseWindowPhotoScene({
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
}: SunriseWindowPhotoSceneProps) {
  const heroName = playerName?.trim() || 'Tvoj lik';
  const outfitNoCat: CharacterConfig = { ...characterConfig, catEnabled: false };

  const [stage, setStage] = useState<SunriseStage>('sunrise_chat');
  const [sunProgress, setSunProgress] = useState(0); // 0 = pre-dawn dark, 1 = blazing crimson-orange sunrise
  const [chatBeat, setChatBeat] = useState(0);
  const [photoLineIdx, setPhotoLineIdx] = useState(0);
  const [flashKey, setFlashKey] = useState(0);
  const [hasSnapped, setHasSnapped] = useState(false);
  const [rememberLines, setRememberLines] = useState(1);
  const [warningReady, setWarningReady] = useState(false);
  const [showGiftScene, setShowGiftScene] = useState(false);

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

  // Auto-start DJ track 4/12 ("Nju bi' da ljubim") if not already playing when they talk about the sky
  useEffect(() => {
    if (stage !== 'sunrise_chat') return;
    onDjEnsureTrack4?.();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [stage]);

  // Smoothly raise the crimson-orange sunrise light in stage 1
  useEffect(() => {
    if (stage !== 'sunrise_chat') return;
    const tSun = window.setTimeout(() => setSunProgress(1), 260);
    const tBeat1 = window.setTimeout(() => setChatBeat(1), 2400);
    const tBeat2 = window.setTimeout(() => setChatBeat(2), 5000);
    return () => {
      window.clearTimeout(tSun);
      window.clearTimeout(tBeat1);
      window.clearTimeout(tBeat2);
    };
  }, [stage]);

  // Choreograph leaning-out dialogue + automatic shutter flash in stage 2
  useEffect(() => {
    if (stage !== 'lean_out_photo') return;
    setPhotoLineIdx(0);
    setHasSnapped(false);
    const t1 = window.setTimeout(() => setPhotoLineIdx(1), 1700);
    const tFlash = window.setTimeout(() => {
      setFlashKey((k) => k + 1);
      setHasSnapped(true);
    }, 3400);
    return () => {
      window.clearTimeout(t1);
      window.clearTimeout(tFlash);
    };
  }, [stage]);

  // Slow reveal for "A ako se baš baš ne sećaš kad je ovo bilo... hmmm"
  useEffect(() => {
    if (stage !== 'remember_slide') return;
    setRememberLines(1);
    const t = window.setTimeout(() => setRememberLines(2), 2100);
    return () => window.clearTimeout(t);
  }, [stage]);

  // Short click guard on warning popup so double-clicking doesn't skip the funny warning!
  useEffect(() => {
    if (stage !== 'warning_popup') return;
    setWarningReady(false);
    const t = window.setTimeout(() => setWarningReady(true), 550);
    return () => window.clearTimeout(t);
  }, [stage]);

  function triggerManualSnap() {
    setPhotoLineIdx(1);
    setFlashKey((k) => k + 1);
    setHasSnapped(true);
  }

  if (showGiftScene) {
    return (
      <SunriseGiftBoxScene
        characterConfig={characterConfig}
        playerName={playerName}
        {...djProps}
        onDjStop={onDjStop}
      />
    );
  }

  /* ================= STAGE 5: REAL PHOTO REVEAL ================= */
  if (stage === 'photo_reveal') {
    return (
      <div className="fixed inset-0 z-50 w-screen h-screen overflow-hidden bg-[#060409] text-white flex flex-col items-center justify-center p-4 sm:p-8 select-none">
        {/* Soft crimson-orange sunrise ambient glow behind photo */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_50%_46%,rgba(234,88,12,0.22)_0%,rgba(124,45,18,0.14)_42%,rgba(4,3,8,0.96)_78%)]"
        />

        {/* Top badge */}
        <div className="relative z-20 mb-4 inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-black/65 border border-[#FB923C]/40 text-xs sm:text-sm font-extrabold tracking-wide text-[#FED7AA] shadow-lg">
          <Camera className="w-4 h-4 text-[#FB923C]" />
          <span>{heroName} · Tajna fotka sa jezera</span>
        </div>

        {/* Uncropped framed photo */}
        <div className="relative z-20 max-w-full rounded-3xl p-2 sm:p-3 bg-gradient-to-br from-[#FB923C]/45 via-[#EC4899]/25 to-[#0F172A]/90 border border-white/20 shadow-[0_24px_80px_rgba(0,0,0,0.92)] movie-msg-in">
          <div className="overflow-hidden rounded-2xl bg-black flex items-center justify-center">
            <img
              src="/assets/aistudio/IMG_3962_75e7b45a.jpg"
              alt="Fotografija sa jezera pri izlasku sunca"
              className="max-h-[68vh] sm:max-h-[72vh] w-auto max-w-[88vw] object-contain rounded-2xl"
            />
          </div>
        </div>

        <p className="relative z-20 mt-4 text-xs sm:text-sm font-semibold text-white/75 text-center">
          Nemoj nikom da kažeš da si ovo videla...
        </p>

        <button
          type="button"
          onClick={() => setShowGiftScene(true)}
          className="relative z-20 mt-5 inline-flex items-center gap-2 px-7 py-2.5 rounded-full bg-gradient-to-r from-[#EA580C] to-[#F43F5E] border border-white/25 text-sm sm:text-base font-extrabold text-white shadow-[0_12px_30px_rgba(234,88,12,0.48)] hover:scale-105 active:scale-95 transition-transform cursor-pointer"
        >
          <span>Nastavi →</span>
        </button>

        <DjCornerPlayer {...djProps} />
      </div>
    );
  }

  /* ================= STAGE 4: WARNING POPUP BEFORE PHOTO ================= */
  if (stage === 'warning_popup') {
    return (
      <div className="fixed inset-0 z-50 w-screen h-screen overflow-hidden bg-gradient-to-br from-[#140308] via-[#2A0710] to-[#09030A] text-white flex flex-col items-center justify-center p-6 text-center select-none">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_50%_48%,rgba(239,68,68,0.3)_0%,rgba(234,88,12,0.16)_38%,transparent_72%)]"
        />

        <div className="relative z-20 max-w-2xl rounded-3xl bg-black/70 border-2 border-[#FB7185] p-7 sm:p-10 shadow-[0_0_80px_rgba(239,68,68,0.38)] backdrop-blur-md movie-ios-alert">
          <div className="mx-auto mb-5 w-16 h-16 rounded-2xl bg-[#EF4444]/20 border border-[#FB7185]/60 flex items-center justify-center">
            <TriangleAlert className="w-9 h-9 text-[#FDA4AF]" />
          </div>

          <h2 className="falis-pink-shake font-display text-4xl sm:text-6xl font-black uppercase tracking-tight leading-none text-[#FEF08A] drop-shadow-[0_6px_28px_rgba(239,68,68,0.72)]">
            Nemoj neko da je video ovoooo!!!
          </h2>

          <p className="mt-5 text-sm sm:text-base font-semibold text-[#FECDD3]">
            Ozbiljno, proveri prvo da niko ne gleda ekran...
          </p>

          <button
            type="button"
            onClick={() => {
              if (!warningReady) return;
              setStage('photo_reveal');
            }}
            className="mt-7 inline-flex items-center gap-2 px-7 py-3 rounded-full bg-gradient-to-r from-[#EF4444] via-[#EA580C] to-[#F59E0B] text-sm sm:text-base font-black text-white shadow-[0_12px_34px_rgba(239,68,68,0.5)] hover:scale-105 active:scale-95 transition-transform cursor-pointer"
          >
            <Camera className="w-4 h-4" />
            <span>Otvori sliku →</span>
          </button>
        </div>

        <DjCornerPlayer {...djProps} />
      </div>
    );
  }

  /* ================= STAGE 3: "A AKO SE BAŠ BAŠ NE SEĆAŠ..." ================= */
  if (stage === 'remember_slide') {
    return (
      <div className="fixed inset-0 z-50 w-screen h-screen overflow-hidden bg-gradient-to-br from-[#0A0514] via-[#2B0E1D] to-[#1A0D06] text-white flex flex-col items-center justify-center p-6 sm:p-10 text-center select-none">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_50%_46%,rgba(234,88,12,0.28)_0%,rgba(244,63,94,0.16)_38%,transparent_72%)]"
        />

        <div className="relative z-20 max-w-3xl space-y-6">
          <p className="movie-msg-in font-display text-3xl sm:text-5xl md:text-6xl font-extrabold leading-tight tracking-tight text-white/95 drop-shadow-[0_6px_26px_rgba(0,0,0,0.8)]">
            A ako se baš baš ne sećaš kad je ovo bilo...
          </p>

          {rememberLines >= 2 && (
            <p className="movie-msg-in font-display text-5xl sm:text-7xl md:text-8xl font-black italic text-[#FDBA74] drop-shadow-[0_6px_38px_rgba(251,146,60,0.65)]">
              hmmm
            </p>
          )}
        </div>

        <div className="relative z-20 mt-10">
          <button
            type="button"
            onClick={() => setStage('warning_popup')}
            className="inline-flex items-center gap-2.5 px-7 py-3 rounded-full bg-gradient-to-r from-[#EA580C] to-[#F43F5E] border border-white/25 text-sm sm:text-base font-black text-white shadow-[0_14px_34px_rgba(234,88,12,0.48)] hover:scale-105 active:scale-95 transition-transform cursor-pointer"
          >
            <Camera className="w-4 h-4" />
            <span>Pogledaj sliku →</span>
          </button>
        </div>

        <DjCornerPlayer {...djProps} />
      </div>
    );
  }

  /* ================= STAGE 2: SHE LEANS OUT THE WINDOW & SNAPS THE SKY ================= */
  if (stage === 'lean_out_photo') {
    return (
      <div className="fixed inset-0 z-50 w-screen h-screen overflow-hidden bg-[#140812] select-none flex items-center justify-center">
        {/* Blazing red-orange sunrise sky & lake */}
        <SunriseExteriorLandscapeSvg />

        {/* Warm atmospheric sunrise haze over the whole scene */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_42%_42%,rgba(253,186,116,0.28)_0%,rgba(234,88,12,0.16)_38%,transparent_70%)]"
        />

        {/* Pinned stage so car door window, leaning character, iPhone SE & bubbles always align */}
        <div
          className="relative z-20 flex items-end justify-center"
          style={{
            width: 'min(100vw, 1180px)',
            height: 'min(100vh, 660px)',
          }}
        >
          {/* Silver 2003 VW Polo side view parked beside the lake & cornfield */}
          <div className="relative w-[92%] max-w-[820px] mb-[6%] sm:mb-[5%] flex items-end justify-center">
            {/* Chosen character leaning her head & upper body OUT through the passenger window! */}
            <div
              className="window-lean-out absolute left-[24%] sm:left-[26%] bottom-[44%] sm:bottom-[45%] z-30 flex flex-col items-center pointer-events-none"
              aria-label={`${heroName} izbacuje glavu kroz prozor i slika nebo`}
            >
              {/* Speech bubble next to her leaning head */}
              <div className="movie-msg-in absolute -top-24 sm:-top-28 -left-10 sm:-left-20 w-[235px] sm:w-[295px] z-40">
                <div className="relative rounded-2xl bg-gradient-to-br from-[#FFF7ED] to-[#FFEDD5] border-2 border-[#FB923C] px-4 py-2.5 text-[#2C140A] shadow-[0_14px_34px_rgba(0,0,0,0.52)] text-center">
                  <div className="text-[13px] sm:text-[15px] font-black leading-snug">
                    {photoLineIdx === 0
                      ? 'Kako je predivno...!'
                      : 'Čekajjjjj, moram da slikammm!'}
                  </div>
                  <span className="absolute -bottom-2.5 right-14 w-4 h-4 bg-[#FFEDD5] border-r-2 border-b-2 border-[#FB923C] rotate-45" />
                </div>
              </div>

              {/* Upper torso + head leaning out of window */}
              <div className="relative h-[155px] sm:h-[195px] w-[140px] sm:w-[175px] overflow-hidden flex items-start justify-center">
                <SimsAvatarSvg
                  config={outfitNoCat}
                  mood="happy"
                  hidePlumbob
                  className="h-[300px] sm:h-[375px] w-auto shrink-0 -mt-[26px] sm:-mt-[32px] brightness-[1.1] drop-shadow-[0_10px_22px_rgba(124,45,18,0.65)]"
                />
              </div>

              {/* Hand raised holding her black iPhone SE aimed up at the sunrise sky! */}
              <div className="absolute -right-10 sm:-right-12 -top-4 sm:-top-6 rotate-[-12deg]">
                <HandHoldingIphoneSeSvg />
                {hasSnapped && (
                  <span
                    key={`ring-${flashKey}`}
                    className="absolute left-6 top-1 w-8 h-8 rounded-full border-2 border-[#FEF9C3] animate-ping pointer-events-none"
                  />
                )}
              </div>
            </div>

            {/* Side-profile silver metallic 2003 VW Polo 9N with OPEN passenger window */}
            <svg
              viewBox="0 0 820 340"
              className="relative z-20 w-full h-auto drop-shadow-[0_24px_38px_rgba(0,0,0,0.88)]"
              aria-label="Srebrni VW Polo KG 169 AX pored jezera u zoru"
            >
              <defs>
                <linearGradient id="sidePoloPaint" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="#FED7AA" />
                  <stop offset="22%" stopColor="#CBD5E1" />
                  <stop offset="62%" stopColor="#94A3B8" />
                  <stop offset="100%" stopColor="#475569" />
                </linearGradient>
                <linearGradient id="sideGlassTint" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="#1E293B" />
                  <stop offset="60%" stopColor="#0F172A" />
                  <stop offset="100%" stopColor="#2A1520" />
                </linearGradient>
                <radialGradient id="sideSunsetRim" cx="35%" cy="15%" r="60%">
                  <stop offset="0%" stopColor="#FB923C" stopOpacity="0.48" />
                  <stop offset="100%" stopColor="#FB923C" stopOpacity="0" />
                </radialGradient>
              </defs>

              {/* Soft shadow beneath car on the dirt road */}
              <ellipse cx="410" cy="300" rx="355" ry="26" fill="#000" opacity="0.72" />

              {/* Silver VW Polo body shell */}
              <path
                d="M 76 238
                   L 72 192
                   C 76 168, 118 148, 198 140
                   L 292 66
                   C 316 48, 358 42, 466 42
                   C 562 42, 628 56, 676 122
                   L 732 142
                   C 760 154, 770 182, 766 236
                   L 754 256
                   L 88 256 Z"
                fill="url(#sidePoloPaint)"
                stroke="#334155"
                strokeWidth="3"
              />
              {/* Warm red-orange sunrise reflection across roof & hood */}
              <path
                d="M 76 238 L 72 192 C 76 168, 118 148, 198 140 L 292 66 C 316 48, 358 42, 466 42 C 562 42, 628 56, 676 122 L 732 142 C 760 154, 770 182, 766 236 Z"
                fill="url(#sideSunsetRim)"
              />

              {/* Rear side window (closed) */}
              <path
                d="M 484 62 L 584 64 C 618 68, 646 92, 666 132 L 484 134 Z"
                fill="url(#sideGlassTint)"
                stroke="#1E293B"
                strokeWidth="4"
              />
              {/* Sunset reflection stripe on rear glass */}
              <path d="M 510 68 L 570 68 L 542 130 L 498 130 Z" fill="#FB923C" opacity="0.22" />

              {/* OPEN Front Passenger Window — dark cabin interior inside so her leaning out looks real! */}
              <path
                d="M 224 134 L 312 66 L 456 62 L 456 134 Z"
                fill="#1C1018"
                stroke="#1E293B"
                strokeWidth="4"
              />
              {/* Nebojša visible inside cabin smiling up toward her as she takes the photo! */}
              <foreignObject x="326" y="64" width="118" height="92">
                <div className="w-full h-full overflow-hidden flex items-start justify-center opacity-95">
                  <NebojsaRealisticSvg
                    expression="bigSmile"
                    blushing
                    className="w-[106px] h-auto -mt-1 brightness-[0.98]"
                  />
                </div>
              </foreignObject>
              {/* Partially lowered glass lip inside door */}
              <rect x="226" y="127" width="228" height="7" rx="2" fill="#64748B" opacity="0.55" />

              {/* Center B-pillar */}
              <rect x="456" y="58" width="28" height="80" fill="#1E2430" />

              {/* Side door seam, black rub strip & handle */}
              <path d="M 224 136 L 214 248" stroke="#475569" strokeWidth="2.5" opacity="0.65" />
              <path d="M 470 136 L 470 248" stroke="#475569" strokeWidth="2.5" opacity="0.65" />
              <rect x="226" y="216" width="440" height="11" rx="4" fill="#18181B" />
              <rect x="404" y="160" width="38" height="9" rx="4" fill="#334155" />

              {/* Side mirror */}
              <ellipse cx="238" cy="138" rx="22" ry="12" fill="#94A3B8" stroke="#334155" strokeWidth="2" />

              {/* Headlight (warm low glow facing left) & red taillight */}
              <path d="M 76 168 L 122 170 L 114 196 L 74 194 Z" fill="#FEF3C7" stroke="#64748B" strokeWidth="2" />
              <path d="M 738 158 L 766 166 L 762 204 L 730 202 Z" fill="#DC2626" stroke="#7F1D1D" strokeWidth="2" />

              {/* Small license badge hint on bumper */}
              <rect x="86" y="220" width="68" height="17" rx="3" fill="#F8FAFC" stroke="#0F172A" strokeWidth="1.2" />
              <text x="120" y="232" textAnchor="middle" fill="#0F172A" fontSize="8.5" fontWeight="900" fontFamily="monospace">
                KG 169 AX
              </text>

              {/* Front & rear alloy wheels */}
              {[198, 632].map((cx) => (
                <g key={cx}>
                  <circle cx={cx} cy="252" r="52" fill="#0B0E14" />
                  <circle cx={cx} cy="252" r="32" fill="#CBD5E1" stroke="#475569" strokeWidth="2" />
                  <circle cx={cx} cy="252" r="10" fill="#334155" />
                  {[0, 72, 144, 216, 288].map((deg) => (
                    <line
                      key={deg}
                      x1={cx}
                      y1="252"
                      x2={cx + Math.cos((deg * Math.PI) / 180) * 28}
                      y2={252 + Math.sin((deg * Math.PI) / 180) * 28}
                      stroke="#64748B"
                      strokeWidth="5"
                      strokeLinecap="round"
                    />
                  ))}
                </g>
              ))}
            </svg>
          </div>
        </div>

        {/* Camera shutter flash burst when she snaps the sunrise sky */}
        {flashKey > 0 && (
          <div
            key={flashKey}
            aria-hidden="true"
            className="camera-shutter-flash pointer-events-none fixed inset-0 z-50 bg-[#FFF7ED]"
          />
        )}

        {/* Top pill */}
        <div className="absolute top-6 inset-x-0 z-40 flex justify-center px-4 pointer-events-none">
          <div className="inline-flex items-center gap-2 px-5 py-1.5 rounded-full bg-black/62 backdrop-blur-md border border-[#FB923C]/45 text-xs sm:text-sm font-extrabold tracking-wide text-[#FED7AA] shadow-lg">
            <Sun className="w-4 h-4 text-[#FDBA74]" />
            <span>{heroName} slika izlazak sunca</span>
          </div>
        </div>

        {/* Action controls bottom-left */}
        <div className="fixed bottom-5 left-5 z-50 flex flex-wrap items-center gap-2.5">
          <button
            type="button"
            onClick={triggerManualSnap}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-black/65 hover:bg-black/82 border border-[#FB923C]/45 text-xs sm:text-sm font-bold text-[#FED7AA] cursor-pointer transition-colors"
          >
            <Camera className="w-4 h-4" />
            <span>{hasSnapped ? 'Slikaj opet' : 'Škljocni'}</span>
          </button>

          <button
            type="button"
            onClick={() => setStage('remember_slide')}
            className="inline-flex items-center gap-2 px-5 py-2 rounded-full bg-gradient-to-r from-[#EA580C] to-[#F43F5E] border border-white/25 text-xs sm:text-sm font-extrabold text-white shadow-[0_10px_26px_rgba(234,88,12,0.45)] hover:scale-105 active:scale-95 transition-transform cursor-pointer"
          >
            <span>Nastavi →</span>
          </button>
        </div>

        <DjCornerPlayer {...djProps} />
      </div>
    );
  }

  /* ================= STAGE 1: SITTING INSIDE PARKED CAR AS RED-ORANGE SUNRISE RISES ================= */
  return (
    <div
      onClick={() => {
        if (chatBeat < 2) setChatBeat((b) => b + 1);
      }}
      className="fixed inset-0 z-50 w-screen h-screen overflow-hidden bg-[#0A0614] select-none flex items-center justify-center cursor-pointer"
    >
      {/* Exterior horizon behind parked Polo windshield — dark indigo warming into fiery red-orange sunrise */}
      <div className="absolute inset-0 bg-gradient-to-b from-[#06091A] via-[#1B1330] to-[#261826]" />
      <div
        aria-hidden="true"
        className="absolute inset-0 transition-opacity duration-[2600ms] ease-out bg-gradient-to-b from-[#1E1032] via-[#9A1D24] to-[#FB923C]"
        style={{ opacity: sunProgress }}
      />

      {/* Glowing sunrise orb climbing outside behind the glass */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute left-1/2 -translate-x-1/2 w-[520px] h-[520px] rounded-full transition-all duration-[2800ms] ease-out bg-[radial-gradient(circle,rgba(254,240,138,0.9)_0%,rgba(251,146,60,0.58)_34%,rgba(220,38,38,0.28)_62%,transparent_80%)]"
        style={{
          bottom: sunProgress ? '24%' : '2%',
          opacity: sunProgress ? 0.95 : 0.15,
        }}
      />

      {/* Cabin front-windshield view */}
      <div className="relative w-full h-full max-w-[1440px] overflow-hidden">
        {/* Headliner */}
        <div className="absolute inset-x-0 top-0 h-[14%] bg-gradient-to-b from-[#070A12] via-[#17121E] to-[#24161D]" />

        {/* Rear window framing the glowing red-orange sunrise horizon & dark cornfield hills */}
        <div className="absolute left-[14%] right-[14%] top-[16%] h-[36%] rounded-t-3xl border-t-4 border-[#1B2230] shadow-inner overflow-hidden bg-gradient-to-b from-[#140B24] via-[#45172B] to-[#1D1214]">
          <div
            className="absolute inset-0 transition-opacity duration-[2600ms] ease-out bg-gradient-to-b from-[#3B1330] via-[#C2410C] to-[#FDE047]"
            style={{ opacity: sunProgress * 0.92 }}
          />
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

        {/* LEFT SEAT (PASSENGER): Chosen character chatting warmly */}
        <div className="absolute bottom-[13%] sm:bottom-[12%] left-[4%] sm:left-[12%] md:left-[16%] z-20 flex flex-col items-center">
          {chatBeat === 0 || chatBeat === 2 ? (
            <div
              key={`her-chat-${chatBeat}`}
              className="movie-msg-in absolute -top-24 sm:-top-28 left-1/2 -translate-x-1/2 w-[230px] sm:w-[275px] z-40 pointer-events-none"
            >
              <div className="relative rounded-2xl bg-gradient-to-br from-[#FFF7ED] to-[#FFEDD5] border-2 border-[#FB923C] px-4 py-2.5 text-[#2C140A] shadow-[0_12px_30px_rgba(0,0,0,0.52)] text-center">
                <div className="text-[13px] sm:text-[15px] font-extrabold leading-snug">
                  {chatBeat === 0
                    ? 'Koliko je mirno ovde...'
                    : 'Čekaj, vidi ovu boju neba!!'}
                </div>
                <span className="absolute -bottom-2.5 left-1/2 -translate-x-1/2 w-4 h-4 bg-[#FFEDD5] border-r-2 border-b-2 border-[#FB923C] rotate-45" />
              </div>
            </div>
          ) : null}

          <div className="relative flex flex-col items-center">
            <div
              aria-hidden="true"
              className="absolute -top-4 w-36 sm:w-44 h-32 sm:h-36 rounded-[28px] bg-gradient-to-b from-[#2A1D22] to-[#11121A] border border-[#FB923C]/20 shadow-2xl"
            />
            <div
              aria-hidden="true"
              className="absolute bottom-0 -z-10 w-60 sm:w-76 h-56 sm:h-64 rounded-t-[44px] bg-gradient-to-b from-[#24161D] to-[#0C0F16] border-t border-white/8"
            />
            <div className="relative h-[285px] sm:h-[340px] md:h-[385px] w-[260px] sm:w-[310px] md:w-[345px] overflow-hidden flex items-start justify-center">
              <SimsAvatarSvg
                config={outfitNoCat}
                mood="happy"
                hidePlumbob
                className="h-[510px] sm:h-[605px] md:h-[685px] w-auto shrink-0 -mt-[42px] sm:-mt-[50px] md:-mt-[56px] brightness-[1.08] sepia-[0.14] saturate-[1.18] drop-shadow-[0_14px_26px_rgba(67,20,7,0.65)]"
              />
            </div>
          </div>
        </div>

        {/* RIGHT SEAT (DRIVER): Nebojša smiling warmly as dawn lights his face */}
        <div className="absolute bottom-[13%] sm:bottom-[12%] right-[4%] sm:right-[12%] md:right-[16%] z-20 flex flex-col items-center">
          {chatBeat === 1 && (
            <div className="movie-msg-in absolute -top-24 sm:-top-28 left-1/2 -translate-x-1/2 w-[235px] sm:w-[275px] z-40 pointer-events-none">
              <div className="relative rounded-2xl bg-gradient-to-br from-[#FFF1F2] to-[#FFE4E6] border-2 border-[#FB7185] px-4 py-2.5 text-[#2C140A] shadow-[0_12px_30px_rgba(0,0,0,0.52)] text-center">
                <div className="text-[13px] sm:text-[15px] font-extrabold leading-snug">
                  Pogledaj iza nas... počinje da sviće.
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
              expression={chatBeat >= 1 ? 'bigSmile' : 'smile'}
              blushing={chatBeat >= 1}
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

        {/* Rich warm red-orange sunrise light wash sweeping over both of their faces & cabin */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 z-30 transition-opacity duration-[2600ms] ease-out bg-[radial-gradient(ellipse_at_50%_42%,rgba(251,146,60,0.34)_0%,rgba(234,88,12,0.22)_40%,rgba(153,27,27,0.12)_72%,transparent_96%)] mix-blend-screen"
          style={{ opacity: sunProgress }}
        />

        {/* Dashboard bottom edge & wipers */}
        <div className="absolute inset-x-0 bottom-0 h-[15%] sm:h-[14%] z-30 bg-gradient-to-b from-[#2A1614] via-[#140E14] to-[#06050A] border-t-2 border-[#FB923C]/35 shadow-[0_-14px_40px_rgba(0,0,0,0.85)]">
          <div className="absolute left-[14%] -top-2 w-[36%] h-1.5 rounded-full bg-[#0A0D13] rotate-[-3deg]" />
          <div className="absolute right-[14%] -top-2 w-[34%] h-1.5 rounded-full bg-[#0A0D13] rotate-[3deg]" />
        </div>

        {/* Silver Polo A-pillars tinged with warm orange dawn glow */}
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
        <div className="inline-flex items-center gap-2 px-5 py-1.5 rounded-full bg-black/60 backdrop-blur-md border border-[#FB923C]/45 text-xs sm:text-sm font-extrabold tracking-wide text-[#FED7AA] shadow-lg">
          <Sun className="w-4 h-4 text-[#FDBA74]" />
          <span>{heroName} i Nebojša · Izlazak sunca</span>
        </div>
      </div>

      {/* Bottom-left button to jump to her leaning out the window */}
      <div className="fixed bottom-5 left-5 z-50 flex items-center gap-2.5">
        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            setStage('lean_out_photo');
          }}
          className="inline-flex items-center gap-2 px-5 py-2 rounded-full bg-gradient-to-r from-[#EA580C] to-[#F43F5E] border border-white/25 text-xs sm:text-sm font-extrabold text-white shadow-[0_10px_28px_rgba(234,88,12,0.5)] hover:scale-105 active:scale-95 transition-transform cursor-pointer"
        >
          <Camera className="w-4 h-4" />
          <span>Otvori prozor →</span>
        </button>
      </div>

      <DjCornerPlayer {...djProps} />
    </div>
  );
}
