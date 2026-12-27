import { useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  Delete,
  KeyRound,
  RotateCcw,
  Timer,
  Trophy,
  Volume2,
  VolumeX,
  XCircle,
} from 'lucide-react';
import { Driver } from '../data/gameData';
import { CharacterConfig } from '../data/characterData';
import {
  ELEVEN_LETTER_WORDS,
  HER_SKOCKO_SECRET,
  SKOCKO_SYMBOLS,
  SONE_SLAGALICA_WORD,
  SkockoSymbolId,
  buildLetterRack,
  evaluateSkocko,
  isValidSlagalicaWord,
  normalizeSerbianWord,
  pickTwoExtraLetters,
  safeEvalExpression,
} from '../data/slagalicaData';
import { SimsAvatarSvg } from './SimsAvatarSvg';
import {
  playConfirmSound,
  playFinishFanfare,
  playLevelClearSound,
  playSelectSound,
  playTrapSound,
} from '../utils/sound';
import { getEffectiveMusicVolume, subscribeGlobalMusicVolume } from '../utils/volumeBus';

const SLAGALICA_THEME_URL =
  '/assets/aistudio/TV_Slagalica_-__pica__2018-___eHUEZshFNrI__fe2f7e83.mp3';
const LUZER_SONG_URL =
  '/assets/aistudio/KATARINA_ZIVKOVIC_-_MOJA_PRAVILA__OFFICIAL_VIDEO___Album_KURTIZANA___BReBdi3K93k__fcd0d054.mp3';
const LUZER_START_SEC = 48;
const LUZER_END_SEC = 64;

interface ThirdGameScreenProps {
  selectedDriver: Driver;
  playerName: string;
  characterConfig: CharacterConfig;
  muted: boolean;
  outcome: 'sone' | 'grinder' | 'clean' | null;
  onBackToRageGame: () => void;
  onBackToRace: () => void;
  onNextGame: () => void;
  onOpenCreator: () => void;
  onToggleMute: () => void;
}

type SlagalicaStage =
  | 'INTRO'
  | 'SLAGALICA_SONE'
  | 'SLAGALICA_HER'
  | 'MOJ_BROJ_SONE'
  | 'MOJ_BROJ_HER'
  | 'SKOCKO_SONE'
  | 'SKOCKO_HER'
  | 'LUZER_RAIN'
  | 'SUMMARY';

interface SkockoRow {
  guess: SkockoSymbolId[];
  exact: number;
  misplaced: number;
}

interface RainDrop {
  id: number;
  leftPct: number;
  delay: number;
  dur: number;
  rot: number;
  drift: number;
  sizeClass: string;
}

const STAGE_ORDER: SlagalicaStage[] = [
  'SLAGALICA_SONE',
  'SLAGALICA_HER',
  'MOJ_BROJ_SONE',
  'MOJ_BROJ_HER',
  'SKOCKO_SONE',
  'SKOCKO_HER',
];

const SPIN_LETTERS = 'ABCDEFGHIJKLMNOPRSTUVZ';

function formatClock(sec: number): string {
  const s = Math.max(0, Math.floor(sec));
  return `0:${String(s).padStart(2, '0')}`;
}

function SkockoIcon({ id, className = 'w-7 h-7' }: { id: SkockoSymbolId; className?: string }) {
  if (id === 'skocko') {
    return (
      <svg viewBox="0 0 48 48" className={className} aria-label="Skočko">
        {/* Classic Slagalica Skočko jester cap (left blue horn, right red horn) */}
        <path
          d="M24 18 C17 10 9 7 4 12 C9 13 12 18 14 24 Z"
          fill="#1D4ED8"
          stroke="#0F172A"
          strokeWidth="2"
          strokeLinejoin="round"
        />
        <path
          d="M24 18 C31 10 39 7 44 12 C39 13 36 18 34 24 Z"
          fill="#DC2626"
          stroke="#0F172A"
          strokeWidth="2"
          strokeLinejoin="round"
        />
        <circle cx="4.5" cy="12" r="3" fill="#FACC15" stroke="#0F172A" strokeWidth="1.5" />
        <circle cx="43.5" cy="12" r="3" fill="#FACC15" stroke="#0F172A" strokeWidth="1.5" />
        {/* Round playful mascot face */}
        <circle cx="24" cy="27" r="14.5" fill="#FDE047" stroke="#0F172A" strokeWidth="2.2" />
        {/* Center jester band */}
        <path d="M13 18 Q24 12 35 18 L34 21 Q24 16 14 21 Z" fill="#1E3A8A" stroke="#0F172A" strokeWidth="1.4" />
        {/* Expressive classic eyes */}
        <ellipse cx="18.5" cy="25.5" rx="3.4" ry="4" fill="#FFFFFF" stroke="#0F172A" strokeWidth="1.5" />
        <ellipse cx="29.5" cy="25.5" rx="3.4" ry="4" fill="#FFFFFF" stroke="#0F172A" strokeWidth="1.5" />
        <circle cx="19" cy="26" r="1.8" fill="#0F172A" />
        <circle cx="29" cy="26" r="1.8" fill="#0F172A" />
        {/* Cute red round nose */}
        <circle cx="24" cy="30" r="2.1" fill="#E11D48" stroke="#0F172A" strokeWidth="1.2" />
        {/* Rosy cheeks */}
        <ellipse cx="14" cy="31" rx="2.6" ry="1.6" fill="#FB7185" opacity="0.65" />
        <ellipse cx="34" cy="31" rx="2.6" ry="1.6" fill="#FB7185" opacity="0.65" />
        {/* Wide happy Slagalica grin */}
        <path
          d="M16.5 33.5 Q24 41.5 31.5 33.5 Z"
          fill="#FFFFFF"
          stroke="#0F172A"
          strokeWidth="1.8"
          strokeLinejoin="round"
        />
      </svg>
    );
  }
  if (id === 'herc') {
    return (
      <svg viewBox="0 0 40 40" className={className} aria-label="Srce">
        <path
          d="M20 34 C9 26 5 19 5 13 C5 8 9 5 13.5 5 C16.5 5 19 6.8 20 9.4 C21 6.8 23.5 5 26.5 5 C31 5 35 8 35 13 C35 19 31 26 20 34 Z"
          fill="#E11D48"
          stroke="#881337"
          strokeWidth="2"
          strokeLinejoin="round"
        />
        <ellipse cx="13" cy="12" rx="2.8" ry="1.8" transform="rotate(-28 13 12)" fill="#FDA4AF" opacity="0.7" />
      </svg>
    );
  }
  if (id === 'karo') {
    return (
      <svg viewBox="0 0 40 40" className={className} aria-label="Karo">
        <polygon
          points="20,4 34,20 20,36 6,20"
          fill="#DC2626"
          stroke="#7F1D1D"
          strokeWidth="2"
          strokeLinejoin="round"
        />
      </svg>
    );
  }
  if (id === 'tref') {
    return (
      <svg viewBox="0 0 40 40" className={className} aria-label="Tref">
        <circle cx="20" cy="12" r="7" fill="#111827" />
        <circle cx="12.5" cy="21" r="7" fill="#111827" />
        <circle cx="27.5" cy="21" r="7" fill="#111827" />
        <path d="M18 22 L15 35 L25 35 L22 22 Z" fill="#111827" />
      </svg>
    );
  }
  if (id === 'pik') {
    return (
      <svg viewBox="0 0 40 40" className={className} aria-label="Pik">
        <path
          d="M20 4 C20 4 6 16 6 23 C6 28 10 31 14 31 C16.5 31 18.2 29.8 19.2 28 L16.5 36 L23.5 36 L20.8 28 C21.8 29.8 23.5 31 26 31 C30 31 34 28 34 23 C34 16 20 4 20 4 Z"
          fill="#111827"
        />
      </svg>
    );
  }
  // zvezda
  return (
    <svg viewBox="0 0 40 40" className={className} aria-label="Zvezda">
      <polygon
        points="20,3 25.1,13.6 36.8,15.2 28.3,23.3 30.4,34.9 20,29.3 9.6,34.9 11.7,23.3 3.2,15.2 14.9,13.6"
        fill="#FACC15"
        stroke="#B45309"
        strokeWidth="2.1"
        strokeLinejoin="round"
      />
      <polygon
        points="20,9 22.8,15 29.3,15.8 24.5,20.2 25.7,26.6 20,23.5"
        fill="#FEF08A"
        opacity="0.7"
      />
    </svg>
  );
}

