import { useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowRight,
  Award,
  Check,
  Coins,
  Film,
  Footprints,
  Heart,
  KeyRound,
  Plane,
  RotateCcw,
  ShoppingBag,
  Sparkles,
  Volume2,
  VolumeX,
  Wine,
} from 'lucide-react';
import { CharacterConfig } from '../data/characterData';
import {
  CICI_TRIPS,
  HP_PRIZE_PER_QUESTION,
  HP_ROUND_SIZE,
  HP_SHOP_ITEMS,
  HpQuestion,
  HpShopItem,
  RED_BULL_FLAVORS,
  SHOP_BOOT_STYLES,
  pickRandomHpQuestions,
} from '../data/harryPotterData';
import { AvatarMood, SimsAvatarSvg } from './SimsAvatarSvg';
import { HarryPotterCrewSvg } from './HarryPotterCrewSvg';
import { FilmReelIntro } from './FilmReelIntro';
import { AnimatedMovieScene } from './AnimatedMovieScene';
import {
  playConfirmSound,
  playLevelClearSound,
  playRageDeathSound,
} from '../utils/sound';
import { getEffectiveMusicVolume, subscribeGlobalMusicVolume } from '../utils/volumeBus';
import { disableMovieAmbient, enableMovieAmbient } from '../utils/movieAmbientMusic';

const HP_QUIZ_SONG_URL = '/assets/aistudio/Prologue__UuPb1J_RCJM__52a967ec.mp3';
const HP_SHOP_SONG_URL =
  '/assets/aistudio/Mimi_Mercedez_-_Samo_Ke___Feat._Rimski___Prod._By_One_Music__f2df5f88.mp3';
const HP_SHOP_START_SEC = 20;
const HP_SHOP_END_SEC = 40;

interface HarryPotterGameScreenProps {
  playerName: string;
  characterConfig: CharacterConfig;
  muted: boolean;
  initialView?: 'QUIZ' | 'SHOP' | 'MOVIE';
  onBackToSlagalica: () => void;
  onBackToStart: () => void;
  onOpenCreator: () => void;
  onToggleMute: () => void;
}

type QuizPhase = 'INTRO' | 'PLAYING' | 'SHOP' | 'CHECKOUT_DONE' | 'MOVIE';

interface ClickSpark {
  id: number;
  x: number;
  y: number;
  dx: number;
  dy: number;
  color: string;
}

interface PurchasedEntry {
  id: string;
  name: string;
  detail?: string;
  price: number;
}

const OPTION_LETTERS = ['A', 'B', 'C', 'D'] as const;

const CANDLES = [
  { id: 1, left: 6, top: 14, h: 44, dur: 4.3, delay: 0.1 },
  { id: 2, left: 14, top: 26, h: 34, dur: 3.9, delay: 0.9 },
  { id: 3, left: 26, top: 11, h: 52, dur: 5.1, delay: 0.4 },
  { id: 4, left: 42, top: 9, h: 38, dur: 4.6, delay: 1.4 },
  { id: 5, left: 58, top: 10, h: 46, dur: 4.1, delay: 0.6 },
  { id: 6, left: 74, top: 13, h: 36, dur: 4.8, delay: 1.1 },
  { id: 7, left: 86, top: 23, h: 48, dur: 4.0, delay: 0.2 },
  { id: 8, left: 93, top: 12, h: 40, dur: 4.9, delay: 1.5 },
];

// Sparse, very readable falling "UPSIĆĆĆ" positions
const UPSIC_DROPS = [
  { id: 1, left: 6, delay: 0.0, dur: 2.3, rot: -8, drift: 18 },
  { id: 2, left: 22, delay: 0.35, dur: 2.4, rot: 7, drift: -14 },
  { id: 3, left: 40, delay: 0.15, dur: 2.5, rot: -5, drift: 12 },
  { id: 4, left: 60, delay: 0.45, dur: 2.2, rot: 9, drift: -18 },
  { id: 5, left: 78, delay: 0.2, dur: 2.4, rot: -7, drift: 14 },
  { id: 6, left: 14, delay: 0.85, dur: 2.2, rot: 6, drift: 10 },
  { id: 7, left: 32, delay: 1.0, dur: 2.1, rot: -10, drift: -12 },
  { id: 8, left: 52, delay: 0.75, dur: 2.3, rot: 5, drift: 16 },
  { id: 9, left: 70, delay: 1.05, dur: 2.1, rot: -6, drift: -10 },
  { id: 10, left: 86, delay: 0.65, dur: 2.2, rot: 8, drift: -16 },
];

function CuteCowSvg({ flip = false }: { flip?: boolean }) {
  return (
    <svg
      viewBox="0 0 110 90"
      className="w-16 h-14 sm:w-20 sm:h-16 select-none shrink-0"
      style={flip ? { transform: 'scaleX(-1)' } : undefined}
      aria-hidden="true"
    >
      <ellipse cx="55" cy="80" rx="34" ry="6" fill="#14532D" opacity="0.32" />
      {/* Legs */}
      <rect x="30" y="58" width="8" height="20" rx="3" fill="#F8FAFC" stroke="#1E293B" strokeWidth="2" />
      <rect x="44" y="58" width="8" height="20" rx="3" fill="#F8FAFC" stroke="#1E293B" strokeWidth="2" />
      <rect x="64" y="58" width="8" height="20" rx="3" fill="#F8FAFC" stroke="#1E293B" strokeWidth="2" />
      <rect x="76" y="58" width="8" height="20" rx="3" fill="#F8FAFC" stroke="#1E293B" strokeWidth="2" />
      <rect x="30" y="73" width="8" height="5" rx="2" fill="#334155" />
      <rect x="44" y="73" width="8" height="5" rx="2" fill="#334155" />
      <rect x="64" y="73" width="8" height="5" rx="2" fill="#334155" />
      <rect x="76" y="73" width="8" height="5" rx="2" fill="#334155" />
      {/* Tail */}
      <path d="M84 42 Q96 48 92 64" stroke="#1E293B" strokeWidth="2.5" fill="none" strokeLinecap="round" />
      <circle cx="92" cy="66" r="3.5" fill="#1E293B" />
      {/* Body */}
      <ellipse cx="58" cy="48" rx="31" ry="20" fill="#FFFFFF" stroke="#1E293B" strokeWidth="2.5" />
      {/* Cow spots */}
      <ellipse cx="52" cy="42" rx="9" ry="7" fill="#1E293B" />
      <ellipse cx="72" cy="52" rx="7" ry="6" fill="#1E293B" />
      <circle cx="43" cy="56" r="4.5" fill="#1E293B" />
      {/* Udder */}
      <ellipse cx="64" cy="65" rx="8" ry="4.5" fill="#FBCFE8" stroke="#1E293B" strokeWidth="1.5" />
      {/* Head */}
      <ellipse cx="26" cy="34" rx="16" ry="14" fill="#FFFFFF" stroke="#1E293B" strokeWidth="2.5" />
      {/* Ears & horns */}
      <ellipse cx="12" cy="27" rx="6" ry="3.5" fill="#FFFFFF" stroke="#1E293B" strokeWidth="2" transform="rotate(-25 12 27)" />
      <ellipse cx="40" cy="27" rx="6" ry="3.5" fill="#FFFFFF" stroke="#1E293B" strokeWidth="2" transform="rotate(25 40 27)" />
      <path d="M18 22 L15 14 L22 20 Z" fill="#FDE68A" stroke="#1E293B" strokeWidth="1.5" />
      <path d="M34 22 L37 14 L30 20 Z" fill="#FDE68A" stroke="#1E293B" strokeWidth="1.5" />
      {/* Spot on head */}
      <ellipse cx="31" cy="29" rx="5.5" ry="5" fill="#1E293B" />
      {/* Pink snout */}
      <ellipse cx="26" cy="41" rx="11" ry="7" fill="#FBCFE8" stroke="#1E293B" strokeWidth="2" />
      <circle cx="22" cy="41" r="1.5" fill="#831843" />
      <circle cx="30" cy="41" r="1.5" fill="#831843" />
      {/* Cute eyes */}
      <circle cx="20" cy="32" r="2.2" fill="#0F172A" />
      <circle cx="32" cy="32" r="2.2" fill="#0F172A" />
      <circle cx="19.3" cy="31.3" r="0.8" fill="#FFFFFF" />
      <circle cx="31.3" cy="31.3" r="0.8" fill="#FFFFFF" />
    </svg>
  );
}

function ShopItemPreview({
  item,
  characterConfig,
}: {
  item: HpShopItem;
  characterConfig: CharacterConfig;
}) {
  if (item.kind === 'djalovici') {
    return (
      <div className="relative h-32 w-full rounded-xl overflow-hidden border border-[#4ADE80]/40 bg-gradient-to-b from-[#7DD3FC] via-[#BAE6FD] to-[#86EFAC] flex items-end justify-center px-1 pb-1">
        {/* Sun & clouds */}
        <div className="absolute top-2 right-3 w-6 h-6 rounded-full bg-[#FDE047] shadow-[0_0_16px_#FACC15]" />
        <div className="absolute top-3 left-4 w-10 h-3 rounded-full bg-white/80" />
        {/* Rolling meadow hill */}
        <div className="absolute bottom-0 inset-x-0 h-11 rounded-t-[100%] bg-[#22C55E]" />
        <div className="absolute bottom-0 inset-x-0 h-6 bg-[#16A34A]" />
        {/* Two cute cows + her avatar right between them */}
        <div className="relative z-10 flex items-end justify-center gap-0.5 w-full">
          <CuteCowSvg />
          <SimsAvatarSvg
            config={characterConfig}
            mood="happy"
            className="h-24 w-auto -mx-2 drop-shadow-[0_6px_12px_rgba(0,0,0,0.35)]"
          />
          <CuteCowSvg flip />
        </div>
        <span className="absolute top-1.5 left-1.5 px-2 py-0.5 rounded-full bg-[#14532D]/85 text-[9px] font-black text-[#DCFCE7] uppercase tracking-wider">
          Đalovići · CG
        </span>
      </div>
    );
  }

  if (item.kind === 'red_bull') {
    return (
      <div className="h-24 w-full rounded-xl bg-gradient-to-br from-[#1E1B4B] via-[#31113B] to-[#881337]/70 border border-[#F43F5E]/45 flex items-center justify-center gap-3 relative overflow-hidden">
        <div className="w-8 h-16 rounded-md bg-gradient-to-b from-[#E11D48] via-[#FB7185] to-[#22C55E] border border-[#FEF08A] shadow-[0_0_18px_rgba(253,164,175,0.75)] flex flex-col items-center justify-center text-[7px] font-black text-white rotate-[-8deg]">
          <span>RB</span>
          <span className="text-[#FEF08A]">★</span>
        </div>
        <div className="w-8 h-16 rounded-md bg-gradient-to-b from-[#0F3D91] via-[#E2E8F0] to-[#0F3D91] border border-white/60 flex flex-col items-center justify-center text-[7px] font-black text-[#0F172A] rotate-[8deg]">
          <span>RB</span>
        </div>
      </div>
    );
  }

  if (item.kind === 'cat_food') {
    return (
      <div className="h-24 w-full rounded-xl bg-gradient-to-br from-[#3B1D0A] to-[#78350F]/60 border border-[#F59E0B]/40 flex items-center justify-center">
        <svg viewBox="0 0 100 70" className="h-20 w-auto">
          <ellipse cx="50" cy="54" rx="34" ry="8" fill="#000" opacity="0.25" />
          <path d="M22 36 H78 L72 56 H28 Z" fill="#F97316" stroke="#431407" strokeWidth="3" strokeLinejoin="round" />
          <ellipse cx="50" cy="36" rx="28" ry="8" fill="#78350F" stroke="#431407" strokeWidth="2.5" />
          <circle cx="38" cy="34" r="4" fill="#B45309" />
          <circle cx="48" cy="31" r="4.5" fill="#92400E" />
          <circle cx="59" cy="34" r="4" fill="#B45309" />
          <circle cx="50" cy="37" r="4" fill="#D97706" />
          <text x="50" y="51" textAnchor="middle" fill="#FEF3C7" fontSize="9" fontWeight="900">
            MJAU
          </text>
        </svg>
      </div>
    );
  }

  if (item.kind === 'hair_tie') {
    return (
      <div className="h-24 w-full rounded-xl bg-gradient-to-br from-[#4A044E] to-[#831843]/70 border border-[#F472B6]/45 flex items-center justify-center">
        <svg viewBox="0 0 90 70" className="h-20 w-auto">
          <circle cx="45" cy="35" r="20" fill="none" stroke="#F472B6" strokeWidth="13" />
          <circle cx="45" cy="35" r="20" fill="none" stroke="#FBCFE8" strokeWidth="5" strokeDasharray="8 6" />
          <circle cx="45" cy="35" r="14" fill="none" stroke="#9D174D" strokeWidth="2" />
        </svg>
      </div>
    );
  }

  if (item.kind === 'trezor_drink') {
    return (
      <div className="h-24 w-full rounded-xl bg-gradient-to-br from-[#0B1120] via-[#1E1B4B] to-[#312E81]/80 border border-[#38BDF8]/45 flex items-center justify-center gap-2">
        <Wine className="w-10 h-10 text-[#38BDF8] drop-shadow-[0_0_12px_#38BDF8]" />
        <div className="text-left leading-tight">
          <div className="text-xs font-black text-white uppercase">Trezor Mix</div>
          <div className="text-[11px] font-bold text-[#7DD3FC]">Red Bull + Votka</div>
        </div>
      </div>
    );
  }

  if (item.kind === 'cici_trip') {
    return (
      <div className="h-24 w-full rounded-xl bg-gradient-to-br from-[#064E3B] via-[#047857]/70 to-[#0EA5E9]/60 border border-[#34D399]/45 flex items-center justify-center gap-3">
        <Plane className="w-10 h-10 text-[#A7F3D0] drop-shadow-[0_0_10px_#34D399]" />
        <div className="text-left">
          <div className="text-xs font-black text-white">10 destinacija</div>
          <div className="text-[10px] text-[#D1FAE5]">Klikni i izaberi!</div>
        </div>
      </div>
    );
  }

  if (item.kind === 'fake_diploma') {
    return (
      <div className="h-24 w-full rounded-xl bg-gradient-to-br from-[#FEF3C7] to-[#FDE68A] border-2 border-[#B45309] flex items-center justify-center gap-3 px-4 text-[#451A03]">
        <Award className="w-10 h-10 text-[#B45309] shrink-0" />
        <div className="text-left leading-tight">
          <div className="text-[11px] font-black uppercase tracking-wider">Diploma</div>
          <div className="text-[10px] font-semibold">Nezavršen fakultet</div>
        </div>
      </div>
    );
  }

  if (item.kind === 'boots') {
    return (
      <div className="h-24 w-full rounded-xl bg-gradient-to-br from-[#3F2314] via-[#5C2E14] to-[#1F2937] border border-[#D97706]/45 flex items-center justify-center gap-3">
        <Footprints className="w-10 h-10 text-[#FDE68A]" />
        <div className="text-left">
          <div className="text-xs font-black text-white">10 modela čizmica</div>
          <div className="text-[10px] text-[#FDE68A]/85">Klikni i biraj stil</div>
        </div>
      </div>
    );
  }

  if (item.kind === 'hp_world') {
    return (
      <div className="h-24 w-full rounded-xl bg-gradient-to-br from-[#1E1B4B] via-[#3B0764] to-[#451A03] border border-[#FACC15]/55 flex items-center justify-center gap-3">
        <Sparkles className="w-10 h-10 text-[#FDE047] drop-shadow-[0_0_14px_#FACC15]" />
        <div className="text-left leading-tight">
          <div className="text-xs font-black text-[#FDE047]">Hogvorts</div>
          <div className="text-[10px] text-[#FEF3C7]">Prava čarobna karta</div>
        </div>
      </div>
    );
  }

  return (
    <div className="h-24 w-full rounded-xl bg-gradient-to-br from-[#500724] via-[#831843] to-[#9D174D] border-2 border-[#FDE047]/70 flex items-center justify-center gap-3 relative overflow-hidden">
      <Heart className="w-10 h-10 text-[#FBCFE8] fill-[#F472B6] animate-pulse" />
      <div className="text-left leading-tight">
        <div className="text-xs font-black text-[#FEF08A] uppercase">Special · 2000 din</div>
        <div className="text-[10px] font-bold text-[#FCE7F3]">Nazad na početak</div>
      </div>
    </div>
  );
}