export function ThirdGameScreen({
  selectedDriver,
  playerName,
  characterConfig,
  muted,
  outcome,
  onBackToRageGame,
  onBackToRace,
  onNextGame,
  onOpenCreator,
  onToggleMute,
}: ThirdGameScreenProps) {
  const herName = playerName.trim() || 'Igračica';
  const [stage, setStage] = useState<SlagalicaStage>('INTRO');
  const [soneScore, setSoneScore] = useState(0);
  const [herScore, setHerScore] = useState(0);

  // Slagalica letters state
  const [wordTarget, setWordTarget] = useState<string>(SONE_SLAGALICA_WORD);
  const [wordRack, setWordRack] = useState<string[]>([]);
  const [displayRack, setDisplayRack] = useState<string[]>(Array(11).fill('?'));
  const [usedTileIndices, setUsedTileIndices] = useState<number[]>([]);
  const [wordInput, setWordInput] = useState('');
  const [isSpinning, setIsSpinning] = useState(true);
  const [timeLeft, setTimeLeft] = useState(60);
  const [roundDone, setRoundDone] = useState(false);
  const [roundFeedback, setRoundFeedback] = useState<string>('');
  const [roundSoneNote, setRoundSoneNote] = useState<string>('');

  // Moj broj state
  const [targetNumber, setTargetNumber] = useState<number>(444);
  const [displayNumber, setDisplayNumber] = useState<number>(123);
  const [numberPool, setNumberPool] = useState<number[]>([4, 4, 4, 4, 10, 100]);
  const [usedNumIndices, setUsedNumIndices] = useState<number[]>([]);
  const [exprTokens, setExprTokens] = useState<string[]>([]);

  // Skočko state
  const [skockoRows, setSkockoRows] = useState<SkockoRow[]>([]);
  const [skockoDraft, setSkockoDraft] = useState<SkockoSymbolId[]>([]);
  const [skockoSimSecret, setSkockoSimSecret] = useState<SkockoSymbolId[]>([
    'skocko',
    'tref',
    'karo',
    'herc',
  ]);
  const [skockoSimRunning, setSkockoSimRunning] = useState(false);

  // Finale rain state (shows "Sledeća igra" after 3 seconds!)
  const [rainReady, setRainReady] = useState(false);

  const rainDrops = useMemo<RainDrop[]>(() => {
    return Array.from({ length: 42 }, (_, i) => ({
      id: i,
      leftPct: (i * 19.3) % 94,
      delay: (i % 10) * 0.28,
      dur: 1.7 + (i % 5) * 0.32,
      rot: -10 + (i % 7) * 3.5,
      drift: -18 + (i % 6) * 7,
      sizeClass:
        i % 3 === 0
          ? 'text-xl sm:text-3xl'
          : i % 3 === 1
            ? 'text-base sm:text-xl'
            : 'text-2xl sm:text-4xl',
    }));
  }, []);

  const timerRef = useRef<number | null>(null);
  const spinRef = useRef<number | null>(null);
  const simRef = useRef<number | null>(null);
  const simTimeoutsRef = useRef<number[]>([]);
  const rainTimerRef = useRef<number | null>(null);

  // Audio refs synced with global bottom volume key + muted prop
  const themeAudioRef = useRef<HTMLAudioElement | null>(null);
  const luzerAudioRef = useRef<HTMLAudioElement | null>(null);
  const effVolRef = useRef<number>(getEffectiveMusicVolume());
  const mutedRef = useRef<boolean>(muted);
  const stageRef = useRef<SlagalicaStage>(stage);
  mutedRef.current = muted;
  stageRef.current = stage;

  function applySlagalicaVolumes() {
    const baseVol = mutedRef.current ? 0 : effVolRef.current;
    const themeEl = themeAudioRef.current;
    if (themeEl) {
      themeEl.volume = stageRef.current === 'INTRO' ? Math.min(1, baseVol) : 0;
    }
    const luzerEl = luzerAudioRef.current;
    if (luzerEl) {
      if (stageRef.current !== 'LUZER_RAIN' || baseVol <= 0) {
        luzerEl.volume = 0;
      } else {
        const t = luzerEl.currentTime;
        if (t < LUZER_START_SEC - 0.35 || t >= LUZER_END_SEC + 0.35) {
          luzerEl.volume = 0;
        } else {
          const fadeIn = Math.min(1, Math.max(0, (t - LUZER_START_SEC) / 0.35));
          const fadeOut = Math.min(1, Math.max(0, (LUZER_END_SEC - t) / 0.6));
          luzerEl.volume = Math.min(1, baseVol * Math.min(fadeIn, fadeOut));
        }
      }
    }
  }

  // Subscribe to global volume changes without restarting audio
  useEffect(() => {
    const unsub = subscribeGlobalMusicVolume((eff) => {
      effVolRef.current = eff;
      applySlagalicaVolumes();
    });
    return unsub;
  }, []);

  useEffect(() => {
    applySlagalicaVolumes();
  }, [muted]);

  // Manage TV Slagalica špica vs Katarina Živković (0:48 → 1:04) on LUZER_RAIN
  useEffect(() => {
    if (!themeAudioRef.current) {
      const a = new Audio(SLAGALICA_THEME_URL);
      a.loop = true;
      a.preload = 'auto';
      themeAudioRef.current = a;
    }
    if (!luzerAudioRef.current) {
      const b = new Audio(LUZER_SONG_URL);
      b.loop = false;
      b.preload = 'auto';
      luzerAudioRef.current = b;
    }
    const themeEl = themeAudioRef.current;
    const luzerEl = luzerAudioRef.current;

    const tryPlayActive = () => {
      if (stageRef.current === 'LUZER_RAIN') {
        if (luzerEl.currentTime < LUZER_START_SEC - 0.25 || luzerEl.currentTime >= LUZER_END_SEC) {
          luzerEl.currentTime = LUZER_START_SEC;
        }
        luzerEl.play().catch(() => {});
      } else if (stageRef.current === 'INTRO') {
        themeEl.play().catch(() => {});
      }
      applySlagalicaVolumes();
    };

    const seekLuzerToStart = () => {
      if (luzerEl.currentTime < LUZER_START_SEC - 0.25 || luzerEl.currentTime >= LUZER_END_SEC) {
        try {
          luzerEl.currentTime = LUZER_START_SEC;
        } catch {
          // Will seek again once metadata is ready
        }
      }
      applySlagalicaVolumes();
    };

    let guardId: number | null = null;
    if (stage === 'LUZER_RAIN') {
      themeEl.pause();
      luzerEl.volume = 0;
      seekLuzerToStart();
      luzerEl.addEventListener('loadedmetadata', seekLuzerToStart);
      luzerEl.play().catch(() => {});
      guardId = window.setInterval(() => {
        if (luzerEl.currentTime >= LUZER_END_SEC - 0.05) {
          luzerEl.currentTime = LUZER_START_SEC;
          if (luzerEl.paused) luzerEl.play().catch(() => {});
        } else if (luzerEl.currentTime < LUZER_START_SEC - 0.35 && luzerEl.readyState >= 1) {
          luzerEl.currentTime = LUZER_START_SEC;
        }
        applySlagalicaVolumes();
      }, 60);
    } else if (stage === 'INTRO') {
      luzerEl.pause();
      luzerEl.volume = 0;
      try {
        luzerEl.currentTime = LUZER_START_SEC;
      } catch {
        // Ignore before metadata
      }
      applySlagalicaVolumes();
      themeEl.play().catch(() => {});
    } else {
      // Stop both intro špica and luzer song while actively playing Slagalica/Moj broj/Skočko
      themeEl.pause();
      themeEl.currentTime = 0;
      luzerEl.pause();
      luzerEl.volume = 0;
      applySlagalicaVolumes();
    }

    const onGesture = () => tryPlayActive();
    window.addEventListener('pointerdown', onGesture, { once: true });
    window.addEventListener('keydown', onGesture, { once: true });

    return () => {
      luzerEl.removeEventListener('loadedmetadata', seekLuzerToStart);
      if (guardId !== null) window.clearInterval(guardId);
      window.removeEventListener('pointerdown', onGesture);
      window.removeEventListener('keydown', onGesture);
    };
  }, [stage]);

  // Cleanup audio on unmount
  useEffect(() => {
    return () => {
      if (themeAudioRef.current) {
        themeAudioRef.current.pause();
        themeAudioRef.current.src = '';
        themeAudioRef.current = null;
      }
      if (luzerAudioRef.current) {
        luzerAudioRef.current.pause();
        luzerAudioRef.current.src = '';
        luzerAudioRef.current = null;
      }
    };
  }, []);

  function clearAllTimers() {
    if (timerRef.current !== null) {
      window.clearInterval(timerRef.current);
      timerRef.current = null;
    }
    if (spinRef.current !== null) {
      window.clearInterval(spinRef.current);
      spinRef.current = null;
    }
    if (simRef.current !== null) {
      window.clearInterval(simRef.current);
      simRef.current = null;
    }
    for (const id of simTimeoutsRef.current) {
      window.clearTimeout(id);
    }
    simTimeoutsRef.current = [];
    if (rainTimerRef.current !== null) {
      window.clearTimeout(rainTimerRef.current);
      rainTimerRef.current = null;
    }
  }

  useEffect(() => {
    return () => clearAllTimers();
  }, []);

  // Setup helpers for each sub-game
  function startSlagalicaSone() {
    clearAllTimers();
    const extras = pickTwoExtraLetters();
    const rack = buildLetterRack(SONE_SLAGALICA_WORD, extras);
    setWordTarget(SONE_SLAGALICA_WORD);
    setWordRack(rack);
    setDisplayRack(rack.map((_, idx) => SPIN_LETTERS[idx % SPIN_LETTERS.length]));
    setUsedTileIndices([]);
    setWordInput('');
    setIsSpinning(true);
    setTimeLeft(60);
    setRoundDone(false);
    setRoundFeedback('');
    setRoundSoneNote('');
    setStage('SLAGALICA_SONE');
  }

  function startSlagalicaHer() {
    clearAllTimers();
    const chosen =
      ELEVEN_LETTER_WORDS[Math.floor(Math.random() * ELEVEN_LETTER_WORDS.length)];
    const rack = buildLetterRack(chosen);
    setWordTarget(chosen);
    setWordRack(rack);
    setDisplayRack(rack.map((_, idx) => SPIN_LETTERS[(idx + 4) % SPIN_LETTERS.length]));
    setUsedTileIndices([]);
    setWordInput('');
    setIsSpinning(true);
    setTimeLeft(60);
    setRoundDone(false);
    setRoundFeedback('');
    setRoundSoneNote('');
    setStage('SLAGALICA_HER');
  }

  function startMojBrojSone() {
    clearAllTimers();
    setTargetNumber(444);
    setNumberPool([4, 4, 4, 4, 10, 100]);
    setDisplayNumber(111);
    setUsedNumIndices([]);
    setExprTokens([]);
    setIsSpinning(true);
    setTimeLeft(60);
    setRoundDone(false);
    setRoundFeedback('');
    setRoundSoneNote('');
    setStage('MOJ_BROJ_SONE');
  }

  function startMojBrojHer() {
    clearAllTimers();
    setTargetNumber(777);
    setNumberPool([3, 4, 4, 7, 100, 10]);
    setDisplayNumber(258);
    setUsedNumIndices([]);
    setExprTokens([]);
    setIsSpinning(true);
    setTimeLeft(60);
    setRoundDone(false);
    setRoundFeedback('');
    setRoundSoneNote('');
    setStage('MOJ_BROJ_HER');
  }

  function startSkockoSone() {
    clearAllTimers();
    const allIds = SKOCKO_SYMBOLS.map((s) => s.id);
    const pick = () => allIds[Math.floor(Math.random() * allIds.length)];
    const secret: SkockoSymbolId[] = [pick(), pick(), pick(), pick()];
    setSkockoSimSecret(secret);
    setSkockoRows([]);
    setSkockoDraft([]);
    setRoundDone(false);
    setRoundFeedback('');
    setRoundSoneNote('');
    setSkockoSimRunning(true);
    setStage('SKOCKO_SONE');

    let step = 0;
    const playOneTurn = () => {
      step += 1;
      const isFinal = step >= 6;
      let guess: SkockoSymbolId[];
      if (!isFinal) {
        guess = [pick(), pick(), pick(), pick()];
        if (guess.every((g, i) => g === secret[i])) {
          guess = [
            allIds[(allIds.indexOf(secret[0]) + 1) % allIds.length],
            guess[1],
            guess[2],
            guess[3],
          ];
        }
      } else {
        guess = [...secret];
      }

      // Reveal symbols sequentially inside a ~2-second turn per row
      guess.forEach((_, colIdx) => {
        const tId = window.setTimeout(() => {
          playSelectSound(mutedRef.current);
          setSkockoDraft(guess.slice(0, colIdx + 1));
        }, colIdx * 420);
        simTimeoutsRef.current.push(tId);
      });

      const lockId = window.setTimeout(() => {
        if (!isFinal) {
          const ev = evaluateSkocko(guess, secret);
          setSkockoDraft([]);
          setSkockoRows((prev) => [...prev, { guess, exact: ev.exact, misplaced: ev.misplaced }]);
        } else {
          if (simRef.current !== null) {
            window.clearInterval(simRef.current);
            simRef.current = null;
          }
          playConfirmSound(mutedRef.current);
          setSkockoDraft([]);
          setSkockoRows((prev) => [...prev, { guess: secret, exact: 4, misplaced: 0 }]);
          setSkockoSimRunning(false);
          setRoundDone(true);
          setSoneScore((s) => s + 20);
          setRoundSoneNote('Šone je u poslednjem potezu pogodio tačnu kombinaciju! (+20)');
        }
      }, 1720);
      simTimeoutsRef.current.push(lockId);
    };

    playOneTurn();
    simRef.current = window.setInterval(() => {
      if (step >= 6) {
        if (simRef.current !== null) {
          window.clearInterval(simRef.current);
          simRef.current = null;
        }
        return;
      }
      playOneTurn();
    }, 2000);
  }

  function startSkockoHer() {
    clearAllTimers();
    setSkockoRows([]);
    setSkockoDraft([]);
    setRoundDone(false);
    setRoundFeedback('');
    setRoundSoneNote('');
    setSkockoSimRunning(false);
    setStage('SKOCKO_HER');
  }

  function handleFullRestart() {
    clearAllTimers();
    setSoneScore(0);
    setHerScore(0);
    setRainReady(false);
    startSlagalicaSone();
  }

  // Spinning animation for letters & target number
  useEffect(() => {
    if (!isSpinning) return;
    if (stage === 'SLAGALICA_SONE' || stage === 'SLAGALICA_HER') {
      spinRef.current = window.setInterval(() => {
        setDisplayRack(
          Array.from(
            { length: 11 },
            () => SPIN_LETTERS[Math.floor(Math.random() * SPIN_LETTERS.length)],
          ),
        );
      }, 65);
      return () => {
        if (spinRef.current !== null) {
          window.clearInterval(spinRef.current);
          spinRef.current = null;
        }
      };
    }
    if (stage === 'MOJ_BROJ_SONE' || stage === 'MOJ_BROJ_HER') {
      spinRef.current = window.setInterval(() => {
        setDisplayNumber(100 + Math.floor(Math.random() * 899));
      }, 55);
      return () => {
        if (spinRef.current !== null) {
          window.clearInterval(spinRef.current);
          spinRef.current = null;
        }
      };
    }
  }, [isSpinning, stage]);

  // Countdown 60s timer AFTER spinning stops
  useEffect(() => {
    if (isSpinning || roundDone) return;
    if (
      stage !== 'SLAGALICA_SONE' &&
      stage !== 'SLAGALICA_HER' &&
      stage !== 'MOJ_BROJ_SONE' &&
      stage !== 'MOJ_BROJ_HER'
    ) {
      return;
    }

    timerRef.current = window.setInterval(() => {
      setTimeLeft((prev) => {
        if (prev <= 1) {
          if (timerRef.current !== null) {
            window.clearInterval(timerRef.current);
            timerRef.current = null;
          }
          // Auto-submit when timer ends
          if (stage === 'SLAGALICA_SONE' || stage === 'SLAGALICA_HER') {
            submitWordRef.current();
          } else {
            submitNumberRef.current();
          }
          return 0;
        }
        return prev - 1;
      });
    }, 1000);

    return () => {
      if (timerRef.current !== null) {
        window.clearInterval(timerRef.current);
        timerRef.current = null;
      }
    };
  }, [isSpinning, roundDone, stage]);

  function handleStopSpin() {
    if (!isSpinning) return;
    playConfirmSound(muted);
    setIsSpinning(false);
    if (stage === 'SLAGALICA_SONE' || stage === 'SLAGALICA_HER') {
      setDisplayRack(wordRack);
    } else if (stage === 'MOJ_BROJ_SONE') {
      setDisplayNumber(444);
    } else if (stage === 'MOJ_BROJ_HER') {
      setDisplayNumber(777);
    }
  }

  // Live word validation status as user types / clicks
  const wordCheck = useMemo(() => {
    if (isSpinning || (stage !== 'SLAGALICA_SONE' && stage !== 'SLAGALICA_HER')) return null;
    if (!wordInput.trim()) return null;
    return isValidSlagalicaWord(wordInput, wordRack, wordTarget);
  }, [isSpinning, stage, wordInput, wordRack, wordTarget]);

  // Live arithmetic evaluation helper for Moj broj
  const exprString = exprTokens.join(' ');
  const mathCheck = useMemo(() => {
    if (isSpinning || (stage !== 'MOJ_BROJ_SONE' && stage !== 'MOJ_BROJ_HER')) return null;
    if (exprTokens.length === 0) return null;
    return safeEvalExpression(exprString, numberPool);
  }, [isSpinning, stage, exprTokens.length, exprString, numberPool]);

  function handleWordTileClick(idx: number) {
    if (isSpinning || roundDone || usedTileIndices.includes(idx)) return;
    playSelectSound(muted);
    setUsedTileIndices((prev) => [...prev, idx]);
    setWordInput((prev) => prev + wordRack[idx]);
  }

  function handleWordBackspace() {
    if (isSpinning || roundDone || !wordInput.length) return;
    playSelectSound(muted);
    if (usedTileIndices.length > 0) {
      setUsedTileIndices((prev) => prev.slice(0, -1));
    }
    setWordInput((prev) => prev.slice(0, -1));
  }

  function handleWordClear() {
    if (isSpinning || roundDone) return;
    playSelectSound(muted);
    setUsedTileIndices([]);
    setWordInput('');
  }

  function handleWordTextInput(val: string) {
    if (isSpinning || roundDone) return;
    const norm = normalizeSerbianWord(val).slice(0, 11);
    setWordInput(norm);
    // Match used indices greedily so tile highlights stay synced with typing
    const used: number[] = [];
    for (const ch of norm) {
      const found = wordRack.findIndex((letter, i) => letter === ch && !used.includes(i));
      if (found !== -1) used.push(found);
    }
    setUsedTileIndices(used);
  }

  function submitWordRound() {
    if (roundDone || isSpinning) return;
    if (timerRef.current !== null) {
      window.clearInterval(timerRef.current);
      timerRef.current = null;
    }
    setRoundDone(true);

    const validation = isValidSlagalicaWord(wordInput, wordRack, wordTarget);

    if (stage === 'SLAGALICA_SONE') {
      // Exact rule: in Šone's round (POLUPANAC), ONLY Šone receives points (opponent gets 0)!
      const sonePts = 15;
      setSoneScore((s) => s + sonePts);
      setRoundSoneNote(`Šone je našao glavnu reč „POLUPANAC” (9 + 6 bonus = +${sonePts} samo za Šoneta!)`);

      if (validation.valid) {
        playTrapSound(muted);
        setRoundFeedback(
          validation.normalized === SONE_SLAGALICA_WORD
            ? `Pogodila si „POLUPANAC”, ali u Šonetovoj igri poeni idu samo Šonetu (+0 za tebe)!`
            : `Reč „${validation.normalized}” postoji, ali u Šonetovoj igri poeni idu samo Šonetu (+0 za tebe)!`,
        );
      } else {
        playTrapSound(muted);
        setRoundFeedback(
          wordInput.trim()
            ? `Nevažeća reč (${validation.reason}) — 0 poena.`
            : 'Vreme isteklo — poeni idu Šonetu.',
        );
      }
      return;
    }

    if (stage === 'SLAGALICA_HER') {
      // Exact rule: if she finds the 11-letter MAX word -> SHE gets the points; otherwise ŠONE gets them!
      if (validation.valid && validation.normalized.length === 11) {
        const pts = 15; // 11 letters + 4 bonus
        setHerScore((h) => h + pts);
        playFinishFanfare(muted, true);
        setRoundFeedback(`MAKSIMUM! „${validation.normalized}” (11 slova) — +${pts} poena za tebe!`);
        setRoundSoneNote(`Šone je ostao na 0 poena u ovoj igri.`);
      } else {
        const sonePts = 15;
        setSoneScore((s) => s + sonePts);
        playTrapSound(muted);
        setRoundFeedback(
          validation.valid
            ? `Reč „${validation.normalized}” (${validation.normalized.length} slova) nije max od 11 slova.`
            : wordInput.trim()
              ? `Nevažeća reč (${validation.reason}).`
              : 'Nisi pronašla max reč od 11 slova.',
        );
        setRoundSoneNote(`Šone je našao MAX reč: „${wordTarget}” (+${sonePts} za Šoneta!)`);
      }
    }
  }

  function submitNumberRound() {
    if (roundDone || isSpinning) return;
    if (timerRef.current !== null) {
      window.clearInterval(timerRef.current);
      timerRef.current = null;
    }
    setRoundDone(true);

    const evaluated = safeEvalExpression(exprTokens.join(' '), numberPool);

    if (stage === 'MOJ_BROJ_SONE') {
      // Exact rule: whatever she calculates, Šone gets the points!
      const sonePts = 20;
      setSoneScore((s) => s + sonePts);
      playTrapSound(muted);
      setRoundFeedback(
        evaluated.ok
          ? `Tvoj rezultat: ${evaluated.value} — ali ovo je Šonetova igra!`
          : 'Nisi uspela da složiš tačan izraz.',
      );
      setRoundSoneNote(`Šone: 4 × 100 + 4 × 10 + 4 = 444 (+${sonePts} za Šoneta!)`);
      return;
    }

    if (stage === 'MOJ_BROJ_HER') {
      const target = 777;
      if (evaluated.ok && evaluated.value !== undefined && Math.abs(evaluated.value - target) < 0.001) {
        setHerScore((h) => h + 20);
        playFinishFanfare(muted, true);
        setRoundFeedback(`TAČNO ${target}! (+20 poena za ${herName}!)`);
        setRoundSoneNote('Svaka čast, našla si tačan broj!');
      } else {
        setSoneScore((s) => s + 20);
        playTrapSound(muted);
        setRoundFeedback(
          evaluated.ok && evaluated.value !== undefined
            ? `Tvoj broj: ${evaluated.value} — nije tačno ${target}! Poeni idu Šonetu!`
            : `Nisi našla tačan broj ${target}! Poeni idu Šonetu!`,
        );
        setRoundSoneNote('Šone uzima +20: 7 × (100 + 10 + 4 / 4) = 777');
      }
    }
  }

  const submitWordRef = useRef(submitWordRound);
  submitWordRef.current = submitWordRound;
  const submitNumberRef = useRef(submitNumberRound);
  submitNumberRef.current = submitNumberRound;

  function handleAddNumberTile(idx: number) {
    if (isSpinning || roundDone || usedNumIndices.includes(idx)) return;
    playSelectSound(muted);
    setUsedNumIndices((prev) => [...prev, idx]);
    setExprTokens((prev) => [...prev, String(numberPool[idx])]);
  }

  function handleAddOperator(op: string) {
    if (isSpinning || roundDone) return;
    playSelectSound(muted);
    setExprTokens((prev) => [...prev, op]);
  }

  function handleExprBackspace() {
    if (isSpinning || roundDone || exprTokens.length === 0) return;
    playSelectSound(muted);
    const removed = exprTokens[exprTokens.length - 1];
    setExprTokens((prev) => prev.slice(0, -1));
    if (/^\d+$/.test(removed)) {
      const numVal = Number(removed);
      // Free the most recently used matching pool index
      const matchPos = [...usedNumIndices]
        .reverse()
        .find((poolIdx) => numberPool[poolIdx] === numVal);
      if (matchPos !== undefined) {
        const removeAt = usedNumIndices.lastIndexOf(matchPos);
        setUsedNumIndices((prev) => prev.filter((_, i) => i !== removeAt));
      }
    }
  }

  function handleExprClear() {
    if (isSpinning || roundDone) return;
    playSelectSound(muted);
    setUsedNumIndices([]);
    setExprTokens([]);
  }

  function handleSkockoPick(sym: SkockoSymbolId) {
    if (roundDone || stage !== 'SKOCKO_HER' || skockoDraft.length >= 4) return;
    playSelectSound(muted);
    setSkockoDraft((prev) => [...prev, sym]);
  }

  function handleSkockoUndo() {
    if (roundDone || stage !== 'SKOCKO_HER' || skockoDraft.length === 0) return;
    playSelectSound(muted);
    setSkockoDraft((prev) => prev.slice(0, -1));
  }

  function handleSkockoRemoveAt(slotIndex: number) {
    if (roundDone || stage !== 'SKOCKO_HER') return;
    if (slotIndex < 0 || slotIndex >= skockoDraft.length) return;
    playSelectSound(muted);
    setSkockoDraft((prev) => prev.filter((_, i) => i !== slotIndex));
  }

  function triggerFinale() {
    // Keep Šone's actual accumulated score, and show her strictly minus 1 from Šone!
    const finalSone = Math.max(1, soneScore);
    const finalHer = finalSone - 1;
    setSoneScore(finalSone);
    setHerScore(finalHer);
    setRainReady(false);
    setStage('LUZER_RAIN');
    rainTimerRef.current = window.setTimeout(() => {
      setRainReady(true);
    }, 3000);
  }

  function handleSkockoSubmit() {
    if (roundDone || stage !== 'SKOCKO_HER' || skockoDraft.length !== 4) return;
    const ev = evaluateSkocko(skockoDraft, HER_SKOCKO_SECRET);
    const nextRows = [...skockoRows, { guess: skockoDraft, exact: ev.exact, misplaced: ev.misplaced }];
    setSkockoRows(nextRows);
    setSkockoDraft([]);

    if (ev.exact === 4) {
      playLevelClearSound(muted);
      const bonusPts = Math.max(8, (7 - nextRows.length) * 4);
      const exactHer = Math.max(0, soneScore - 1);
      setHerScore(exactHer);
      setRoundDone(true);
      setRoundFeedback(`BRAVO! Pogodila si Srce, Skočko, Srce, Zvezda (+${bonusPts}) — ali konačno si tačno 1 poen iza!`);
      setRoundSoneNote(`Konačni rezultat: ${soneScore} : ${exactHer} (razlika tačno 1 poen)!`);
    } else if (nextRows.length >= 6) {
      playTrapSound(muted);
      const exactHer = Math.max(0, soneScore - 1);
      setHerScore(exactHer);
      setRoundDone(true);
      setRoundFeedback('Kraj pokušaja! Tačna kombinacija je bila: Srce · Skočko · Srce · Zvezda.');
      setRoundSoneNote(`Konačni rezultat: ${soneScore} : ${exactHer} (tačno 1 poen manje)!`);
    } else {
      playSelectSound(muted);
    }
  }

  function handleNextRound() {
    playConfirmSound(muted);
    if (stage === 'SLAGALICA_SONE') startSlagalicaHer();
    else if (stage === 'SLAGALICA_HER') startMojBrojSone();
    else if (stage === 'MOJ_BROJ_SONE') startMojBrojHer();
    else if (stage === 'MOJ_BROJ_HER') startSkockoSone();
    else if (stage === 'SKOCKO_SONE') startSkockoHer();
    else if (stage === 'SKOCKO_HER') triggerFinale();
  }

  const stageIndex = STAGE_ORDER.indexOf(stage);

  return (
    <section className="screen-enter min-h-screen w-full bg-gradient-to-b from-[#061539] via-[#0B2A6B] to-[#081A45] text-white px-3 sm:px-6 py-4 sm:py-6 flex flex-col">
      {/* Compact top navigation bar */}
      <div className="max-w-2xl w-full mx-auto flex items-center justify-between gap-2 pb-3">
        <button
          type="button"
          onClick={onBackToRageGame}
          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold text-[#DBEAFE] bg-[#0B2154]/85 hover:bg-[#13327A] border border-[#60A5FA]/30 cursor-pointer"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          Nazad
        </button>

        <div className="flex items-center gap-1.5">
          <button
            type="button"
            onClick={onOpenCreator}
            aria-label="Ključić"
            title="Ključić"
            className="inline-flex items-center justify-center p-2 rounded-lg text-[#BFDBFE] hover:text-[#FACC15] bg-[#0B2154]/85 border border-[#60A5FA]/30 cursor-pointer"
          >
            <KeyRound className="w-4 h-4" />
          </button>
          <button
            type="button"
            onClick={onToggleMute}
            aria-label={muted ? 'Uključi zvuk' : 'Isključi zvuk'}
            className="inline-flex items-center justify-center p-2 rounded-lg text-[#DBEAFE] bg-[#0B2154]/85 border border-[#60A5FA]/30 cursor-pointer"
          >
            {muted ? <VolumeX className="w-4 h-4" /> : <Volume2 className="w-4 h-4" />}
          </button>
        </div>
      </div>

      {/* Authentic Phone-Style Slagalica Main Frame */}
      <div className="max-w-2xl w-full mx-auto flex-1 flex flex-col gap-3">
        {/* Iconic Blue vs Red Scoreboard Header */}
        <header className="rounded-2xl bg-[#071A47]/95 border-2 border-[#3B82F6]/55 shadow-[0_12px_32px_rgba(0,0,0,0.5)] p-3 flex items-center justify-between gap-2">
          {/* Šone (Blue Corner) */}
          <div className="flex-1 flex items-center gap-2.5 bg-gradient-to-r from-[#1D4ED8] to-[#1E40AF] rounded-xl px-3 py-2 border border-[#93C5FD]/45">
            <div className="w-9 h-9 rounded-full bg-[#0F2A70] border-2 border-[#FACC15] flex items-center justify-center font-display font-black text-lg text-[#FDE047] shrink-0">
              Š
            </div>
            <div className="min-w-0 flex-1">
              <div className="text-[11px] font-bold uppercase tracking-wider text-[#BFDBFE] truncate">
                Šone
              </div>
              <div className="font-mono text-2xl font-extrabold leading-none text-white tabular-nums">
                {soneScore}
              </div>
            </div>
          </div>

          {/* Center Logo / Timer */}
          <div className="flex flex-col items-center justify-center px-2 shrink-0 min-w-[74px]">
            <span className="text-[9px] font-extrabold uppercase tracking-[0.2em] text-[#FDE047]">
              SLAGALICA
            </span>
            {stageIndex >= 0 && stage !== 'SKOCKO_SONE' && stage !== 'SKOCKO_HER' ? (
              <div
                className={`mt-1 inline-flex items-center gap-1 px-2.5 py-1 rounded-full font-mono text-sm font-bold border tabular-nums ${
                  isSpinning
                    ? 'bg-[#172554] border-[#60A5FA]/40 text-[#93C5FD]'
                    : timeLeft <= 10
                      ? 'bg-[#7F1D1D] border-[#FCA5A5] text-[#FECACA] animate-pulse'
                      : 'bg-[#0F296B] border-[#FACC15]/70 text-[#FEF08A]'
                }`}
              >
                <Timer className="w-3.5 h-3.5" />
                {isSpinning ? '1:00' : formatClock(timeLeft)}
              </div>
            ) : (
              <span className="mt-1 text-xs font-mono font-bold text-[#93C5FD]">VS</span>
            )}
          </div>

          {/* Her (Red Corner) */}
          <div className="flex-1 flex items-center flex-row-reverse gap-2.5 bg-gradient-to-l from-[#BE123C] to-[#9F1239] rounded-xl px-3 py-2 border border-[#FDA4AF]/45">
            <div className="w-9 h-9 rounded-full bg-[#4C0519] border-2 border-[#F472B6] overflow-hidden flex items-end justify-center shrink-0">
              <SimsAvatarSvg config={characterConfig} className="h-11 w-auto translate-y-2.5" />
            </div>
            <div className="min-w-0 flex-1 text-right">
              <div className="text-[11px] font-bold uppercase tracking-wider text-[#FECDD3] truncate">
                {herName}
              </div>
              <div className="font-mono text-2xl font-extrabold leading-none text-white tabular-nums">
                {herScore}
              </div>
            </div>
          </div>
        </header>

        {/* INTRO SCREEN — Clean SLAGALICA only */}
        {stage === 'INTRO' && (
          <div className="rounded-3xl bg-gradient-to-b from-[#0E327C] to-[#081F54] border-2 border-[#60A5FA]/50 px-6 py-14 sm:py-20 text-center space-y-8 shadow-[0_24px_60px_rgba(0,0,0,0.6)]">
            <h1 className="font-display text-6xl sm:text-8xl font-black tracking-wide text-[#FACC15] drop-shadow-[0_6px_18px_rgba(0,0,0,0.55)]">
              SLAGALICA
            </h1>

            <button
              type="button"
              onClick={() => {
                playConfirmSound(muted);
                handleFullRestart();
              }}
              className="w-full max-w-sm mx-auto inline-flex items-center justify-center gap-2 py-4 px-8 rounded-2xl bg-gradient-to-b from-[#FDE047] to-[#EAB308] border-b-4 border-[#A16207] text-[#071A47] font-display text-2xl font-black tracking-wide shadow-[0_10px_28px_rgba(234,179,8,0.45)] cursor-pointer hover:brightness-105 active:scale-[0.98]"
            >
              Okušaj se protiv majstora
              <ArrowRight className="w-5 h-5" />
            </button>
          </div>
        )}

        {/* SLAGALICA — WORD ROUNDS (1 & 2) */}
        {(stage === 'SLAGALICA_SONE' || stage === 'SLAGALICA_HER') && (
          <div className="rounded-3xl bg-gradient-to-b from-[#0E327C] to-[#081F54] border-2 border-[#60A5FA]/45 p-4 sm:p-6 space-y-4 shadow-[0_20px_50px_rgba(0,0,0,0.55)]">
            <div className="text-center">
              <h2 className="font-display text-2xl sm:text-3xl font-black text-[#FDE047] tracking-wide">
                {stage === 'SLAGALICA_SONE'
                  ? 'Slagalica · Šonetova igra'
                  : `Slagalica · ${herName} (max 11 slova)`}
              </h2>
              <p className="text-xs text-[#BFDBFE] mt-0.5">
                {isSpinning
                  ? 'Pritisni ZAUSTAVI da stane vrtenje i krene vreme od 1 minut!'
                  : 'Kucaj ili klikći slova da sastaviš najdužu validnu reč.'}
              </p>
            </div>

            {/* 11 spinning/clickable Slagalica letter tiles */}
            <div className="grid grid-cols-6 sm:grid-cols-11 gap-1.5 sm:gap-2 justify-items-center">
              {displayRack.map((ch, idx) => {
                const used = !isSpinning && usedTileIndices.includes(idx);
                return (
                  <button
                    key={`${stage}-${idx}`}
                    type="button"
                    disabled={isSpinning || roundDone || used}
                    onClick={() => handleWordTileClick(idx)}
                    className={`w-full aspect-square max-w-[52px] rounded-xl font-display text-2xl sm:text-3xl font-black border-b-4 transition-all flex items-center justify-center ${
                      isSpinning
                        ? 'bg-gradient-to-b from-[#2563EB] to-[#1D4ED8] border-[#1E3A8A] text-[#FEF08A] cursor-default'
                        : used
                          ? 'bg-[#071A47]/60 border-[#1E3A8A]/40 text-[#60A5FA]/35 cursor-default'
                          : 'bg-gradient-to-b from-[#FFFFFF] to-[#DBEAFE] border-[#60A5FA] text-[#0B2A6B] hover:-translate-y-0.5 cursor-pointer shadow-md'
                    }`}
                  >
                    {ch}
                  </button>
                );
              })}
            </div>

            {isSpinning ? (
              <button
                type="button"
                onClick={handleStopSpin}
                className="w-full py-4 rounded-2xl bg-gradient-to-b from-[#FDE047] to-[#EAB308] border-b-4 border-[#A16207] text-[#071A47] font-display text-3xl font-black tracking-widest cursor-pointer hover:brightness-105 active:translate-y-0.5 shadow-lg"
              >
                ZAUSTAVI
              </button>
            ) : (
              <div className="space-y-3">
                {/* Input box + Live valid/invalid indicator */}
                <div className="space-y-2">
                  <div className="relative">
                    <input
                      type="text"
                      value={wordInput}
                      disabled={roundDone}
                      onChange={(e) => handleWordTextInput(e.target.value)}
                      onKeyDown={(e) => {
                        if (e.key === 'Enter') submitWordRound();
                      }}
                      placeholder="Upiši ili klikni slova..."
                      className="w-full px-4 py-3.5 rounded-2xl bg-[#071A47] border-2 border-[#60A5FA]/60 focus:border-[#FACC15] text-center font-display text-3xl font-black tracking-[0.14em] text-white uppercase placeholder:text-[#60A5FA]/45 placeholder:text-base placeholder:tracking-normal focus:outline-none"
                    />
                  </div>

                  {/* Live word validation status badge */}
                  <div className="min-h-[28px] flex items-center justify-center">
                    {wordCheck ? (
                      wordCheck.valid ? (
                        <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#14532D]/90 border border-[#4ADE80] text-[#BBF7D0] text-xs font-bold">
                          <CheckCircle2 className="w-4 h-4 text-[#4ADE80]" />
                          Validna reč! ({wordCheck.normalized.length} slova
                          {stage === 'SLAGALICA_SONE' &&
                          wordCheck.normalized === SONE_SLAGALICA_WORD
                            ? ' + BONUS!'
                            : ''}
                          )
                        </span>
                      ) : (
                        <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#7F1D1D]/90 border border-[#F87171] text-[#FECACA] text-xs font-bold">
                          <XCircle className="w-4 h-4 text-[#F87171]" />
                          Ne može: {wordCheck.reason}
                        </span>
                      )
                    ) : (
                      <span className="text-[11px] text-[#93C5FD]">
                        Ovde će odmah pisati da li reč može ili ne.
                      </span>
                    )}
                  </div>
                </div>

                {!roundDone ? (
                  <div className="grid grid-cols-3 gap-2">
                    <button
                      type="button"
                      onClick={handleWordBackspace}
                      className="inline-flex items-center justify-center gap-1 py-3 rounded-xl bg-[#1E3A8A] hover:bg-[#2563EB] text-xs font-bold text-white cursor-pointer"
                    >
                      <Delete className="w-4 h-4" />
                      Obriši
                    </button>
                    <button
                      type="button"
                      onClick={handleWordClear}
                      className="py-3 rounded-xl bg-[#1E3A8A] hover:bg-[#2563EB] text-xs font-bold text-white cursor-pointer"
                    >
                      Očisti sve
                    </button>
                    <button
                      type="button"
                      onClick={submitWordRound}
                      className="py-3 rounded-xl bg-gradient-to-b from-[#22C55E] to-[#16A34A] border-b-2 border-[#14532D] text-xs font-black text-white cursor-pointer hover:brightness-105"
                    >
                      POTVRDI
                    </button>
                  </div>
                ) : (
                  <RoundResultCard
                    herMessage={roundFeedback}
                    soneMessage={roundSoneNote}
                    onNext={handleNextRound}
                  />
                )}
              </div>
            )}
          </div>
        )}

        {/* MOJ BROJ — NUMBER ROUNDS (3 & 4) */}
        {(stage === 'MOJ_BROJ_SONE' || stage === 'MOJ_BROJ_HER') && (
          <div className="rounded-3xl bg-gradient-to-b from-[#0E327C] to-[#081F54] border-2 border-[#60A5FA]/45 p-4 sm:p-6 space-y-4 shadow-[0_20px_50px_rgba(0,0,0,0.55)]">
            <div className="text-center">
              <h2 className="font-display text-2xl sm:text-3xl font-black text-[#FDE047] tracking-wide">
                {stage === 'MOJ_BROJ_SONE'
                  ? 'Moj broj · Šonetova igra'
                  : `Moj broj · ${herName}`}
              </h2>
              <p className="text-xs text-[#BFDBFE] mt-0.5">
                {isSpinning
                  ? 'Klikni ZAUSTAVI da stane traženi broj!'
                  : 'Upotrebi brojeve i znakove da dobiješ traženi broj.'}
              </p>
            </div>

            {/* Iconic Golden Target Number Box */}
            <div className="flex justify-center">
              <div className="px-10 py-3 rounded-2xl bg-gradient-to-b from-[#061539] to-[#0B2A6B] border-4 border-[#FACC15] shadow-[0_0_28px_rgba(250,204,21,0.35)]">
                <div className="font-mono text-5xl sm:text-6xl font-black text-[#FEF08A] tabular-nums tracking-widest">
                  {isSpinning ? displayNumber : targetNumber}
                </div>
              </div>
            </div>

            {/* 6 Available Number Tiles */}
            <div className="grid grid-cols-6 gap-2">
              {numberPool.map((num, idx) => {
                const used = !isSpinning && usedNumIndices.includes(idx);
                return (
                  <button
                    key={`${stage}-num-${idx}`}
                    type="button"
                    disabled={isSpinning || roundDone || used}
                    onClick={() => handleAddNumberTile(idx)}
                    className={`py-3 rounded-xl font-mono text-lg sm:text-2xl font-black border-b-4 transition-all ${
                      isSpinning
                        ? 'bg-[#1D4ED8] border-[#1E3A8A] text-[#93C5FD]'
                        : used
                          ? 'bg-[#071A47]/60 border-[#1E3A8A]/40 text-[#60A5FA]/35'
                          : 'bg-gradient-to-b from-[#FFFFFF] to-[#DBEAFE] border-[#60A5FA] text-[#071A47] hover:-translate-y-0.5 cursor-pointer shadow'
                    }`}
                  >
                    {isSpinning ? '?' : num}
                  </button>
                );
              })}
            </div>

            {isSpinning ? (
              <button
                type="button"
                onClick={handleStopSpin}
                className="w-full py-4 rounded-2xl bg-gradient-to-b from-[#FDE047] to-[#EAB308] border-b-4 border-[#A16207] text-[#071A47] font-display text-3xl font-black tracking-widest cursor-pointer hover:brightness-105 shadow-lg"
              >
                ZAUSTAVI
              </button>
            ) : (
              <div className="space-y-3">
                {/* Expression Display + Live Calculation Helper */}
                <div className="rounded-2xl bg-[#071A47] border-2 border-[#60A5FA]/60 px-4 py-3 text-center space-y-1">
                  <div className="font-mono text-xl sm:text-2xl font-bold text-white min-h-[32px] break-all">
                    {exprString || <span className="text-[#60A5FA]/50 text-sm">Izaberi brojeve i znakove...</span>}
                  </div>
                  <div className="text-xs font-bold">
                    {mathCheck ? (
                      mathCheck.ok ? (
                        <span
                          className={
                            mathCheck.value === targetNumber
                              ? 'text-[#4ADE80]'
                              : 'text-[#FDE047]'
                          }
                        >
                          Pomoć za računanje: = {mathCheck.value}
                          {mathCheck.value === targetNumber ? '  ★ TAČNO!' : ''}
                        </span>
                      ) : (
                        <span className="text-[#FCA5A5]">Pomoć: {mathCheck.error}</span>
                      )
                    ) : (
                      <span className="text-[#93C5FD]">Pomoć za računanje će se pojaviti uživo</span>
                    )}
                  </div>
                </div>

                {/* Operators + Brackets */}
                {!roundDone ? (
                  <>
                    <div className="grid grid-cols-6 gap-2">
                      {['+', '-', '*', '/', '(', ')'].map((op) => (
                        <button
                          key={op}
                          type="button"
                          onClick={() => handleAddOperator(op)}
                          className="py-2.5 rounded-xl bg-[#1D4ED8] hover:bg-[#2563EB] border-b-2 border-[#1E3A8A] font-mono text-xl font-black text-[#FEF08A] cursor-pointer"
                        >
                          {op === '*' ? '×' : op === '/' ? '÷' : op}
                        </button>
                      ))}
                    </div>
                    <div className="grid grid-cols-3 gap-2">
                      <button
                        type="button"
                        onClick={handleExprBackspace}
                        className="inline-flex items-center justify-center gap-1 py-3 rounded-xl bg-[#1E3A8A] hover:bg-[#2563EB] text-xs font-bold text-white cursor-pointer"
                      >
                        <Delete className="w-4 h-4" />
                        Obriši
                      </button>
                      <button
                        type="button"
                        onClick={handleExprClear}
                        className="py-3 rounded-xl bg-[#1E3A8A] hover:bg-[#2563EB] text-xs font-bold text-white cursor-pointer"
                      >
                        Očisti
                      </button>
                      <button
                        type="button"
                        onClick={submitNumberRound}
                        className="py-3 rounded-xl bg-gradient-to-b from-[#22C55E] to-[#16A34A] border-b-2 border-[#14532D] text-xs font-black text-white cursor-pointer"
                      >
                        POTVRDI
                      </button>
                    </div>
                  </>
                ) : (
                  <RoundResultCard
                    herMessage={roundFeedback}
                    soneMessage={roundSoneNote}
                    onNext={handleNextRound}
                  />
                )}
              </div>
            )}
          </div>
        )}

        {/* SKOČKO ROUNDS (5 & 6) */}
        {(stage === 'SKOCKO_SONE' || stage === 'SKOCKO_HER') && (
          <div className="rounded-3xl bg-gradient-to-b from-[#0E327C] to-[#081F54] border-2 border-[#60A5FA]/45 p-4 sm:p-6 space-y-4 shadow-[0_20px_50px_rgba(0,0,0,0.55)]">
            <div className="text-center">
              <h2 className="font-display text-2xl sm:text-3xl font-black text-[#FDE047] tracking-wide">
                {stage === 'SKOCKO_SONE'
                  ? 'Skočko · Šonetova igra'
                  : `Skočko · ${herName} (tvoj red)`}
              </h2>
              {stage === 'SKOCKO_HER' && (
                <p className="text-xs text-[#BFDBFE] mt-0.5">
                  Crveni krug = tačno mesto · Žuti krug = dobar znak, pogrešno mesto
                </p>
              )}
            </div>

            {/* 6 Rows Grid */}
            <div className="space-y-2 max-w-md mx-auto w-full">
              {Array.from({ length: 6 }, (_, rIdx) => {
                const row = skockoRows[rIdx];
                const isActiveRow = stage === 'SKOCKO_HER' && !roundDone && rIdx === skockoRows.length;
                const isSoneActiveRow = stage === 'SKOCKO_SONE' && skockoSimRunning && rIdx === skockoRows.length;
                const symbolsToShow = row ? row.guess : (isActiveRow || isSoneActiveRow) ? skockoDraft : [];

                return (
                  <div
                    key={`sk-row-${rIdx}`}
                    className={`flex items-center justify-between gap-3 px-2.5 py-2 rounded-xl border ${
                      isActiveRow
                        ? 'bg-[#173E91] border-[#FACC15]'
                        : 'bg-[#071A47]/90 border-[#3B82F6]/30'
                    }`}
                  >
                    <div className="grid grid-cols-4 gap-2">
                      {Array.from({ length: 4 }, (_, cIdx) => {
                        const symId = symbolsToShow[cIdx];
                        const meta = symId ? SKOCKO_SYMBOLS.find((s) => s.id === symId) : null;
                        const canDelete = isActiveRow && Boolean(symId);
                        if (canDelete) {
                          return (
                            <button
                              key={`sk-${rIdx}-${cIdx}`}
                              type="button"
                              onClick={() => handleSkockoRemoveAt(cIdx)}
                              title="Klikni da obrišeš znak"
                              aria-label="Obriši znak"
                              className="w-11 h-11 sm:w-12 sm:h-12 rounded-xl flex items-center justify-center border-2 cursor-pointer transition-transform hover:scale-95 hover:opacity-85 active:scale-90"
                              style={{
                                backgroundColor: meta ? meta.bg : '#0F2458',
                                borderColor: meta ? meta.color : 'rgba(96,165,250,0.35)',
                              }}
                            >
                              {symId ? <SkockoIcon id={symId} className="w-8 h-8" /> : null}
                            </button>
                          );
                        }
                        return (
                          <div
                            key={`sk-${rIdx}-${cIdx}`}
                            className="w-11 h-11 sm:w-12 sm:h-12 rounded-xl flex items-center justify-center border-2"
                            style={{
                              backgroundColor: meta ? meta.bg : '#0F2458',
                              borderColor: meta ? meta.color : 'rgba(96,165,250,0.35)',
                            }}
                          >
                            {symId ? <SkockoIcon id={symId} className="w-8 h-8" /> : null}
                          </div>
                        );
                      })}
                    </div>

                    {/* 4 Red/Yellow Pegs */}
                    <div className="flex items-center gap-1.5 pr-1">
                      {Array.from({ length: 4 }, (_, pIdx) => {
                        let pegClass = 'bg-[#1E3A8A]/70 border-[#3B82F6]/30';
                        if (row) {
                          if (pIdx < row.exact) pegClass = 'bg-[#EF4444] border-[#FCA5A5]';
                          else if (pIdx < row.exact + row.misplaced)
                            pegClass = 'bg-[#FACC15] border-[#FEF08A]';
                        }
                        return (
                          <span
                            key={`peg-${rIdx}-${pIdx}`}
                            className={`w-4 h-4 rounded-full border-2 ${pegClass}`}
                          />
                        );
                      })}
                    </div>
                  </div>
                );
              })}
            </div>

            {/* Symbol Picker for Her Skočko Round */}
            {stage === 'SKOCKO_HER' && !roundDone && (
              <div className="space-y-3 max-w-md mx-auto w-full">
                <div className="grid grid-cols-6 gap-1.5 sm:gap-2">
                  {SKOCKO_SYMBOLS.map((sym) => (
                    <button
                      key={sym.id}
                      type="button"
                      onClick={() => handleSkockoPick(sym.id)}
                      title={sym.label}
                      className="flex flex-col items-center gap-1 p-1.5 rounded-xl border-2 cursor-pointer transition-transform hover:-translate-y-0.5 active:scale-95"
                      style={{ backgroundColor: sym.bg, borderColor: sym.color }}
                    >
                      <SkockoIcon id={sym.id} className="w-7 h-7 sm:w-8 sm:h-8" />
                      <span className="text-[9px] font-extrabold text-[#111827] leading-none">
                        {sym.label}
                      </span>
                    </button>
                  ))}
                </div>
                <div className="grid grid-cols-2 gap-2">
                  <button
                    type="button"
                    onClick={handleSkockoUndo}
                    className="inline-flex items-center justify-center gap-1.5 py-3 rounded-xl bg-[#1E3A8A] hover:bg-[#2563EB] text-xs font-bold text-white cursor-pointer"
                  >
                    <Delete className="w-4 h-4" />
                    Vrati znak
                  </button>
                  <button
                    type="button"
                    disabled={skockoDraft.length !== 4}
                    onClick={handleSkockoSubmit}
                    className="py-3 rounded-xl bg-gradient-to-b from-[#22C55E] to-[#16A34A] border-b-2 border-[#14532D] text-xs font-black text-white cursor-pointer disabled:opacity-45"
                  >
                    POTVRDI
                  </button>
                </div>
              </div>
            )}

            {stage === 'SKOCKO_SONE' && skockoSimRunning && (
              <p className="text-center text-xs font-bold text-[#FDE047] animate-pulse">
                Šone pogađa kombinaciju...
              </p>
            )}

            {roundDone && (
              <RoundResultCard
                herMessage={roundFeedback}
                soneMessage={
                  stage === 'SKOCKO_SONE'
                    ? `${roundSoneNote}`
                    : roundSoneNote
                }
                nextLabel={stage === 'SKOCKO_HER' ? 'POGLEDAJ REZULTAT' : 'Sledeća igra'}
                onNext={handleNextRound}
              />
            )}
          </div>
        )}

        {/* SUMMARY (after 3s rain if player closes or views score) */}
        {stage === 'SUMMARY' && (
          <div className="rounded-3xl bg-gradient-to-b from-[#0E327C] to-[#081F54] border-2 border-[#FACC15]/70 p-7 text-center space-y-5 shadow-[0_24px_60px_rgba(0,0,0,0.65)]">
            <Trophy className="w-12 h-12 text-[#FACC15] mx-auto" />
            <h2 className="font-display text-5xl font-black text-[#FDE047]">
              Šone je pobedio za 1 poen!
            </h2>
            <div className="text-4xl font-mono font-black flex items-center justify-center gap-6">
              <span className="text-[#93C5FD]">Šone {soneScore}</span>
              <span className="text-[#FACC15]">:</span>
              <span className="text-[#F9A8D4]">
                {herScore} {herName}
              </span>
            </div>
            <div className="flex flex-col sm:flex-row gap-2.5 justify-center pt-2">
              <button
                type="button"
                onClick={onNextGame}
                className="inline-flex items-center justify-center gap-2 px-6 py-3 rounded-xl bg-[#FACC15] text-[#071A47] font-bold cursor-pointer"
              >
                Sledeća igra (Harry Potter)
                <ArrowRight className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={handleFullRestart}
                className="inline-flex items-center justify-center gap-2 px-6 py-3 rounded-xl bg-[#1E3A8A] text-white font-bold cursor-pointer"
              >
                <RotateCcw className="w-4 h-4" />
                Igraj Slagalicu ponovo
              </button>
              <button
                type="button"
                onClick={onBackToRace}
                className="inline-flex items-center justify-center gap-2 px-6 py-3 rounded-xl bg-[#1E3A8A]/70 text-white font-bold cursor-pointer"
              >
                Nazad na F1 trku
              </button>
            </div>
          </div>
        )}
      </div>

      {/* FULL-SCREEN "LUZERUUU" + FALLING "nja nja nja nja" RAIN (3 seconds -> reveals Sledeća igra) */}
      {stage === 'LUZER_RAIN' && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Luzeruuu"
          className="fixed inset-0 z-50 overflow-hidden bg-gradient-to-b from-[#450A0A]/96 via-[#7F1D1D]/96 to-[#1E0810]/98 backdrop-blur-md flex flex-col items-center justify-center p-6 text-center select-none"
        >
          {/* Falling "nja nja nja nja" rain across whole screen */}
          <div aria-hidden="true" className="pointer-events-none absolute inset-0 overflow-hidden">
            {rainDrops.map((drop) => (
              <span
                key={drop.id}
                style={
                  {
                    left: `${drop.leftPct}%`,
                    top: '-8%',
                    '--nja-delay': `${drop.delay}s`,
                    '--nja-dur': `${drop.dur}s`,
                    '--nja-rot': `${drop.rot}deg`,
                    '--nja-drift': `${drop.drift}px`,
                  } as React.CSSProperties
                }
                className={`nja-rain-item absolute font-display font-black uppercase text-[#FDE047]/80 drop-shadow-[0_4px_10px_rgba(0,0,0,0.65)] whitespace-nowrap ${drop.sizeClass}`}
              >
                nja nja nja nja
              </span>
            ))}
          </div>

          <div className="relative z-10 flex flex-col items-center gap-5">
            <div className="px-5 py-1.5 rounded-full bg-[#0B2A6B]/90 border-2 border-[#FACC15] text-sm sm:text-base font-mono font-black text-white shadow-xl">
              Šone <span className="text-[#FDE047]">{soneScore}</span> :{' '}
              <span className="text-[#F9A8D4]">{herScore}</span> {herName}
            </div>

            <h2
              className="luzer-bounce font-display font-black uppercase text-white leading-none drop-shadow-[0_14px_30px_rgba(0,0,0,0.85)]"
              style={{ fontSize: 'clamp(4rem, 15vw, 11.5rem)' }}
            >
              LUZERUUU!
            </h2>

            <p className="text-lg sm:text-2xl font-extrabold text-[#FECACA] tracking-wide">
              Pobedio te Šone za tačno 1 poen!
            </p>

            {rainReady && (
              <div className="mt-4 flex flex-col sm:flex-row items-center gap-3 screen-enter">
                <button
                  type="button"
                  onClick={() => {
                    playConfirmSound(muted);
                    onNextGame();
                  }}
                  className="inline-flex items-center justify-center gap-2 px-8 py-4 rounded-2xl bg-gradient-to-b from-[#FDE047] to-[#EAB308] border-b-4 border-[#A16207] text-[#071A47] font-display text-2xl font-black tracking-wide cursor-pointer shadow-2xl hover:brightness-105"
                >
                  Sledeća igra
                  <ArrowRight className="w-5 h-5" />
                </button>
                <button
                  type="button"
                  onClick={handleFullRestart}
                  className="inline-flex items-center justify-center gap-2 px-5 py-3.5 rounded-2xl bg-white/15 hover:bg-white/25 border border-white/30 text-sm font-bold text-white cursor-pointer"
                >
                  <RotateCcw className="w-4 h-4" />
                  Igraj opet
                </button>
              </div>
            )}
          </div>
        </div>
      )}
    </section>
  );
}

function RoundResultCard({
  herMessage,
  soneMessage,
  nextLabel = 'Sledeća igra',
  onNext,
}: {
  herMessage: string;
  soneMessage: string;
  nextLabel?: string;
  onNext: () => void;
}) {
  return (
    <div className="rounded-2xl bg-[#071A47]/95 border-2 border-[#FACC15]/70 p-4 text-center space-y-2.5">
      {herMessage && <p className="text-sm font-bold text-white">{herMessage}</p>}
      {soneMessage && <p className="text-xs font-semibold text-[#FDE047]">{soneMessage}</p>}
      <button
        type="button"
        onClick={onNext}
        className="w-full py-3 rounded-xl bg-gradient-to-b from-[#FDE047] to-[#EAB308] border-b-2 border-[#A16207] text-[#071A47] font-display text-xl font-black tracking-wide cursor-pointer hover:brightness-105"
      >
        {nextLabel}
      </button>
    </div>
  );
}