export function HarryPotterGameScreen({
  playerName,
  characterConfig,
  muted,
  initialView = 'QUIZ',
  onBackToStart,
  onOpenCreator,
  onToggleMute,
}: HarryPotterGameScreenProps) {
  const displayName = playerName.trim() || 'Čarobnica';
  const lastQuestionIdsRef = useRef<number[]>([]);
  const [questions, setQuestions] = useState<HpQuestion[]>(() => {
    const picked = pickRandomHpQuestions([], HP_ROUND_SIZE);
    lastQuestionIdsRef.current = picked.map((q) => q.id);
    return picked;
  });

  const [phase, setPhase] = useState<QuizPhase>(
    initialView === 'SHOP' ? 'SHOP' : initialView === 'MOVIE' ? 'MOVIE' : 'INTRO',
  );
  const [questionIdx, setQuestionIdx] = useState(0);
  const [selectedOption, setSelectedOption] = useState<number | null>(null);
  const [correctCount, setCorrectCount] = useState(initialView === 'SHOP' ? HP_ROUND_SIZE : 0);
  const [mood, setMood] = useState<AvatarMood>('thinking');
  const [lastFloatGain, setLastFloatGain] = useState<string | null>(null);
  const [sparks, setSparks] = useState<ClickSpark[]>([]);
  const sparkSeqRef = useRef(0);
  const containerRef = useRef<HTMLElement | null>(null);
  const kidaraCardRef = useRef<HTMLButtonElement | null>(null);

  // Shop states
  const maxDinars = HP_ROUND_SIZE * HP_PRIZE_PER_QUESTION; // 2000 din
  const earnedDinars = correctCount * HP_PRIZE_PER_QUESTION;
  const [balance, setBalance] = useState<number>(initialView === 'SHOP' ? maxDinars : 0);
  const [purchasedItems, setPurchasedItems] = useState<PurchasedEntry[]>([]);
  const [teaseCount, setTeaseCount] = useState(0);
  const [shakeKey, setShakeKey] = useState(0);
  const [isShaking, setIsShaking] = useState(false);
  const [highlightKidara, setHighlightKidara] = useState(false);
  const [pendingItem, setPendingItem] = useState<HpShopItem | null>(null);
  const [pickedOptionLabel, setPickedOptionLabel] = useState<string | null>(null);
  const [upsicActive, setUpsicActive] = useState(false);
  const [upsicKey, setUpsicKey] = useState(0);
  const [showFalisOverlay, setShowFalisOverlay] = useState(false);
  const [filmReelDone, setFilmReelDone] = useState(false);

  const shakeTimerRef = useRef<number | null>(null);
  const upsicTimerRef = useRef<number | null>(null);

  const audioMode: 'QUIZ' | 'SHOP' | 'NONE' =
    phase === 'INTRO' || phase === 'PLAYING'
      ? 'QUIZ'
      : phase === 'SHOP' || phase === 'CHECKOUT_DONE'
        ? 'SHOP'
        : 'NONE';

  const quizAudioRef = useRef<HTMLAudioElement | null>(null);
  const shopAudioRef = useRef<HTMLAudioElement | null>(null);
  const effVolRef = useRef<number>(getEffectiveMusicVolume());
  const mutedRef = useRef<boolean>(muted);
  const audioModeRef = useRef<'QUIZ' | 'SHOP' | 'NONE'>(audioMode);
  mutedRef.current = muted;
  audioModeRef.current = audioMode;

  function applyHpVolumes() {
    const baseVol = mutedRef.current ? 0 : effVolRef.current;
    const quizEl = quizAudioRef.current;
    if (quizEl) {
      quizEl.volume = audioModeRef.current === 'QUIZ' ? Math.min(1, baseVol) : 0;
    }
    const shopEl = shopAudioRef.current;
    if (shopEl) {
      if (audioModeRef.current !== 'SHOP' || baseVol <= 0) {
        shopEl.volume = 0;
      } else {
        const t = shopEl.currentTime;
        if (t < HP_SHOP_START_SEC - 0.35 || t >= HP_SHOP_END_SEC + 0.35) {
          shopEl.volume = 0;
        } else {
          const fadeIn = Math.min(1, Math.max(0, (t - HP_SHOP_START_SEC) / 0.35));
          const fadeOut = Math.min(1, Math.max(0, (HP_SHOP_END_SEC - t) / 0.6));
          shopEl.volume = Math.min(1, baseVol * Math.min(fadeIn, fadeOut));
        }
      }
    }
  }

  useEffect(() => {
    const unsub = subscribeGlobalMusicVolume((eff) => {
      effVolRef.current = eff;
      applyHpVolumes();
    });
    return unsub;
  }, []);

  useEffect(() => {
    applyHpVolumes();
  }, [muted]);

  useEffect(() => {
    if (!quizAudioRef.current) {
      const a = new Audio(HP_QUIZ_SONG_URL);
      a.loop = true;
      a.preload = 'auto';
      quizAudioRef.current = a;
    }
    if (!shopAudioRef.current) {
      const b = new Audio(HP_SHOP_SONG_URL);
      b.loop = false;
      b.preload = 'auto';
      shopAudioRef.current = b;
    }
    const quizEl = quizAudioRef.current;
    const shopEl = shopAudioRef.current;

    const seekShopToStart = () => {
      if (shopEl.currentTime < HP_SHOP_START_SEC - 0.25 || shopEl.currentTime >= HP_SHOP_END_SEC) {
        try {
          shopEl.currentTime = HP_SHOP_START_SEC;
        } catch {
          // Will seek again once metadata is ready
        }
      }
      applyHpVolumes();
    };

    const tryPlayActive = () => {
      if (audioModeRef.current === 'QUIZ') {
        quizEl.play().catch(() => {});
      } else if (audioModeRef.current === 'SHOP') {
        seekShopToStart();
        shopEl.play().catch(() => {});
      }
      applyHpVolumes();
    };

    let guardId: number | null = null;
    if (audioMode === 'QUIZ') {
      shopEl.pause();
      shopEl.volume = 0;
      applyHpVolumes();
      quizEl.play().catch(() => {});
    } else if (audioMode === 'SHOP') {
      quizEl.pause();
      shopEl.volume = 0;
      seekShopToStart();
      shopEl.addEventListener('loadedmetadata', seekShopToStart);
      shopEl.play().catch(() => {});
      guardId = window.setInterval(() => {
        if (shopEl.currentTime >= HP_SHOP_END_SEC - 0.05) {
          shopEl.currentTime = HP_SHOP_START_SEC;
          if (shopEl.paused) shopEl.play().catch(() => {});
        } else if (shopEl.currentTime < HP_SHOP_START_SEC - 0.35 && shopEl.readyState >= 1) {
          shopEl.currentTime = HP_SHOP_START_SEC;
        }
        applyHpVolumes();
      }, 60);
    } else {
      quizEl.pause();
      shopEl.pause();
      applyHpVolumes();
    }

    const onGesture = () => tryPlayActive();
    window.addEventListener('pointerdown', onGesture, { once: true });
    window.addEventListener('keydown', onGesture, { once: true });

    return () => {
      shopEl.removeEventListener('loadedmetadata', seekShopToStart);
      if (guardId !== null) window.clearInterval(guardId);
      window.removeEventListener('pointerdown', onGesture);
      window.removeEventListener('keydown', onGesture);
    };
  }, [audioMode]);

  useEffect(() => {
    return () => {
      if (quizAudioRef.current) {
        quizAudioRef.current.pause();
        quizAudioRef.current.src = '';
        quizAudioRef.current = null;
      }
      if (shopAudioRef.current) {
        shopAudioRef.current.pause();
        shopAudioRef.current.src = '';
        shopAudioRef.current = null;
      }
    };
  }, []);

  useEffect(() => {
    if (phase !== 'MOVIE') return;
    enableMovieAmbient();
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        if (initialView === 'MOVIE') {
          onBackToStart();
        } else {
          setPhase('CHECKOUT_DONE');
        }
      }
    };
    const handleRestartAll = () => {
      disableMovieAmbient();
      onBackToStart();
    };
    window.addEventListener('keydown', handleKey);
    window.addEventListener('dizel:restart-all', handleRestartAll);
    return () => {
      window.removeEventListener('keydown', handleKey);
      window.removeEventListener('dizel:restart-all', handleRestartAll);
      disableMovieAmbient();
    };
  }, [phase, initialView, onBackToStart]);

  useEffect(() => {
    return () => {
      if (shakeTimerRef.current !== null) window.clearTimeout(shakeTimerRef.current);
      if (upsicTimerRef.current !== null) window.clearTimeout(upsicTimerRef.current);
    };
  }, []);

  const stars = useMemo(
    () =>
      Array.from({ length: 44 }, (_, i) => ({
        id: i,
        left: (i * 23 + 7) % 98,
        top: (i * 17 + 11) % 88,
        size: i % 5 === 0 ? 3 : i % 3 === 0 ? 2 : 1.5,
        dur: 2.2 + (i % 6) * 0.55,
        delay: (i % 7) * 0.35,
      })),
    [],
  );

  const currentQuestion = questions[questionIdx] ?? questions[0];

  function spawnWandSparks(clientX: number, clientY: number, isCorrect?: boolean) {
    const rect = containerRef.current?.getBoundingClientRect();
    const ox = rect ? clientX - rect.left : clientX;
    const oy = rect ? clientY - rect.top : clientY;
    const palette =
      isCorrect === true
        ? ['#4ADE80', '#FDE047', '#FFFFFF']
        : isCorrect === false
          ? ['#F87171', '#FCA5A5', '#FDE047']
          : ['#FDE047', '#FACC15', '#FFFFFF'];

    const batch: ClickSpark[] = Array.from({ length: 12 }, (_, i) => {
      sparkSeqRef.current += 1;
      const angle = (i / 12) * Math.PI * 2 + Math.random() * 0.3;
      const dist = 24 + Math.random() * 38;
      return {
        id: sparkSeqRef.current,
        x: ox,
        y: oy,
        dx: Math.cos(angle) * dist,
        dy: Math.sin(angle) * dist,
        color: palette[i % palette.length],
      };
    });

    setSparks((prev) => [...prev.slice(-24), ...batch]);
    const ids = new Set(batch.map((b) => b.id));
    window.setTimeout(() => {
      setSparks((prev) => prev.filter((s) => !ids.has(s.id)));
    }, 660);
  }

  function handleSelectOption(optIndex: number, e: React.MouseEvent<HTMLButtonElement>) {
    if (selectedOption !== null) return;
    const isCorrect = optIndex === currentQuestion.correctIndex;
    setSelectedOption(optIndex);
    spawnWandSparks(e.clientX, e.clientY, isCorrect);

    if (isCorrect) {
      setCorrectCount((c) => c + 1);
      setMood('happy');
      setLastFloatGain(`+${HP_PRIZE_PER_QUESTION} din!`);
      playLevelClearSound(muted);
    } else {
      setMood('angry');
      setLastFloatGain('Pogrešan odgovor!');
      playRageDeathSound(muted);
    }
  }

  function handleNextQuestion() {
    playConfirmSound(muted);
    if (questionIdx + 1 >= questions.length) {
      const totalEarned = correctCount * HP_PRIZE_PER_QUESTION;
      setBalance(totalEarned);
      setPurchasedItems([]);
      setTeaseCount(0);
      setHighlightKidara(false);
      setPendingItem(null);
      setPhase('SHOP');
      window.scrollTo({ top: 0, behavior: 'smooth' });
      return;
    }
    setQuestionIdx((idx) => idx + 1);
    setSelectedOption(null);
    setMood('thinking');
    setLastFloatGain(null);
  }

  function handleRestartQuiz() {
    playConfirmSound(muted);
    const fresh = pickRandomHpQuestions(lastQuestionIdsRef.current, HP_ROUND_SIZE);
    lastQuestionIdsRef.current = fresh.map((q) => q.id);
    setQuestions(fresh);
    setQuestionIdx(0);
    setSelectedOption(null);
    setCorrectCount(0);
    setBalance(0);
    setPurchasedItems([]);
    setTeaseCount(0);
    setHighlightKidara(false);
    setPendingItem(null);
    setPickedOptionLabel(null);
    setUpsicActive(false);
    setShowFalisOverlay(false);
    setMood('thinking');
    setLastFloatGain(null);
    setPhase('PLAYING');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  function handleShopItemClick(item: HpShopItem) {
    if (upsicActive) return;
    if (balance < item.price) {
      playRageDeathSound(muted);
      return;
    }

    // Max 2000 din tease: shake screen & highlight the 2000 din card EXACTLY TWICE
    if (
      earnedDinars === maxDinars &&
      balance === maxDinars &&
      item.kind !== 'restart_kidara' &&
      teaseCount < 2
    ) {
      playRageDeathSound(muted);
      setTeaseCount((c) => c + 1);
      setHighlightKidara(true);
      setShakeKey((k) => k + 1);
      setIsShaking(true);
      // Smoothly scroll straight to the 2000 din card so she immediately sees what shook & glowed!
      window.requestAnimationFrame(() => {
        kidaraCardRef.current?.scrollIntoView({ behavior: 'smooth', block: 'center' });
      });
      if (shakeTimerRef.current !== null) window.clearTimeout(shakeTimerRef.current);
      shakeTimerRef.current = window.setTimeout(() => setIsShaking(false), 560);
      return;
    }

    setHighlightKidara(false);
    setPendingItem(item);
    setPickedOptionLabel(null);
  }

  function handleConfirmPurchase() {
    if (!pendingItem || upsicActive) return;
    if (pendingItem.optionPicker && !pickedOptionLabel) return;

    const item = pendingItem;
    const detail = pickedOptionLabel ?? undefined;
    setPendingItem(null);
    setPickedOptionLabel(null);
    setBalance((b) => Math.max(0, b - item.price));
    setPurchasedItems((prev) => [...prev, { id: `${item.id}_${Date.now()}`, name: item.name, detail, price: item.price }]);

    if (item.kind === 'restart_kidara') {
      playLevelClearSound(muted);
      setShowFalisOverlay(true);
      return;
    }

    playConfirmSound(muted);
    setUpsicKey((k) => k + 1);
    setUpsicActive(true);
    if (upsicTimerRef.current !== null) window.clearTimeout(upsicTimerRef.current);
    upsicTimerRef.current = window.setTimeout(() => {
      setUpsicActive(false);
    }, 2800);
  }

  const moodSpeech =
    mood === 'happy'
      ? `Bravo! +${HP_PRIZE_PER_QUESTION} din!`
      : mood === 'angry'
        ? 'Jao ne, pogrešno!'
        : 'Hmm... razmišljam...';

  if (phase === 'MOVIE') {
    return (
      <div className="fixed inset-0 z-40 bg-[#05060A] overflow-hidden">
        {filmReelDone ? (
          <AnimatedMovieScene
            characterConfig={characterConfig}
            playerName={playerName}
            onReplayReel={() => setFilmReelDone(false)}
          />
        ) : (
          <FilmReelIntro onComplete={() => setFilmReelDone(true)} />
        )}
      </div>
    );
  }

  return (
    <section
      key={isShaking ? `shake_${shakeKey}` : 'stable'}
      ref={containerRef}
      onClick={(e) => {
        if (phase === 'PLAYING' && selectedOption === null) {
          spawnWandSparks(e.clientX, e.clientY);
        }
      }}
      className={`hp-wand-cursor relative min-h-screen overflow-hidden bg-gradient-to-b from-[#090B1A] via-[#131533] to-[#1E142D] text-[#F8FAFC] px-4 sm:px-6 py-5 sm:py-6 ${
        isShaking ? 'shop-shake' : ''
      }`}
    >
      {/* Sparse readable UPSIĆĆĆ rain locking purchases while active */}
      {upsicActive && (
        <div
          key={upsicKey}
          aria-live="polite"
          className="fixed inset-0 z-50 pointer-events-auto cursor-wait overflow-hidden bg-[#090B1A]/30 backdrop-blur-[1px]"
        >
          {UPSIC_DROPS.map((d) => (
            <span
              key={d.id}
              style={
                {
                  left: `${d.left}%`,
                  '--up-dur': `${d.dur}s`,
                  '--up-delay': `${d.delay}s`,
                  '--up-rot': `${d.rot}deg`,
                  '--up-drift': `${d.drift}px`,
                } as React.CSSProperties
              }
              className="upsic-rain-item absolute -top-12 font-display text-3xl sm:text-5xl font-black tracking-wider text-[#FDE047] drop-shadow-[0_4px_14px_rgba(244,63,94,0.95)] select-none"
            >
              UPSIĆĆĆ
            </span>
          ))}
        </div>
      )}

      {/* Pink shaking overlay for "Počni ispočetka sa kidarom" */}
      {showFalisOverlay && (
        <div className="fixed inset-0 z-50 bg-gradient-to-b from-[#3B0726]/98 via-[#500724]/98 to-[#240316]/98 backdrop-blur-md flex flex-col items-center justify-center p-6 text-center gap-8">
          <div className="flex items-end justify-center gap-3">
            <SimsAvatarSvg config={characterConfig} mood="happy" className="h-44 sm:h-56 w-auto" />
          </div>
          <h2 className="falis-pink-shake font-display text-5xl sm:text-7xl md:text-8xl font-black tracking-wide text-[#F472B6] drop-shadow-[0_0_32px_rgba(244,114,182,0.85)] leading-tight max-w-4xl">
            FALIŠ I TI MENI POLUPANAC
          </h2>
          <div className="flex items-center gap-2 text-[#FBCFE8]">
            <Heart className="w-6 h-6 fill-[#F472B6] text-[#F472B6] animate-pulse" />
            <Heart className="w-8 h-8 fill-[#EC4899] text-[#EC4899] animate-bounce" />
            <Heart className="w-6 h-6 fill-[#F472B6] text-[#F472B6] animate-pulse" />
          </div>
          <button
            type="button"
            onClick={() => {
              setShowFalisOverlay(false);
              setPhase('CHECKOUT_DONE');
            }}
            className="mt-2 inline-flex items-center gap-2 px-8 py-4 rounded-2xl bg-[#EC4899] hover:bg-[#DB2777] text-white font-display text-2xl font-black shadow-xl cursor-pointer"
          >
            Završi kupovinu
            <ArrowRight className="w-5 h-5" />
          </button>
        </div>
      )}

      {/* Twinkling Hogwarts starry ceiling */}
      <div aria-hidden="true" className="pointer-events-none absolute inset-0 overflow-hidden">
        {stars.map((s) => (
          <span
            key={s.id}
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
            className="hp-star absolute rounded-full bg-[#FEF08A] shadow-[0_0_8px_#FDE047]"
          />
        ))}
        <div className="absolute -top-28 left-1/2 -translate-x-1/2 w-[900px] h-[340px] rounded-full bg-[#F59E0B]/12 blur-3xl" />
        <div className="absolute bottom-0 inset-x-0 h-56 bg-gradient-to-t from-[#2C1A35]/65 to-transparent" />
        {CANDLES.map((c) => (
          <div
            key={c.id}
            style={
              {
                left: `${c.left}%`,
                top: `${c.top}%`,
                '--candle-dur': `${c.dur}s`,
                '--candle-delay': `${c.delay}s`,
              } as React.CSSProperties
            }
            className="hp-candle absolute flex flex-col items-center opacity-80"
          >
            <div className="hp-flame w-2.5 h-4 rounded-full bg-gradient-to-t from-[#F97316] via-[#FACC15] to-[#FFFFFF] shadow-[0_0_16px_6px_rgba(250,204,21,0.55)]" />
            <div className="w-px h-1 bg-[#1F2937]" />
            <div
              style={{ height: `${c.h}px` }}
              className="w-3 rounded-b-sm bg-gradient-to-b from-[#FEF3C7] via-[#FDE68A] to-[#D6D3D1] shadow-[0_0_10px_rgba(254,243,199,0.28)]"
            />
          </div>
        ))}
      </div>

      {/* Golden click sparks from wand cursor */}
      <div aria-hidden="true" className="pointer-events-none absolute inset-0 overflow-hidden z-40">
        {sparks.map((sp) => (
          <span
            key={sp.id}
            style={
              {
                left: `${sp.x}px`,
                top: `${sp.y}px`,
                backgroundColor: sp.color,
                '--sp-x': `${sp.dx}px`,
                '--sp-y': `${sp.dy}px`,
              } as React.CSSProperties
            }
            className="hp-sparkle absolute w-2 h-2 rounded-full shadow-[0_0_8px_#FDE047]"
          />
        ))}
      </div>

      <div className="relative z-10 max-w-6xl mx-auto space-y-5">
        {/* Top bar */}
        <header className="flex flex-wrap items-center justify-between gap-3 pb-3 border-b border-[#FACC15]/25">
          <div className="flex items-center gap-2">
            <div className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#2A1B3D]/85 border border-[#FACC15]/35">
              <Sparkles className="w-3.5 h-3.5 text-[#FACC15]" />
              <span className="font-display text-lg font-bold tracking-wider text-[#FDE68A]">
                Harry Potter Milioner
              </span>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <div className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-[#422006]/85 border border-[#FACC15]/60 font-mono text-sm font-bold text-[#FDE047] shadow-[0_0_20px_rgba(250,204,21,0.18)]">
              <Coins className="w-4 h-4 text-[#FACC15]" />
              {(phase === 'SHOP' || phase === 'CHECKOUT_DONE' ? balance : earnedDinars).toLocaleString('sr-RS')} din
            </div>

            <button
              type="button"
              onClick={onOpenCreator}
              aria-label="Ključić"
              className="p-2 rounded-lg bg-[#1B1E42]/85 hover:bg-[#272B59] border border-[#FACC15]/25 text-[#FDE68A]"
            >
              <KeyRound className="w-4 h-4" />
            </button>

            <button
              type="button"
              onClick={onToggleMute}
              aria-label={muted ? 'Uključi zvuk' : 'Isključi zvuk'}
              className="p-2 rounded-lg bg-[#1B1E42]/85 hover:bg-[#272B59] border border-[#FACC15]/25 text-[#FDE68A]"
            >
              {muted ? <VolumeX className="w-4 h-4" /> : <Volume2 className="w-4 h-4" />}
            </button>
          </div>
        </header>

        {/* INTRO SLIDE */}
        {phase === 'INTRO' && (
          <div className="rounded-3xl border-2 border-[#FACC15]/50 bg-[#0F1230]/82 backdrop-blur-md p-6 sm:p-10 text-center space-y-6 shadow-[0_28px_80px_rgba(0,0,0,0.68)]">
            <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-[#451A03]/80 border border-[#FACC15]/55 text-xs font-bold uppercase tracking-[0.18em] text-[#FDE68A]">
              <Sparkles className="w-3.5 h-3.5" />
              Čarobni kviz · 10 nasumičnih pitanja
            </div>

            <h1 className="font-display text-5xl sm:text-7xl font-extrabold text-[#FDE047] drop-shadow-[0_6px_22px_rgba(250,204,21,0.35)] leading-none">
              Harry Potter Milioner
            </h1>

            <p className="text-sm sm:text-base text-[#E2E8F0] max-w-xl mx-auto">
              Klikći odgovore čarobnim štapićem! Svaki tačan odgovor donosi{' '}
              <strong className="text-[#FDE047]">{HP_PRIZE_PER_QUESTION} dinara</strong>, a na kraju
              sa skupljenim parama ideš pravo u <strong className="text-[#FDE047]">Prodavnicu</strong>.
            </p>

            <div className="flex items-end justify-center gap-2 sm:gap-5 pt-2 flex-wrap">
              <div className="flex flex-col items-center">
                <HarryPotterCrewSvg id="harry" mood="happy" className="h-28 sm:h-36 w-auto" />
                <span className="text-[11px] font-bold text-[#FDE68A] mt-1">Harry Potter</span>
              </div>
              <div className="flex flex-col items-center">
                <HarryPotterCrewSvg id="hermione" mood="happy" className="h-28 sm:h-36 w-auto" />
                <span className="text-[11px] font-bold text-[#FDE68A] mt-1">Hermiona</span>
              </div>
              <div className="flex flex-col items-center mx-1">
                <span className="mb-1 px-3 py-0.5 rounded-full bg-[#451A03] border border-[#FACC15] text-xs font-bold text-[#FDE047]">
                  {displayName}
                </span>
                <SimsAvatarSvg
                  config={characterConfig}
                  mood="happy"
                  className="h-44 sm:h-52 w-auto drop-shadow-[0_12px_28px_rgba(250,204,21,0.32)]"
                />
              </div>
              <div className="flex flex-col items-center">
                <HarryPotterCrewSvg id="ron" mood="happy" className="h-28 sm:h-36 w-auto" />
                <span className="text-[11px] font-bold text-[#FDE68A] mt-1">Ron</span>
              </div>
              <div className="flex flex-col items-center">
                <HarryPotterCrewSvg id="dumbledore" mood="neutral" className="h-28 sm:h-36 w-auto" />
                <span className="text-[11px] font-bold text-[#FDE68A] mt-1">Dambldor</span>
              </div>
            </div>

            <button
              type="button"
              onClick={() => {
                playConfirmSound(muted);
                setPhase('PLAYING');
              }}
              className="inline-flex items-center justify-center gap-2.5 px-10 py-4 rounded-2xl bg-gradient-to-b from-[#FDE047] to-[#D97706] border-b-4 border-[#92400E] text-[#1E102E] font-display text-2xl font-black tracking-wide shadow-[0_14px_34px_rgba(245,158,11,0.35)] hover:brightness-105"
            >
              <Sparkles className="w-5 h-5" />
              Započni kviz
            </button>
          </div>
        )}

        {/* PLAYING QUIZ */}
        {phase === 'PLAYING' && (
          <div className="grid grid-cols-1 lg:grid-cols-[1fr_220px] gap-5 items-start">
            <div className="space-y-4">
              <div className="relative rounded-3xl border-2 border-[#FACC15]/45 bg-gradient-to-b from-[#161942]/88 to-[#1F1336]/92 px-3 sm:px-6 pt-5 pb-3 overflow-hidden shadow-[0_20px_50px_rgba(0,0,0,0.55)]">
                {lastFloatGain && (
                  <div
                    className={`absolute top-3 right-3 px-3.5 py-1.5 rounded-full text-xs sm:text-sm font-black border shadow-lg ${
                      mood === 'happy'
                        ? 'bg-[#14532D] border-[#4ADE80] text-[#BBF7D0]'
                        : 'bg-[#7F1D1D] border-[#F87171] text-[#FECACA]'
                    }`}
                  >
                    {mood === 'happy' ? lastFloatGain : 'Pogrešan odgovor!'}
                  </div>
                )}

                <div className="flex items-end justify-between sm:justify-center gap-1 sm:gap-5">
                  <div className="flex flex-col items-center">
                    <HarryPotterCrewSvg id="harry" mood={mood} className="h-20 sm:h-32 w-auto" />
                    <span className="text-[10px] sm:text-[11px] font-semibold text-[#FDE68A]/90">Harry Potter</span>
                  </div>
                  <div className="hidden sm:flex flex-col items-center">
                    <HarryPotterCrewSvg id="hermione" mood={mood} className="h-28 w-auto" />
                    <span className="text-[11px] font-semibold text-[#FDE68A]/90">Hermiona</span>
                  </div>
                  <div className="flex flex-col items-center mx-1">
                    <div
                      className={`mb-1 px-3 py-1 rounded-2xl border text-[11px] sm:text-xs font-bold shadow-md transition-colors ${
                        mood === 'happy'
                          ? 'bg-[#14532D] border-[#4ADE80] text-[#DCFCE7]'
                          : mood === 'angry'
                            ? 'bg-[#7F1D1D] border-[#F87171] text-[#FEE2E2]'
                            : 'bg-[#1E1B4B] border-[#FACC15]/70 text-[#FEF3C7]'
                      }`}
                    >
                      {moodSpeech}
                    </div>
                    <SimsAvatarSvg
                      config={characterConfig}
                      mood={mood}
                      className={`h-36 sm:h-48 w-auto transition-transform duration-300 ${
                        mood === 'happy'
                          ? 'scale-105 drop-shadow-[0_10px_28px_rgba(74,222,128,0.45)]'
                          : mood === 'angry'
                            ? 'drop-shadow-[0_10px_26px_rgba(248,113,113,0.5)]'
                            : 'drop-shadow-[0_12px_26px_rgba(0,0,0,0.65)]'
                      }`}
                    />
                    <span className="mt-0.5 px-2.5 py-0.5 rounded-full bg-[#451A03]/90 border border-[#FACC15]/60 text-[11px] font-bold text-[#FDE047]">
                      {displayName}
                    </span>
                  </div>
                  <div className="hidden sm:flex flex-col items-center">
                    <HarryPotterCrewSvg id="ron" mood={mood} className="h-28 w-auto" />
                    <span className="text-[11px] font-semibold text-[#FDE68A]/90">Ron</span>
                  </div>
                  <div className="flex flex-col items-center">
                    <HarryPotterCrewSvg id="dumbledore" mood={mood} className="h-20 sm:h-32 w-auto" />
                    <span className="text-[10px] sm:text-[11px] font-semibold text-[#FDE68A]/90">Dambldor</span>
                  </div>
                </div>
              </div>

              <div className="rounded-2xl border-2 border-[#FACC15]/70 bg-gradient-to-b from-[#0E173B] to-[#080C24] px-5 sm:px-8 py-5 text-center shadow-[0_12px_36px_rgba(0,0,0,0.6)]">
                <div className="text-xs font-bold uppercase tracking-[0.18em] text-[#FDE68A]/85 mb-2">
                  Pitanje {questionIdx + 1} / {questions.length} · Vredi {HP_PRIZE_PER_QUESTION} din
                </div>
                <h2 className="text-lg sm:text-2xl font-bold text-white leading-snug">
                  {currentQuestion.question}
                </h2>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {currentQuestion.options.map((opt, idx) => {
                  const isAnswered = selectedOption !== null;
                  const isPicked = selectedOption === idx;
                  const isRight = idx === currentQuestion.correctIndex;

                  let styleClasses =
                    'bg-gradient-to-b from-[#131F4E] to-[#0B1130] border-[#FACC15]/55 hover:border-[#FDE047] hover:from-[#1D2D6E] hover:to-[#131C4A] text-white';

                  if (isAnswered) {
                    if (isRight) {
                      styleClasses =
                        'bg-gradient-to-b from-[#16A34A] to-[#15803D] border-[#86EFAC] text-white shadow-[0_0_24px_rgba(74,222,128,0.45)]';
                    } else if (isPicked && !isRight) {
                      styleClasses =
                        'bg-gradient-to-b from-[#DC2626] to-[#991B1B] border-[#FCA5A5] text-white shadow-[0_0_24px_rgba(248,113,113,0.45)]';
                    } else {
                      styleClasses =
                        'bg-[#0B0F26]/70 border-[#334155] text-[#94A3B8] opacity-75';
                    }
                  }

                  return (
                    <button
                      key={opt}
                      type="button"
                      disabled={isAnswered}
                      onClick={(e) => handleSelectOption(idx, e)}
                      className={`group flex items-center gap-3.5 px-5 py-4 rounded-2xl border-2 text-left font-semibold text-sm sm:text-base transition-all ${styleClasses}`}
                    >
                      <span
                        className={`w-8 h-8 rounded-full flex items-center justify-center font-mono font-black text-sm shrink-0 border ${
                          isAnswered && isRight
                            ? 'bg-[#DCFCE7] border-[#166534] text-[#14532D]'
                            : isAnswered && isPicked && !isRight
                              ? 'bg-[#FEE2E2] border-[#991B1B] text-[#7F1D1D]'
                              : 'bg-[#451A03] border-[#FACC15] text-[#FDE047]'
                        }`}
                      >
                        {OPTION_LETTERS[idx]}
                      </span>
                      <span className="leading-snug">{opt}</span>
                    </button>
                  );
                })}
              </div>

              {selectedOption !== null && (
                <div className="flex justify-center pt-1 screen-enter">
                  <button
                    type="button"
                    onClick={handleNextQuestion}
                    className="inline-flex items-center gap-2 px-8 py-3.5 rounded-2xl bg-gradient-to-b from-[#FDE047] to-[#D97706] border-b-4 border-[#92400E] text-[#1E102E] font-display text-2xl font-black tracking-wide shadow-xl hover:brightness-105"
                  >
                    {questionIdx + 1 >= questions.length ? (
                      <>
                        <ShoppingBag className="w-5 h-5" />
                        Idi u prodavnicu
                      </>
                    ) : (
                      <>
                        Sledeće pitanje
                        <ArrowRight className="w-5 h-5" />
                      </>
                    )}
                  </button>
                </div>
              )}
            </div>

            <aside className="rounded-2xl border-2 border-[#FACC15]/40 bg-[#0A0D26]/88 p-3.5 shadow-xl">
              <div className="text-center text-[11px] font-bold uppercase tracking-[0.16em] text-[#FDE68A] pb-2 mb-2 border-b border-[#FACC15]/25">
                Nagrada ({HP_PRIZE_PER_QUESTION} din / pitanje)
              </div>
              <div className="flex flex-col-reverse gap-1">
                {questions.map((q, idx) => {
                  const isCurrent = idx === questionIdx;
                  const isPast = idx < questionIdx;
                  const totalAtStep = (idx + 1) * HP_PRIZE_PER_QUESTION;
                  return (
                    <div
                      key={q.id}
                      className={`flex items-center justify-between px-3 py-1.5 rounded-lg text-xs font-mono font-bold transition-colors ${
                        isCurrent
                          ? 'bg-[#FACC15] text-[#1E102E] shadow-md'
                          : isPast
                            ? 'bg-[#14532D]/60 text-[#86EFAC]'
                            : 'text-[#CBD5E1]/75'
                      }`}
                    >
                      <span>{idx + 1}.</span>
                      <span>{totalAtStep.toLocaleString('sr-RS')} din</span>
                    </div>
                  );
                })}
              </div>
            </aside>
          </div>
        )}

        {/* FINAL SLIDE: PRODAVNICA */}
        {phase === 'SHOP' && (
          <div className="rounded-3xl border-2 border-[#FACC15]/60 bg-gradient-to-b from-[#111538]/94 to-[#1D1230]/96 p-5 sm:p-8 shadow-[0_26px_70px_rgba(0,0,0,0.72)] space-y-6 screen-enter">
            {/* PRODAVNICA Header */}
            <div className="text-center space-y-3 border-b border-[#FACC15]/25 pb-6">
              {earnedDinars === maxDinars && (
                <div className="max-w-3xl mx-auto px-4 py-2.5 rounded-2xl bg-gradient-to-r from-[#831843]/90 via-[#9D174D]/95 to-[#831843]/90 border-2 border-[#FDE047] text-sm sm:text-lg font-black tracking-wide text-[#FEF08A] shadow-[0_0_24px_rgba(244,114,182,0.45)]">
                  NE TRIPUJ SE DA ZNAŠ NEŠTO OVO JE TVOJA KATEGORIJA
                </div>
              )}

              <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-[#451A03]/90 border border-[#FACC15]/60 text-xs font-bold uppercase tracking-[0.2em] text-[#FDE68A]">
                <ShoppingBag className="w-4 h-4" />
                Kraj kviza · {correctCount}/{questions.length} tačnih
              </div>

              <h1 className="font-display text-6xl sm:text-8xl font-black tracking-wide text-[#FDE047] drop-shadow-[0_8px_28px_rgba(250,204,21,0.35)] leading-none">
                PRODAVNICA
              </h1>

              <div className="inline-flex items-center gap-2.5 px-6 py-2.5 rounded-2xl bg-[#422006]/90 border-2 border-[#FACC15] font-mono text-lg sm:text-2xl font-black text-[#FDE047] shadow-[0_0_28px_rgba(250,204,21,0.22)]">
                <Coins className="w-6 h-6 text-[#FACC15]" />
                Stanje: {balance.toLocaleString('sr-RS')} din
              </div>
              {earnedDinars === maxDinars && highlightKidara && teaseCount <= 2 && (
                <p className="text-xs sm:text-sm font-bold text-[#FEF08A] animate-pulse">
                  Psst... pogledaj poslednju karticu za 2.000 din!
                </p>
              )}
            </div>

            {/* 10 Shop Items Grid */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 max-w-6xl mx-auto">
              {HP_SHOP_ITEMS.map((item) => {
                const canAfford = balance >= item.price;
                const isKidara = item.kind === 'restart_kidara';
                const glowGold = isKidara && highlightKidara;
                return (
                  <button
                    key={item.id}
                    ref={isKidara ? kidaraCardRef : undefined}
                    type="button"
                    disabled={upsicActive}
                    onClick={() => handleShopItemClick(item)}
                    className={`text-left rounded-2xl border-2 p-4 flex flex-col justify-between gap-3 transition-all ${
                      glowGold
                        ? 'gold-card-pulse bg-gradient-to-b from-[#451A03] to-[#500724] border-[#FEF08A]'
                        : canAfford
                          ? isKidara
                            ? 'bg-gradient-to-b from-[#3B0726]/95 to-[#1F0722]/95 border-[#F472B6]/80 hover:border-[#FEF08A] hover:-translate-y-0.5 shadow-lg'
                            : 'bg-[#0C0F29]/90 border-[#FACC15]/45 hover:border-[#FDE047] hover:-translate-y-0.5 shadow-md'
                          : 'bg-[#0B0F26]/55 border-[#334155]/70 opacity-60'
                    }`}
                  >
                    <div className="space-y-3 w-full">
                      <ShopItemPreview item={item} characterConfig={characterConfig} />
                      <div>
                        <h3
                          className={`font-display text-2xl font-bold leading-tight ${
                            isKidara ? 'text-[#FBCFE8]' : 'text-[#FDE68A]'
                          }`}
                        >
                          {item.name}
                        </h3>
                        <p className="text-xs text-[#CBD5E1] mt-1 leading-relaxed">
                          {item.description}
                        </p>
                      </div>
                    </div>

                    <div className="flex items-center justify-between pt-2.5 border-t border-[#FACC15]/20 w-full">
                      <span className="font-mono text-base font-black text-[#FDE047]">
                        {item.price.toLocaleString('sr-RS')} din
                      </span>
                      <span
                        className={`text-xs font-extrabold px-2.5 py-1 rounded-full ${
                          canAfford
                            ? isKidara
                              ? 'bg-[#EC4899]/30 text-[#FBCFE8] border border-[#F472B6]/60'
                              : 'bg-[#14532D]/80 text-[#86EFAC] border border-[#4ADE80]/40'
                            : 'bg-[#1E293B] text-[#94A3B8]'
                        }`}
                      >
                        {canAfford ? 'Klikni' : 'Fali para'}
                      </span>
                    </div>
                  </button>
                );
              })}
            </div>

            {/* Purchased bag summary */}
            {purchasedItems.length > 0 && (
              <div className="rounded-2xl border border-[#4ADE80]/40 bg-[#052E16]/45 p-4 max-w-4xl mx-auto space-y-2.5">
                <div className="text-xs font-black uppercase tracking-[0.16em] text-[#86EFAC] flex items-center gap-1.5">
                  <Check className="w-4 h-4" />
                  Kupljeno ({purchasedItems.length})
                </div>
                <div className="flex flex-wrap gap-2">
                  {purchasedItems.map((p) => (
                    <span
                      key={p.id}
                      className="px-3 py-1 rounded-full bg-[#14532D]/90 border border-[#4ADE80]/50 text-xs font-bold text-[#DCFCE7]"
                    >
                      {p.name}
                      {p.detail ? ` (${p.detail})` : ''} · {p.price} din
                    </span>
                  ))}
                </div>
              </div>
            )}

            {/* Footer actions */}
            <div className="flex flex-col sm:flex-row gap-3 justify-center pt-2">
              {purchasedItems.length > 0 && (
                <button
                  type="button"
                  onClick={() => {
                    playConfirmSound(muted);
                    setPhase('CHECKOUT_DONE');
                    window.scrollTo({ top: 0, behavior: 'smooth' });
                  }}
                  className="inline-flex items-center justify-center gap-2 px-8 py-3.5 rounded-xl bg-gradient-to-b from-[#4ADE80] to-[#16A34A] border-b-4 border-[#166534] text-[#052E16] font-display text-2xl font-black shadow-xl hover:brightness-105"
                >
                  Završi kupovinu
                  <ArrowRight className="w-5 h-5" />
                </button>
              )}
              <button
                type="button"
                onClick={handleRestartQuiz}
                className="inline-flex items-center justify-center gap-2 px-6 py-3 rounded-xl bg-gradient-to-b from-[#FDE047] to-[#D97706] border-b-2 border-[#92400E] text-[#1E102E] font-bold"
              >
                <RotateCcw className="w-4 h-4" />
                Igraj kviz ponovo
              </button>
              <button
                type="button"
                onClick={onBackToStart}
                className="inline-flex items-center justify-center gap-2 px-6 py-3 rounded-xl bg-[#1E293B] hover:bg-[#334155] border border-[#FACC15]/30 text-white font-bold"
              >
                Nazad na početak
              </button>
            </div>
          </div>
        )}

        {/* CHECKOUT SUMMARY SLIDE */}
        {phase === 'CHECKOUT_DONE' && (
          <div className="rounded-3xl border-2 border-[#FACC15]/60 bg-gradient-to-b from-[#111538]/95 to-[#1D1230]/96 p-8 sm:p-12 text-center space-y-6 shadow-[0_26px_70px_rgba(0,0,0,0.72)] screen-enter max-w-3xl mx-auto">
            <SimsAvatarSvg config={characterConfig} mood="happy" className="h-44 w-auto mx-auto" />
            <h2 className="font-display text-5xl sm:text-6xl font-black text-[#FDE047] leading-none">
              Kupovina završena!
            </h2>
            <p className="text-sm sm:text-base text-[#E2E8F0]">
              Tvoje izabrane stvari su spakovane. Preostalo stanje:{' '}
              <strong className="text-[#FDE047] font-mono">{balance.toLocaleString('sr-RS')} din</strong>.
            </p>
            <div className="space-y-2 text-left max-w-lg mx-auto">
              {purchasedItems.map((p) => (
                <div
                  key={p.id}
                  className="flex items-center justify-between gap-3 px-4 py-2.5 rounded-xl bg-[#0C0F29]/85 border border-[#FACC15]/35 text-sm"
                >
                  <div>
                    <span className="font-bold text-white">{p.name}</span>
                    {p.detail && (
                      <span className="block text-xs text-[#FDE68A]">{p.detail}</span>
                    )}
                  </div>
                  <span className="font-mono font-bold text-[#FDE047] shrink-0">{p.price} din</span>
                </div>
              ))}
            </div>
            <div className="flex flex-wrap gap-3 justify-center pt-2">
              <button
                type="button"
                onClick={() => {
                  playConfirmSound(muted);
                  setFilmReelDone(false);
                  setPhase('MOVIE');
                  window.scrollTo({ top: 0, behavior: 'smooth' });
                }}
                className="inline-flex items-center gap-2 px-8 py-4 rounded-2xl bg-gradient-to-b from-[#F472B6] to-[#DB2777] border-b-4 border-[#9D174D] text-white font-display text-2xl font-black shadow-xl hover:brightness-105 cursor-pointer"
              >
                <Film className="w-5 h-5" />
                Pogledaj me
                <ArrowRight className="w-5 h-5" />
              </button>
              <button
                type="button"
                onClick={() => setPhase('SHOP')}
                className="px-6 py-3 rounded-xl bg-[#1E293B] hover:bg-[#334155] border border-[#FACC15]/35 text-white font-bold cursor-pointer"
              >
                Nazad u prodavnicu
              </button>
              <button
                type="button"
                onClick={handleRestartQuiz}
                className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-gradient-to-b from-[#FDE047] to-[#D97706] border-b-2 border-[#92400E] text-[#1E102E] font-bold cursor-pointer"
              >
                <RotateCcw className="w-4 h-4" />
                Igraj kviz ponovo
              </button>
            </div>
          </div>
        )}

      </div>

      {/* Purchase confirmation modal with option pickers & exact "Kupi" / "Ne" buttons */}
      {pendingItem && (
        <div className="fixed inset-0 z-50 bg-[#050712]/85 backdrop-blur-sm flex items-center justify-center p-4 overflow-y-auto">
          <div className="w-full max-w-xl rounded-3xl border-2 border-[#FACC15]/70 bg-gradient-to-b from-[#13183F] to-[#1D1230] p-5 sm:p-7 space-y-5 shadow-[0_28px_80px_rgba(0,0,0,0.85)]">
            <div className="text-center space-y-1.5">
              <span className="inline-block px-3 py-1 rounded-full bg-[#451A03] border border-[#FACC15]/50 font-mono text-xs font-bold text-[#FDE047]">
                {pendingItem.price.toLocaleString('sr-RS')} din
              </span>
              <h3 className="font-display text-3xl sm:text-4xl font-black text-white leading-tight">
                {pendingItem.name}
              </h3>
              <p className="text-xs sm:text-sm text-[#CBD5E1]">{pendingItem.description}</p>
            </div>

            {pendingItem.kind === 'djalovici' && (
              <ShopItemPreview item={pendingItem} characterConfig={characterConfig} />
            )}

            {/* Red Bull flavor picker with sparkling Lubenica */}
            {pendingItem.optionPicker === 'red_bull' && (
              <div className="space-y-2.5">
                <div className="text-xs font-bold uppercase tracking-wider text-[#FDE68A] text-center">
                  Izaberi ukus Red Bulla
                </div>
                <div className="grid grid-cols-2 gap-2.5">
                  {RED_BULL_FLAVORS.map((flavor) => {
                    const selected = pickedOptionLabel === flavor.name;
                    return (
                      <button
                        key={flavor.id}
                        type="button"
                        onClick={() => setPickedOptionLabel(flavor.name)}
                        className={`relative rounded-xl border-2 p-3 text-left transition-all ${
                          flavor.sparkle ? 'rb-watermelon-shimmer' : ''
                        } ${
                          selected
                            ? 'border-[#FEF08A] bg-white/15 scale-[1.02]'
                            : 'border-white/20 bg-[#0B0F26]/80 hover:border-white/50'
                        }`}
                        style={{
                          backgroundImage: flavor.sparkle
                            ? `linear-gradient(135deg, ${flavor.color}DD, #881337CC, #166534AA)`
                            : undefined,
                        }}
                      >
                        <div className="flex items-center justify-between gap-2">
                          <span className="font-bold text-sm text-white flex items-center gap-1.5">
                            <span
                              className="w-3 h-3 rounded-full inline-block shrink-0 border border-white/60"
                              style={{ backgroundColor: flavor.color }}
                            />
                            {flavor.name}
                          </span>
                          {flavor.sparkle && (
                            <Sparkles className="w-4 h-4 text-[#FEF08A] shrink-0 animate-pulse" />
                          )}
                        </div>
                        {flavor.sparkle && (
                          <span className="block text-[10px] font-black text-[#FEF08A] mt-0.5">
                            Tvoj omiljeni ukus!
                          </span>
                        )}
                      </button>
                    );
                  })}
                </div>
              </div>
            )}

            {/* 10 destination options for Putovanje sa CICI */}
            {pendingItem.optionPicker === 'cici_trip' && (
              <div className="space-y-2">
                <div className="text-xs font-bold uppercase tracking-wider text-[#FDE68A] text-center">
                  Izaberi destinaciju (10 opcija)
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 max-h-64 overflow-y-auto pr-1">
                  {CICI_TRIPS.map((trip) => {
                    const selected = pickedOptionLabel === trip.name;
                    return (
                      <button
                        key={trip.id}
                        type="button"
                        onClick={() => setPickedOptionLabel(trip.name)}
                        className={`rounded-xl border-2 px-3 py-2.5 text-left transition-all ${
                          selected
                            ? 'border-[#FDE047] bg-[#065F46]/70 text-white'
                            : 'border-white/15 bg-[#0B0F26]/80 hover:border-[#FACC15]/50 text-[#E2E8F0]'
                        }`}
                      >
                        <div className="flex items-center justify-between gap-2">
                          <span className="text-sm font-bold">{trip.name}</span>
                          {trip.badge && (
                            <span className="text-[9px] font-black px-1.5 py-0.5 rounded bg-[#FACC15]/20 text-[#FDE047]">
                              {trip.badge}
                            </span>
                          )}
                        </div>
                        <span className="block text-[10px] text-[#CBD5E1] mt-0.5">
                          {trip.detail}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>
            )}

            {/* 10 boot style options for Čizmice */}
            {pendingItem.optionPicker === 'boots' && (
              <div className="space-y-2">
                <div className="text-xs font-bold uppercase tracking-wider text-[#FDE68A] text-center">
                  Izaberi model čizmica (10 opcija)
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 max-h-64 overflow-y-auto pr-1">
                  {SHOP_BOOT_STYLES.map((boot) => {
                    const selected = pickedOptionLabel === boot.name;
                    return (
                      <button
                        key={boot.id}
                        type="button"
                        onClick={() => setPickedOptionLabel(boot.name)}
                        className={`rounded-xl border-2 px-3 py-2.5 text-left transition-all ${
                          selected
                            ? 'border-[#FDE047] bg-[#78350F]/75 text-white'
                            : 'border-white/15 bg-[#0B0F26]/80 hover:border-[#FACC15]/50 text-[#E2E8F0]'
                        }`}
                      >
                        <div className="flex items-center justify-between gap-2">
                          <span className="text-sm font-bold">{boot.name}</span>
                          {boot.badge && (
                            <span className="text-[9px] font-black px-1.5 py-0.5 rounded bg-[#FACC15]/20 text-[#FDE047]">
                              {boot.badge}
                            </span>
                          )}
                        </div>
                        <span className="block text-[10px] text-[#CBD5E1] mt-0.5">
                          {boot.detail}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>
            )}

            {/* ONLY "Kupi" or "Ne" buttons */}
            <div className="grid grid-cols-2 gap-3 pt-2">
              <button
                type="button"
                disabled={Boolean(pendingItem.optionPicker && !pickedOptionLabel)}
                onClick={handleConfirmPurchase}
                className="py-3.5 px-5 rounded-xl bg-gradient-to-b from-[#4ADE80] to-[#16A34A] border-b-4 border-[#166534] text-[#052E16] font-display text-2xl font-black disabled:opacity-45 disabled:cursor-not-allowed"
              >
                Kupi
              </button>
              <button
                type="button"
                onClick={() => {
                  setPendingItem(null);
                  setPickedOptionLabel(null);
                }}
                className="py-3.5 px-5 rounded-xl bg-[#7F1D1D] hover:bg-[#991B1B] border-b-4 border-[#450A0A] text-white font-display text-2xl font-black"
              >
                Ne
              </button>
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
