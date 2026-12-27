import { useEffect, useRef, useState } from 'react';
import {
  BellRing,
  Camera,
  Car,
  Check,
  ChevronLeft,
  Clock,
  Grid3X3,
  Heart,
  Lock,
  Moon,
  MoreHorizontal,
  Repeat2,
  Search,
  Send,
  SkipForward,
  Sparkles,
  SquareUser,
  UserPlus,
  Wifi,
} from 'lucide-react';
import { CharacterConfig } from '../data/characterData';
import { AvatarMood, SimsAvatarSvg, SimsCatSvg } from './SimsAvatarSvg';
import { MovieOutfitPicker } from './MovieOutfitPicker';
import { NightCarPickupScene } from './NightCarPickupScene';
import { CarRideFrontScene } from './CarRideFrontScene';
import { CiciPhotoAvatar } from './CiciRealisticSvg';
import { playMessagePopSound } from '../utils/sound';

type SceneBeat =
  | 'WORKING'
  | 'RINGING'
  | 'LOOKING'
  | 'PHONE_LOW_BATTERY'
  | 'PHONE_SNAP_NOTIF'
  | 'SNAP_OPEN'
  | 'SNAP_CHAT'
  | 'TIME_PASS'
  | 'IG_LOADING'
  | 'IG_SEARCH'
  | 'IG_PROFILE'
  | 'SLEEPING'
  | 'FRIDAY_TRANSITION'
  | 'CICI_CHAT'
  | 'OUTFIT_PICKER'
  | 'READY_FOR_TREZOR'
  | 'HOUSE_TO_CAR'
  | 'CAR_RIDE_FRONT';

const BEAT_ORDER: SceneBeat[] = [
  'WORKING',
  'RINGING',
  'LOOKING',
  'PHONE_LOW_BATTERY',
  'PHONE_SNAP_NOTIF',
  'SNAP_OPEN',
  'SNAP_CHAT',
  'TIME_PASS',
  'IG_LOADING',
  'IG_SEARCH',
  'IG_PROFILE',
  'SLEEPING',
  'FRIDAY_TRANSITION',
  'CICI_CHAT',
  'OUTFIT_PICKER',
  'READY_FOR_TREZOR',
  'HOUSE_TO_CAR',
  'CAR_RIDE_FRONT',
];

interface AnimatedMovieSceneProps {
  characterConfig: CharacterConfig;
  playerName?: string;
  onReplayReel?: () => void;
}

const REDBULL_WALLPAPER_URL = '/src/assets/images/car_max_redbull_1797992785718.jpg';
const IG_SCREENSHOT_URL = '/assets/aistudio/IMG_4468_df74a7f6.png';
const IG_HANDLE = 'tomicnebojsa4';

function NebojsaIgAvatar({ className = 'w-20 h-20' }: { className?: string }) {
  return (
    <div
      className={`${className} rounded-full overflow-hidden shrink-0 bg-[#0A192F] ring-1 ring-white/15`}
    >
      <svg
        viewBox="51 327 250 250"
        preserveAspectRatio="xMidYMid slice"
        className="w-full h-full block"
        aria-label="Nebojsa Tomic profilna slika"
      >
        <image href={IG_SCREENSHOT_URL} width="1170" height="2532" />
      </svg>
    </div>
  );
}

const NIGHT_STARS = [
  { id: 1, left: 10, top: 14, size: 2.5, dur: 2.8, delay: 0.1 },
  { id: 2, left: 22, top: 28, size: 2, dur: 3.4, delay: 0.8 },
  { id: 3, left: 36, top: 12, size: 3, dur: 2.5, delay: 0.4 },
  { id: 4, left: 48, top: 34, size: 2, dur: 3.8, delay: 1.2 },
  { id: 5, left: 60, top: 16, size: 2.5, dur: 2.9, delay: 0.6 },
  { id: 6, left: 74, top: 26, size: 2, dur: 3.1, delay: 1.5 },
  { id: 7, left: 86, top: 18, size: 2.5, dur: 2.6, delay: 0.3 },
  { id: 8, left: 16, top: 44, size: 1.8, dur: 3.5, delay: 0.9 },
  { id: 9, left: 64, top: 42, size: 2.2, dur: 3.2, delay: 0.2 },
  { id: 10, left: 42, top: 50, size: 2, dur: 2.7, delay: 1.1 },
  { id: 11, left: 80, top: 46, size: 1.8, dur: 3.6, delay: 0.5 },
];

const MOON_DUST = [
  { id: 1, left: 24, top: 28, size: 3, dur: 6.4, delay: 0.2 },
  { id: 2, left: 38, top: 44, size: 2.5, dur: 5.8, delay: 1.2 },
  { id: 3, left: 54, top: 22, size: 3.5, dur: 7.1, delay: 0.5 },
  { id: 4, left: 66, top: 36, size: 2.5, dur: 6.0, delay: 1.6 },
  { id: 5, left: 76, top: 28, size: 3, dur: 6.7, delay: 0.8 },
];

const EYE_HEARTS = [
  { id: 1, dx: '-46px', dy: '-58px', delay: '0s', size: 'w-5 h-5', color: 'text-[#F43F5E] fill-[#F43F5E]', side: 'left' },
  { id: 2, dx: '-28px', dy: '-82px', delay: '0.28s', size: 'w-4 h-4', color: 'text-[#F472B6] fill-[#F472B6]', side: 'left' },
  { id: 3, dx: '-64px', dy: '-36px', delay: '0.55s', size: 'w-3.5 h-3.5', color: 'text-[#FB7185] fill-[#FB7185]', side: 'left' },
  { id: 4, dx: '46px', dy: '-60px', delay: '0.12s', size: 'w-5 h-5', color: 'text-[#F43F5E] fill-[#F43F5E]', side: 'right' },
  { id: 5, dx: '30px', dy: '-86px', delay: '0.38s', size: 'w-4 h-4', color: 'text-[#EC4899] fill-[#EC4899]', side: 'right' },
  { id: 6, dx: '66px', dy: '-34px', delay: '0.66s', size: 'w-3.5 h-3.5', color: 'text-[#F472B6] fill-[#F472B6]', side: 'right' },
] as const;

const SNAP_MESSAGES = [
  { id: 1, sender: 'me', label: 'NEBOJŠA', text: "Ćao, je l' skupljaš vatrice?" },
  { id: 2, sender: 'her', label: 'JA', text: 'Da da' },
  { id: 3, sender: 'me', label: 'NEBOJŠA', text: 'Odakle si, koje si god?' },
  { id: 4, sender: 'her', label: 'JA', text: 'Iz Desimirovca, 2001. Ti?' },
  { id: 5, sender: 'me', label: 'NEBOJŠA', text: '2004, sa Aerodroma' },
  { id: 6, sender: 'her', label: 'JA', text: 'Kidaroo jedna' },
  { id: 7, sender: 'me', label: 'NEBOJŠA', text: "Šta je bakicee?? Je l' imaš brata, sestru?" },
  { id: 8, sender: 'her', label: 'JA', text: 'Da, imam dve mlađe sestre i brata' },
  { id: 9, sender: 'me', label: 'NEBOJŠA', text: 'Jojjj znam ti brata!' },
] as const;

const CICI_MESSAGES = [
  { id: 1, sender: 'her', text: 'Hejj, oćemo do grada?' },
  { id: 2, sender: 'cici', text: 'A gde si mislila?' },
  { id: 3, sender: 'her', text: 'Ajmo do Trezora, jedan kid tamo pa da ga vidim na šta izgleda 😄' },
] as const;

function SnapchatGhostIcon({ className = 'w-9 h-9' }: { className?: string }) {
  return (
    <div
      className={`${className} rounded-[10px] bg-[#FFFC00] border border-black/15 flex items-center justify-center shrink-0 shadow-[0_2px_10px_rgba(255,252,0,0.45)]`}
    >
      <svg viewBox="0 0 64 64" className="w-[74%] h-[74%]" aria-hidden="true">
        <path
          d="M32 7c-9.8 0-16.8 6.8-16.8 17.2 0 4.4.8 7.5 1.1 8.5-.9.5-2.6 1-4 .9-.9 0-1.6.5-1.6 1.3 0 1 1.4 1.8 3.6 2.5 1.1.3 2 .7 2.2 1.2-.5 1.6-1.9 4.2-4.6 5.8-.7.4-.9 1.2-.5 1.9.6.9 2.4 1.6 5.6 2.2.7.1 1.1.7 1.3 1.4.3 1.1 1 1.7 2.1 1.7 1.1 0 2.6-.5 4.2-.8 1.9-.3 3.7.4 5.2 1.4 1.1.8 2.4 1.4 4.2 1.4s3.1-.6 4.2-1.4c1.5-1 3.3-1.7 5.2-1.4 1.6.3 3.1.8 4.2.8 1.1 0 1.8-.6 2.1-1.7.2-.7.6-1.3 1.3-1.4 3.2-.6 5-1.3 5.6-2.2.4-.7.2-1.5-.5-1.9-2.7-1.6-4.1-4.2-4.6-5.8.2-.5 1.1-.9 2.2-1.2 2.2-.7 3.6-1.5 3.6-2.5 0-.8-.7-1.3-1.6-1.3-1.4.1-3.1-.4-4-.9.3-1 1.1-4.1 1.1-8.5C48.8 13.8 41.8 7 32 7z"
          fill="#FFFFFF"
          stroke="#0A0A0A"
          strokeWidth="3.6"
          strokeLinejoin="round"
        />
      </svg>
    </div>
  );
}

function InstagramLogoSvg({ className = 'w-24 h-24' }: { className?: string }) {
  return (
    <svg viewBox="0 0 120 120" className={className} aria-label="Instagram">
      <defs>
        <radialGradient id="igGradMain" cx="30%" cy="107%" r="150%">
          <stop offset="0%" stopColor="#FDF497" />
          <stop offset="8%" stopColor="#FDF497" />
          <stop offset="45%" stopColor="#FD5949" />
          <stop offset="68%" stopColor="#D6249F" />
          <stop offset="95%" stopColor="#285AEB" />
        </radialGradient>
      </defs>
      <rect x="6" y="6" width="108" height="108" rx="28" fill="url(#igGradMain)" />
      <rect x="26" y="26" width="68" height="68" rx="20" fill="none" stroke="#FFFFFF" strokeWidth="7.5" />
      <circle cx="60" cy="60" r="16.5" fill="none" stroke="#FFFFFF" strokeWidth="7.5" />
      <circle cx="80.5" cy="39.5" r="4.8" fill="#FFFFFF" />
    </svg>
  );
}

function RedBullFallbackCar() {
  return (
    <svg viewBox="0 0 320 120" className="w-full max-w-[260px] mx-auto opacity-95" aria-hidden="true">
      <defs>
        <linearGradient id="rbBodyGrad" x1="0" y1="0" x2="1" y2="0">
          <stop offset="0%" stopColor="#0C193A" />
          <stop offset="65%" stopColor="#162A5C" />
          <stop offset="100%" stopColor="#0B132B" />
        </linearGradient>
      </defs>
      <ellipse cx="160" cy="96" rx="130" ry="10" fill="#E1262D" opacity="0.25" />
      <path d="M24 44 L54 44 L62 66 L36 68 Z" fill="#0B132B" stroke="#E1262D" strokeWidth="2.5" />
      <path
        d="M52 68 L112 52 L176 54 L236 64 L296 72 L292 80 L50 80 Z"
        fill="url(#rbBodyGrad)"
        stroke="#FACC15"
        strokeWidth="2"
      />
      <path d="M126 52 L156 38 L168 54 Z" fill="#FACC15" />
      <path d="M168 54 L214 60 L204 68 L156 64 Z" fill="#E1262D" />
      <path d="M158 54 Q178 40 198 56" fill="none" stroke="#94A3B8" strokeWidth="4" strokeLinecap="round" />
      <path d="M258 76 L306 76 L302 84 L254 84 Z" fill="#E1262D" />
      <circle cx="88" cy="80" r="17" fill="#090D16" stroke="#334155" strokeWidth="4" />
      <circle cx="88" cy="80" r="7" fill="#FACC15" />
      <circle cx="242" cy="80" r="15" fill="#090D16" stroke="#334155" strokeWidth="4" />
      <circle cx="242" cy="80" r="6" fill="#E1262D" />
    </svg>
  );
}

function PhoneLockScreenWallpaper() {
  const [imgFailed, setImgFailed] = useState(false);

  return (
    <div className="absolute inset-0 overflow-hidden bg-[#060C1F]">
      {!imgFailed ? (
        <img
          src={REDBULL_WALLPAPER_URL}
          alt="F1 Red Bull pozadina"
          onError={() => setImgFailed(true)}
          className="absolute inset-0 w-full h-full object-cover object-center scale-110 brightness-[0.8] contrast-110"
        />
      ) : (
        <div className="absolute inset-0 bg-gradient-to-b from-[#07112B] via-[#10204A] to-[#2B0B17] flex items-center justify-center pt-20">
          <RedBullFallbackCar />
        </div>
      )}
      <div
        aria-hidden="true"
        className="absolute inset-0 bg-gradient-to-b from-[#050B1D]/84 via-[#0A1430]/38 to-[#060A18]/92"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -right-12 bottom-24 w-48 h-2.5 bg-[#E1262D]/85 -rotate-12 shadow-[0_0_16px_rgba(225,38,45,0.7)]"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -right-12 bottom-20 w-44 h-1.5 bg-[#FACC15]/85 -rotate-12 shadow-[0_0_12px_rgba(250,204,21,0.7)]"
      />
      <div className="pointer-events-none absolute inset-x-0 bottom-16 flex flex-col items-center gap-1 select-none">
        <div className="flex items-center gap-2">
          <span className="px-1.5 py-0.5 rounded bg-[#E1262D] font-display text-[11px] font-black italic tracking-wider text-white leading-none">
            F1
          </span>
          <span className="font-display text-sm font-black tracking-[0.22em] text-[#FDE047] drop-shadow-[0_2px_8px_rgba(0,0,0,0.85)]">
            RED BULL RACING
          </span>
        </div>
      </div>
    </div>
  );
}

function RedBattery20Icon({ dark = false }: { dark?: boolean }) {
  return (
    <div className="flex items-center gap-1" aria-label="Baterija 20%">
      <span
        className={`text-[10px] font-bold tabular-nums leading-none ${
          dark ? 'text-[#DC2626]' : 'text-[#FCA5A5]'
        }`}
      >
        20%
      </span>
      <div className="relative flex items-center">
        <div
          className={`w-5 h-2.5 rounded-[3px] border p-[1px] flex items-center ${
            dark ? 'border-[#111827]/75' : 'border-white/80'
          }`}
        >
          <div className="h-full w-[22%] rounded-[1px] bg-[#EF4444]" />
        </div>
        <span
          className={`w-[2px] h-1 rounded-r-full ml-[1px] ${
            dark ? 'bg-[#111827]/65' : 'bg-white/75'
          }`}
        />
      </div>
    </div>
  );
}

function OpenLaptopSvg() {
  return (
    <svg viewBox="0 0 150 100" className="w-28 sm:w-36 h-auto select-none" aria-hidden="true">
      <defs>
        <linearGradient id="laptopScreenGlow" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#E0F2FE" />
          <stop offset="55%" stopColor="#93C5FD" />
          <stop offset="100%" stopColor="#60A5FA" />
        </linearGradient>
      </defs>
      <polygon
        points="42,10 132,6 118,68 28,72"
        fill="#1E293B"
        stroke="#475569"
        strokeWidth="3"
        strokeLinejoin="round"
      />
      <polygon
        points="48,16 124,13 113,62 36,65"
        fill="url(#laptopScreenGlow)"
        opacity="0.92"
      />
      <line x1="56" y1="26" x2="108" y2="24" stroke="#1E3A8A" strokeWidth="3" strokeLinecap="round" opacity="0.45" />
      <line x1="54" y1="35" x2="96" y2="33" stroke="#1E3A8A" strokeWidth="2.5" strokeLinecap="round" opacity="0.35" />
      <line x1="52" y1="44" x2="102" y2="42" stroke="#1E3A8A" strokeWidth="2.5" strokeLinecap="round" opacity="0.35" />
      <rect x="49" y="51" width="26" height="6" rx="2" fill="#3B82F6" opacity="0.45" />
      <polygon
        points="16,74 118,68 138,84 26,90"
        fill="#334155"
        stroke="#64748B"
        strokeWidth="2.5"
        strokeLinejoin="round"
      />
      <line x1="34" y1="78" x2="112" y2="73" stroke="#94A3B8" strokeWidth="2.2" strokeDasharray="6 4" />
      <line x1="38" y1="83" x2="116" y2="78" stroke="#94A3B8" strokeWidth="2.2" strokeDasharray="7 4" />
    </svg>
  );
}

function EyeHeartsBurst({ scaleClass = 'scale-100' }: { scaleClass?: string }) {
  return (
    <div
      aria-hidden="true"
      className={`pointer-events-none absolute inset-0 overflow-visible z-30 ${scaleClass}`}
    >
      <Heart className="absolute left-[42%] top-[19%] w-4 h-4 text-[#F43F5E] fill-[#F43F5E] animate-pulse drop-shadow-[0_0_8px_#F43F5E]" />
      <Heart className="absolute left-[54%] top-[19%] w-4 h-4 text-[#F43F5E] fill-[#F43F5E] animate-pulse drop-shadow-[0_0_8px_#F43F5E]" />
      {EYE_HEARTS.map((h) => (
        <span
          key={h.id}
          style={
            {
              left: h.side === 'left' ? '43%' : '56%',
              top: '19%',
              '--eh-x': h.dx,
              '--eh-y': h.dy,
              animationDelay: h.delay,
            } as React.CSSProperties
          }
          className="movie-eye-heart absolute -translate-x-1/2 -translate-y-1/2"
        >
          <Heart className={`${h.size} ${h.color} drop-shadow-[0_0_10px_rgba(244,63,94,0.8)]`} />
        </span>
      ))}
    </div>
  );
}

export function AnimatedMovieScene({
  characterConfig,
  playerName,
}: AnimatedMovieSceneProps) {
  const [beat, setBeat] = useState<SceneBeat>('WORKING');
  const [snapAccepted, setSnapAccepted] = useState(false);
  const [visibleSnapMsgs, setVisibleSnapMsgs] = useState(0);
  const [igTypedCount, setIgTypedCount] = useState(0);
  const [igRequested, setIgRequested] = useState(false);
  const [visibleCiciMsgs, setVisibleCiciMsgs] = useState(0);
  const [chosenOutfit, setChosenOutfit] = useState<CharacterConfig>(characterConfig);
  const snapScrollRef = useRef<HTMLDivElement | null>(null);

  // Automatic beat progression per scene beat
  useEffect(() => {
    const timers: number[] = [];

    if (beat === 'WORKING') {
      timers.push(window.setTimeout(() => setBeat('RINGING'), 1800));
    } else if (beat === 'RINGING') {
      timers.push(window.setTimeout(() => setBeat('LOOKING'), 1600));
    } else if (beat === 'LOOKING') {
      timers.push(window.setTimeout(() => setBeat('PHONE_LOW_BATTERY'), 1800));
    } else if (beat === 'PHONE_LOW_BATTERY') {
      timers.push(window.setTimeout(() => setBeat('PHONE_SNAP_NOTIF'), 2200));
    } else if (beat === 'PHONE_SNAP_NOTIF') {
      timers.push(window.setTimeout(() => setBeat('SNAP_OPEN'), 2600));
    } else if (beat === 'SNAP_OPEN') {
      setSnapAccepted(false);
      timers.push(window.setTimeout(() => setSnapAccepted(true), 1300));
      timers.push(window.setTimeout(() => setBeat('SNAP_CHAT'), 2600));
    } else if (beat === 'SNAP_CHAT') {
      setVisibleSnapMsgs(1);
      SNAP_MESSAGES.forEach((_, idx) => {
        if (idx === 0) return;
        timers.push(window.setTimeout(() => setVisibleSnapMsgs(idx + 1), idx * 1450));
      });
      timers.push(
        window.setTimeout(() => setBeat('TIME_PASS'), SNAP_MESSAGES.length * 1450 + 1100),
      );
    } else if (beat === 'TIME_PASS') {
      timers.push(window.setTimeout(() => setBeat('IG_LOADING'), 2600));
    } else if (beat === 'IG_LOADING') {
      timers.push(window.setTimeout(() => setBeat('IG_SEARCH'), 2200));
    } else if (beat === 'IG_SEARCH') {
      setIgTypedCount(0);
      for (let i = 1; i <= IG_HANDLE.length; i++) {
        timers.push(window.setTimeout(() => setIgTypedCount(i), i * 145));
      }
      timers.push(window.setTimeout(() => setBeat('IG_PROFILE'), IG_HANDLE.length * 145 + 1000));
    } else if (beat === 'IG_PROFILE') {
      setIgRequested(false);
      timers.push(window.setTimeout(() => setIgRequested(true), 2100));
      timers.push(window.setTimeout(() => setBeat('SLEEPING'), 4300));
    } else if (beat === 'SLEEPING') {
      timers.push(window.setTimeout(() => setBeat('FRIDAY_TRANSITION'), 2800));
    } else if (beat === 'FRIDAY_TRANSITION') {
      timers.push(window.setTimeout(() => setBeat('CICI_CHAT'), 2400));
    } else if (beat === 'CICI_CHAT') {
      setVisibleCiciMsgs(1);
      timers.push(window.setTimeout(() => setVisibleCiciMsgs(2), 1600));
      timers.push(window.setTimeout(() => setVisibleCiciMsgs(3), 3400));
    }

    return () => {
      timers.forEach((id) => window.clearTimeout(id));
    };
  }, [beat]);

  // Smoothly auto-scroll Snapchat messages down as new lines arrive + play chat sound
  useEffect(() => {
    if (beat === 'PHONE_SNAP_NOTIF') {
      playMessagePopSound(false);
    }
  }, [beat]);

  useEffect(() => {
    if (beat === 'SNAP_CHAT' && visibleSnapMsgs > 0) {
      const msg = SNAP_MESSAGES[visibleSnapMsgs - 1];
      playMessagePopSound(msg?.sender === 'her');
      if (snapScrollRef.current) {
        snapScrollRef.current.scrollTo({
          top: snapScrollRef.current.scrollHeight,
          behavior: 'smooth',
        });
      }
    }
  }, [visibleSnapMsgs, beat]);

  useEffect(() => {
    if (beat === 'CICI_CHAT' && visibleCiciMsgs > 0) {
      const msg = CICI_MESSAGES[visibleCiciMsgs - 1];
      playMessagePopSound(msg?.sender === 'her');
    }
  }, [visibleCiciMsgs, beat]);

  const avatarMood: AvatarMood =
    beat === 'WORKING' || beat === 'RINGING'
      ? 'thinking'
      : beat === 'SLEEPING'
        ? 'neutral'
        : 'happy';

  const isSleeping = beat === 'SLEEPING';
  const isPhoneFlashing = beat === 'RINGING';
  const isFaceLit = beat === 'LOOKING';
  const showPhoneOverlay =
    beat === 'PHONE_LOW_BATTERY' ||
    beat === 'PHONE_SNAP_NOTIF' ||
    beat === 'SNAP_OPEN' ||
    beat === 'SNAP_CHAT' ||
    beat === 'IG_LOADING' ||
    beat === 'IG_SEARCH' ||
    beat === 'IG_PROFILE' ||
    beat === 'CICI_CHAT';

  const showEyeHearts =
    beat === 'PHONE_SNAP_NOTIF' || beat === 'SNAP_OPEN' || beat === 'SNAP_CHAT';

  const isLightStatusBar =
    beat === 'SNAP_OPEN' ||
    beat === 'SNAP_CHAT' ||
    beat === 'IG_LOADING' ||
    beat === 'IG_SEARCH' ||
    beat === 'CICI_CHAT';

  const statusClock =
    beat === 'CICI_CHAT'
      ? '20:15'
      : beat === 'IG_LOADING' || beat === 'IG_SEARCH' || beat === 'IG_PROFILE'
        ? '02:15'
        : '23:24';

  const catConfig: CharacterConfig = { ...chosenOutfit, catEnabled: true };

  function handleSkipBeat() {
    const idx = BEAT_ORDER.indexOf(beat);
    if (idx >= 0 && idx < BEAT_ORDER.length - 1) {
      setBeat(BEAT_ORDER[idx + 1]);
    }
  }

  if (beat === 'OUTFIT_PICKER') {
    return (
      <MovieOutfitPicker
        baseCharacter={chosenOutfit}
        playerName={playerName}
        onConfirm={(next) => {
          setChosenOutfit(next);
          setBeat('READY_FOR_TREZOR');
        }}
      />
    );
  }

  if (beat === 'HOUSE_TO_CAR') {
    return (
      <NightCarPickupScene
        characterConfig={chosenOutfit}
        onComplete={() => setBeat('CAR_RIDE_FRONT')}
      />
    );
  }

  if (beat === 'CAR_RIDE_FRONT') {
    return <CarRideFrontScene characterConfig={chosenOutfit} playerName={playerName} />;
  }

  if (beat === 'READY_FOR_TREZOR') {
    const readyNoCat: CharacterConfig = { ...chosenOutfit, catEnabled: false };
    return (
      <div className="fixed inset-0 z-50 bg-gradient-to-br from-[#160B29] via-[#2B0E36] to-[#0A0E1F] text-white flex flex-col items-center justify-center p-6 text-center gap-5">
        <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-[#831843]/80 border border-[#FDE047]/60 text-xs font-black uppercase tracking-[0.2em] text-[#FEF08A]">
          <Sparkles className="w-4 h-4" />
          Petak uveče · Spremna za Trezor!
        </div>
        <h2 className="font-display text-5xl sm:text-7xl font-black text-[#FDE047] drop-shadow-[0_6px_26px_rgba(250,204,21,0.35)] leading-none">
          Idemo u grad!
        </h2>
        <div className="relative flex items-end justify-center my-1">
          <SimsAvatarSvg
            config={readyNoCat}
            mood="happy"
            hidePlumbob
            className="h-64 sm:h-80 w-auto drop-shadow-[0_18px_36px_rgba(244,114,182,0.45)]"
          />
        </div>
        <div className="flex flex-wrap gap-3 justify-center">
          <button
            type="button"
            onClick={() => setBeat('OUTFIT_PICKER')}
            className="px-6 py-3 rounded-xl bg-white/10 hover:bg-white/20 border border-white/25 text-sm font-bold cursor-pointer"
          >
            Promeni autfit
          </button>
          <button
            type="button"
            onClick={() => setBeat('HOUSE_TO_CAR')}
            className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-gradient-to-r from-[#F472B6] to-[#EC4899] text-white text-sm font-extrabold shadow-lg cursor-pointer hover:brightness-105"
          >
            <Car className="w-4 h-4" />
            Kreni u grad
          </button>
        </div>
      </div>
    );
  }

  return (
    <div
      className="fixed inset-0 z-40 w-screen h-screen overflow-hidden bg-[#0A0E1F] select-none"
    >
      {/* CAMERA LAYER: Dim cozy NIGHT bedroom */}
      <div
        className={`relative w-full h-full transition-all duration-[1000ms] ease-[cubic-bezier(0.22,1,0.36,1)] ${
          showPhoneOverlay
            ? 'scale-[1.2] blur-[4px] brightness-[0.6]'
            : isFaceLit
              ? 'scale-[1.12] -translate-x-[2%]'
              : isSleeping
                ? 'brightness-[0.72]'
                : 'scale-100'
        }`}
      >
        <div className="absolute inset-0 bg-gradient-to-b from-[#171C36] via-[#202647] to-[#26233F]" />
        <div className="absolute inset-x-0 bottom-[30%] h-1 bg-[#14172B]/80" />

        <div className="absolute inset-x-0 bottom-0 h-[30%] bg-gradient-to-b from-[#33241F] via-[#281B17] to-[#1A110F]">
          <div className="absolute inset-0 opacity-25 bg-[repeating-linear-gradient(90deg,transparent_0px,transparent_88px,#0E0908_88px,#0E0908_90px)]" />
          <div className="absolute left-[10%] bottom-[6%] w-[78%] h-[42%] rounded-[48px] bg-[#574C5A]/65 border-2 border-[#756578]/40 shadow-[0_8px_24px_rgba(0,0,0,0.4)]" />
        </div>

        {/* Framed F1 Red Bull poster */}
        <div className="hidden sm:flex flex-col items-center justify-between absolute left-[9%] top-[10%] w-28 md:w-36 h-40 md:h-48 rounded-lg bg-[#09132E] border-[6px] border-[#261B1A] shadow-[0_14px_28px_rgba(0,0,0,0.5)] p-2.5 overflow-hidden opacity-90">
          <div className="w-full flex items-center justify-between text-[8px] font-black tracking-widest text-[#FDE047]">
            <span>F1</span>
            <span>RBR</span>
          </div>
          <div className="w-full h-14 bg-gradient-to-r from-[#E1262D]/85 via-[#FACC15]/80 to-[#1D4ED8]/85 rounded-sm flex items-center justify-center">
            <span className="font-display text-2xl font-black italic text-[#0A1026]">#1</span>
          </div>
          <span className="text-[7px] font-bold tracking-[0.2em] text-white/75 uppercase">
            Grand Prix
          </span>
        </div>

        <div className="hidden md:flex flex-col items-center justify-center absolute left-[28%] top-[13%] w-24 h-28 rounded-lg bg-[#34304C] border-[5px] border-[#261B1A] shadow-lg overflow-hidden p-2 opacity-85">
          <div className="w-9 h-9 rounded-full bg-[#CBD5E1]/75 mb-2" />
          <div className="w-full h-5 rounded-t-full bg-[#1E3A5F]" />
        </div>

        {/* Warm fairy lights (dimmed while sleeping) */}
        <div
          className={`pointer-events-none absolute left-[4%] right-[36%] top-[6%] h-14 flex items-end justify-around transition-opacity duration-700 ${
            isSleeping ? 'opacity-30' : 'opacity-100'
          }`}
        >
          {Array.from({ length: 10 }, (_, i) => (
            <span
              key={i}
              className="w-2.5 h-2.5 rounded-full bg-[#FEF08A] shadow-[0_0_20px_7px_rgba(254,240,138,0.58)]"
              style={{
                transform: `translateY(${Math.sin((i / 9) * Math.PI) * 18}px)`,
              }}
            />
          ))}
        </div>

        {/* Night window */}
        <div className="absolute right-[5%] sm:right-[7%] top-[7%] w-[40%] sm:w-[34%] h-[48%] rounded-t-[24px] rounded-b-md border-[10px] border-[#313757] shadow-[0_14px_42px_rgba(0,0,0,0.55)] overflow-hidden bg-gradient-to-b from-[#030714] via-[#091330] to-[#172554]">
          {NIGHT_STARS.map((s) => (
            <span
              key={s.id}
              className="hp-star absolute rounded-full bg-[#F8FAFC] shadow-[0_0_6px_#E0F2FE]"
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
          <div className="absolute right-[15%] top-[14%] w-14 sm:w-16 h-14 sm:h-16 rounded-full bg-[#FEF9C3] shadow-[0_0_48px_16px_rgba(224,242,254,0.42)]">
            <div className="absolute -top-2 -left-2 w-12 sm:w-14 h-12 sm:h-14 rounded-full bg-[#07102A]" />
          </div>
          <div className="absolute -bottom-3 -left-4 w-28 h-24 rounded-full bg-[#0B1D26]" />
          <div className="absolute -bottom-4 left-16 w-32 h-28 rounded-full bg-[#0F2A33]" />
          <div className="absolute -bottom-3 -right-6 w-28 h-24 rounded-full bg-[#0B1F29]" />
          <div className="absolute inset-y-0 left-1/2 -translate-x-1/2 w-2 bg-[#313757]" />
          <div className="absolute inset-x-0 top-1/2 -translate-y-1/2 h-2 bg-[#313757]" />
          <div className="movie-curtain-sway absolute inset-y-0 left-0 w-10 sm:w-14 bg-gradient-to-r from-[#4B527A]/65 to-transparent" />
          <div className="movie-curtain-sway-alt absolute inset-y-0 right-0 w-10 sm:w-14 bg-gradient-to-l from-[#4B527A]/65 to-transparent" />
        </div>

        <div
          aria-hidden="true"
          className="pointer-events-none absolute right-[8%] top-[10%] w-[68%] h-[78%] bg-gradient-to-bl from-[#BFDBFE]/18 via-[#93C5FD]/8 to-transparent"
          style={{ clipPath: 'polygon(52% 0%, 100% 0%, 72% 100%, 0% 100%)' }}
        />

        <div aria-hidden="true" className="pointer-events-none absolute inset-0 overflow-hidden">
          {MOON_DUST.map((m) => (
            <span
              key={m.id}
              className="movie-dust-float absolute rounded-full bg-[#E0F2FE]/60 shadow-[0_0_8px_rgba(186,230,253,0.65)]"
              style={
                {
                  left: `${m.left}%`,
                  top: `${m.top}%`,
                  width: `${m.size}px`,
                  height: `${m.size}px`,
                  '--mote-dur': `${m.dur}s`,
                  '--mote-delay': `${m.delay}s`,
                } as React.CSSProperties
              }
            />
          ))}
        </div>

        {/* BED: 90° upright sitting pose (WORKING/RINGING/LOOKING) -> flat asleep (SLEEPING)! */}
        <div className="absolute left-[4%] sm:left-[7%] bottom-[13%] sm:bottom-[15%] w-[70%] sm:w-[62%] max-w-[780px] h-[340px] sm:h-[390px]">
          <div className="absolute left-0 bottom-[62px] w-10 sm:w-14 h-[245px] sm:h-[285px] rounded-t-2xl bg-gradient-to-r from-[#2D1E1E] to-[#422B28] border-2 border-[#1B1112] shadow-lg" />

          <div className="absolute left-[26px] sm:left-[40px] bottom-[90px] sm:bottom-[104px] w-16 sm:w-20 h-40 sm:h-48 rounded-[22px] bg-gradient-to-r from-[#BFC6DC] to-[#8790AB] border-2 border-[#646D8A] shadow-md" />
          <div className="absolute left-[38px] sm:left-[52px] bottom-[98px] sm:bottom-[112px] w-14 sm:w-16 h-36 sm:h-42 rounded-[20px] bg-gradient-to-r from-[#CFD6EC] to-[#98A1BC] border border-[#6C7591]" />

          {/* Character on bed */}
          <div
            className={`absolute z-10 transition-all duration-700 ${
              isSleeping
                ? 'left-[56px] sm:left-[100px] bottom-[34px] sm:bottom-[42px] w-[260px] sm:w-[340px] h-[220px] flex items-center justify-center'
                : 'left-[34px] sm:left-[56px] bottom-[56px] sm:bottom-[64px]'
            }`}
          >
            <div className="movie-char-breathe relative">
              {(isFaceLit || isPhoneFlashing) && (
                <div
                  aria-hidden="true"
                  className="movie-face-glow pointer-events-none absolute -top-2 left-8 sm:left-14 w-48 h-48 rounded-full bg-[radial-gradient(circle,rgba(244,248,255,0.85)_0%,rgba(244,114,182,0.42)_38%,rgba(56,189,248,0.22)_60%,transparent_76%)] blur-md z-20"
                />
              )}
              {beat === 'WORKING' && (
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute top-4 left-12 w-36 h-36 rounded-full bg-[radial-gradient(circle,rgba(147,197,253,0.45)_0%,transparent_72%)] blur-md z-10"
                />
              )}
              <div
                className={`relative origin-center transition-all duration-700 ${
                  isSleeping
                    ? '-rotate-[84deg] brightness-[0.76]'
                    : isFaceLit
                      ? 'brightness-[1.2] drop-shadow-[0_0_24px_rgba(224,242,254,0.62)]'
                      : 'brightness-[0.95]'
                }`}
              >
                <SimsAvatarSvg
                  config={chosenOutfit}
                  mood={avatarMood}
                  hidePlumbob
                  className="h-[290px] sm:h-[360px] w-auto drop-shadow-[0_14px_22px_rgba(0,0,0,0.48)]"
                />
                {!isSleeping && (
                  <div className="absolute left-[50%] top-[43%] -translate-x-1/2 z-30">
                    <div className="movie-cat-purr relative">
                      <div className="rotate-[88deg] scale-[0.7]">
                        <SimsCatSvg
                          config={catConfig}
                          className="w-16 sm:w-20 h-auto drop-shadow-[0_6px_10px_rgba(0,0,0,0.55)]"
                        />
                      </div>
                      <span className="absolute -top-2 right-0 text-[9px] font-display font-black text-[#E0F2FE]/85 animate-bounce">
                        z
                      </span>
                      <span
                        className="absolute -top-4 -right-2 text-[11px] font-display font-black text-[#C4B5FD]/85 animate-bounce"
                        style={{ animationDelay: '240ms' }}
                      >
                        z
                      </span>
                    </div>
                  </div>
                )}
              </div>
            </div>
          </div>

          {/* Cat curled on blanket when sleeping */}
          {isSleeping && (
            <>
              <div className="absolute left-[34%] bottom-[132px] sm:bottom-[152px] z-30 -rotate-[8deg]">
                <div className="movie-cat-purr">
                  <SimsCatSvg config={catConfig} className="w-20 sm:w-24 h-auto drop-shadow-lg" />
                </div>
              </div>
              <div className="pointer-events-none absolute left-[22%] bottom-[215px] sm:bottom-[245px] text-[#C4B5FD]/90 font-display font-black flex gap-2 items-end">
                <span className="text-lg animate-bounce">z</span>
                <span className="text-2xl animate-bounce" style={{ animationDelay: '220ms' }}>
                  z
                </span>
                <span className="text-3xl animate-bounce" style={{ animationDelay: '440ms' }}>
                  Z
                </span>
              </div>
              <div className="absolute left-[18%] top-[12px] px-4 py-1.5 rounded-full bg-black/55 border border-white/15 font-mono text-xs font-bold text-[#E0F2FE]">
                02:20 · Laku noć...
              </div>
            </>
          )}

          {/* Cozy blanket covering her waist/knees/legs */}
          <div className="absolute left-[14%] sm:left-[15%] right-[16px] bottom-[68px] sm:bottom-[76px] h-[94px] sm:h-[112px] z-20 rounded-tl-[44px] rounded-tr-[28px] rounded-br-xl bg-gradient-to-b from-[#3E6B6B] via-[#2B4E52] to-[#1D363B] border-2 border-[#6EE7B7]/25 shadow-[inset_0_12px_20px_rgba(186,230,253,0.18),0_8px_20px_rgba(0,0,0,0.45)]">
            <div className="absolute left-0 inset-y-0 w-10 sm:w-14 rounded-tl-[40px] bg-gradient-to-r from-[#AEBAD4] to-[#7B86A3] border-r-2 border-[#596380]/70" />
            <div className="absolute left-[22%] -top-3 w-36 sm:w-44 h-6 rounded-t-full bg-[#3E6B6B] border-t-2 border-[#6EE7B7]/20" />
            <div className="absolute left-24 top-6 right-10 h-1.5 rounded-full bg-white/15" />
            <div className="absolute left-28 bottom-6 right-12 h-2 rounded-full bg-black/25" />
          </div>

          {/* Open laptop on her knees (hidden when asleep) */}
          {!isSleeping && (
            <div className="absolute left-[28%] sm:left-[30%] bottom-[148px] sm:bottom-[170px] z-30">
              <div
                aria-hidden="true"
                className="pointer-events-none absolute -top-8 -left-4 w-32 h-24 rounded-full bg-[#93C5FD]/30 blur-xl"
              />
              <OpenLaptopSvg />
            </div>
          )}

          {/* Pink-cased phone beside her */}
          <div
            className={`absolute left-[58%] sm:left-[60%] bottom-[142px] sm:bottom-[164px] z-30 ${
              isPhoneFlashing ? 'movie-phone-buzz' : ''
            }`}
          >
            {(isPhoneFlashing || isFaceLit) && (
              <div
                aria-hidden="true"
                className="movie-phone-flash-up pointer-events-none absolute left-1/2 -translate-x-1/2 bottom-5 w-44 sm:w-56 h-56 sm:h-72 bg-gradient-to-t from-[#E0F2FE]/85 via-[#F9A8D4]/42 to-transparent blur-xl"
                style={{ clipPath: 'polygon(36% 100%, 64% 100%, 100% 0%, 0% 0%)' }}
              />
            )}
            {isPhoneFlashing && (
              <>
                <span className="movie-buzz-ring absolute -inset-3 rounded-2xl border-2 border-[#F472B6] pointer-events-none" />
                <span
                  className="movie-buzz-ring absolute -inset-5 rounded-2xl border-2 border-[#FFFC00] pointer-events-none"
                  style={{ animationDelay: '240ms' }}
                />
                <div className="absolute -top-9 left-1/2 -translate-x-1/2 px-2 py-0.5 rounded-full bg-[#FFFC00] text-[#111827] text-[10px] font-black shadow-md flex items-center gap-1 whitespace-nowrap">
                  <BellRing className="w-3 h-3" />
                  BZZZ!
                </div>
              </>
            )}
            <div
              className={`relative w-14 sm:w-16 h-8 sm:h-9 rounded-lg p-[2.5px] bg-gradient-to-br from-[#F9A8D4] via-[#F472B6] to-[#DB2777] rotate-[4deg] transition-all duration-300 ${
                isPhoneFlashing || isFaceLit
                  ? 'shadow-[0_0_40px_14px_rgba(224,242,254,0.88),0_0_24px_8px_rgba(244,114,182,0.65)]'
                  : 'shadow-md'
              }`}
            >
              <div
                className={`w-full h-full rounded-[5px] flex items-center justify-center ${
                  isPhoneFlashing || isFaceLit
                    ? 'bg-gradient-to-br from-[#FFFFFF] via-[#E0F2FE] to-[#FFFC00]'
                    : 'bg-[#0F172A]'
                }`}
              >
                {(isPhoneFlashing || isFaceLit) && (
                  <span className="text-[7px] font-mono font-black text-[#0F172A] drop-shadow">
                    23:24
                  </span>
                )}
              </div>
            </div>
          </div>

          <div className="absolute left-[14px] right-[12px] bottom-[34px] h-[44px] sm:h-[52px] rounded-xl bg-gradient-to-b from-[#9CA5BD] to-[#6E7791] border-2 border-[#4F5870] shadow-md" />
          <div className="absolute left-[8px] right-[6px] bottom-[16px] h-[24px] rounded-md bg-gradient-to-b from-[#422B28] to-[#281A1A] border border-[#170F10]" />
          <div className="absolute left-[22px] bottom-0 w-6 h-[22px] rounded-b bg-[#211516]" />
          <div className="absolute right-[22px] bottom-0 w-6 h-[22px] rounded-b bg-[#211516]" />
        </div>

        {/* Bedside nightstand */}
        <div className="absolute right-[8%] sm:right-[15%] bottom-[13%] sm:bottom-[15%] w-28 sm:w-36 h-[155px] sm:h-[180px] flex flex-col items-center justify-end">
          <div
            className={`flex flex-col items-center mb-1 relative transition-opacity duration-700 ${
              isSleeping ? 'opacity-25' : 'opacity-100'
            }`}
          >
            <div className="absolute -inset-6 rounded-full bg-[#FDE68A]/18 blur-xl pointer-events-none" />
            <div className="w-12 sm:w-14 h-9 rounded-t-2xl rounded-b-sm bg-gradient-to-b from-[#FDE68A]/85 to-[#B45309]/80 border border-[#78350F]/50 shadow-[0_0_26px_rgba(253,224,71,0.35)]" />
            <div className="w-2 h-5 bg-[#3D251C]" />
            <div className="w-8 h-2.5 rounded-full bg-[#4B2C20]" />
          </div>
          <div className="w-full h-[98px] sm:h-[112px] rounded-t-md bg-gradient-to-b from-[#493026] to-[#2C1C18] border-2 border-[#1B1110] shadow-xl p-2 flex flex-col gap-2">
            <div className="w-full h-3 bg-[#5A3B2E] rounded-sm" />
            <div className="flex-1 rounded bg-[#3B261E] border border-[#1B1110]/60 flex items-center justify-center">
              <span className="w-5 h-1.5 rounded-full bg-[#C4A882]/75" />
            </div>
            <div className="flex-1 rounded bg-[#3B261E] border border-[#1B1110]/60 flex items-center justify-center">
              <span className="w-5 h-1.5 rounded-full bg-[#C4A882]/75" />
            </div>
          </div>
          <div className="w-full flex justify-between px-2">
            <span className="w-3 h-3 bg-[#1B1110] rounded-b" />
            <span className="w-3 h-3 bg-[#1B1110] rounded-b" />
          </div>
        </div>
      </div>

      {/* TIME PASS TRANSITION CARD (2–3 hours later) */}
      {beat === 'TIME_PASS' && (
        <div className="fixed inset-0 z-50 bg-[#050816]/92 backdrop-blur-md flex flex-col items-center justify-center p-6 text-center gap-4">
          <Clock className="w-16 h-16 text-[#FDE047] animate-spin" style={{ animationDuration: '4s' }} />
          <div className="font-mono text-2xl sm:text-4xl font-black text-white tracking-wider">
            23:24 → 02:15
          </div>
          <h2 className="font-display text-4xl sm:text-6xl font-black text-[#FDE047]">
            2–3 sata dopisivanja kasnije...
          </h2>
          <p className="text-sm text-[#CBD5E1] font-semibold">
            Vreme je proletelo. Ulazi na Instagram...
          </p>
        </div>
      )}

      {/* FRIDAY EVENING TRANSITION CARD */}
      {beat === 'FRIDAY_TRANSITION' && (
        <div className="fixed inset-0 z-50 bg-gradient-to-br from-[#130924] via-[#2B0C34] to-[#081226] flex flex-col items-center justify-center p-6 text-center gap-4">
          <Moon className="w-14 h-14 text-[#F472B6] animate-pulse" />
          <div className="text-xs font-black uppercase tracking-[0.25em] text-[#FBCFE8]">
            Naredno veče
          </div>
          <h2 className="font-display text-5xl sm:text-7xl font-black text-[#FDE047] leading-none">
            Petak uveče · 20:15
          </h2>
          <p className="text-sm text-[#E2E8F0] font-semibold">
            Piše drugarici Cici za izlazak u grad...
          </p>
        </div>
      )}

      {/* PHONE CLOSE-UP OVERLAY */}
      {showPhoneOverlay && (
        <div className="fixed inset-0 z-50 flex flex-col md:flex-row items-center justify-center p-4 sm:p-6 bg-[#050816]/55 backdrop-blur-[2px] gap-4 md:gap-0">
          {/* Smiling avatar + cat on chest + eye hearts */}
          <div className="hidden md:flex flex-col items-center mr-10 lg:mr-16 relative">
            <div
              aria-hidden="true"
              className="pointer-events-none absolute -right-4 top-6 w-56 h-56 rounded-full bg-[radial-gradient(circle,rgba(224,242,254,0.48)_0%,rgba(244,114,182,0.28)_45%,transparent_72%)] blur-xl"
            />
            <div className="relative">
              <SimsAvatarSvg
                config={chosenOutfit}
                mood="happy"
                hidePlumbob
                className="h-[340px] lg:h-[410px] w-auto brightness-[1.1] drop-shadow-[0_18px_36px_rgba(244,114,182,0.4)]"
              />
              {showEyeHearts && <EyeHeartsBurst />}
              {beat !== 'CICI_CHAT' && (
                <div className="absolute left-1/2 -translate-x-1/2 top-[43%] rotate-[88deg] scale-[0.72]">
                  <div className="movie-cat-purr">
                    <SimsCatSvg
                      config={catConfig}
                      className="w-20 h-auto drop-shadow-[0_6px_12px_rgba(0,0,0,0.55)]"
                    />
                  </div>
                </div>
              )}
            </div>
          </div>

          {/* Pink-cased iPhone */}
          <div className="movie-phone-enter relative">
            {showEyeHearts && (
              <div className="md:hidden absolute -left-8 -top-6 z-40 pointer-events-none">
                <div className="relative w-24 h-28 flex items-end justify-center">
                  <SimsAvatarSvg
                    config={chosenOutfit}
                    mood="happy"
                    hidePlumbob
                    className="h-28 w-auto drop-shadow-[0_8px_18px_rgba(244,114,182,0.65)]"
                  />
                  <EyeHeartsBurst scaleClass="scale-75" />
                </div>
              </div>
            )}

            <span className="absolute -left-[4px] top-[128px] w-[5px] h-7 rounded-l-md bg-[#F472B6] border border-[#BE185D]/50" />
            <span className="absolute -left-[4px] top-[168px] w-[5px] h-11 rounded-l-md bg-[#F472B6] border border-[#BE185D]/50" />
            <span className="absolute -left-[4px] top-[222px] w-[5px] h-11 rounded-l-md bg-[#F472B6] border border-[#BE185D]/50" />
            <span className="absolute -right-[4px] top-[178px] w-[5px] h-14 rounded-r-md bg-[#F472B6] border border-[#BE185D]/50" />

            <div className="relative w-[308px] sm:w-[348px] h-[618px] sm:h-[678px] max-h-[88vh] rounded-[50px] p-[9px] bg-gradient-to-br from-[#FBCFE8] via-[#F472B6] to-[#DB2777] shadow-[0_32px_90px_rgba(0,0,0,0.85),0_0_48px_rgba(244,114,182,0.38),inset_0_2px_6px_rgba(255,255,255,0.65)]">
              <div className="w-full h-full rounded-[41px] p-[5px] bg-[#090B10] shadow-inner">
                <div className="relative w-full h-full rounded-[36px] overflow-hidden flex flex-col bg-[#060C1F]">
                  {(beat === 'PHONE_LOW_BATTERY' || beat === 'PHONE_SNAP_NOTIF') && (
                    <PhoneLockScreenWallpaper />
                  )}

                  {/* SNAPCHAT ACCEPT FRIEND REQUEST */}
                  {beat === 'SNAP_OPEN' && (
                    <div className="absolute inset-0 bg-[#FFFFFF] text-[#111827] flex flex-col pt-12 px-4 pb-5">
                      <div className="flex items-center justify-between pb-3 border-b border-black/10">
                        <div className="w-8 h-8 rounded-full bg-[#F1F5F9] flex items-center justify-center">
                          <ChevronLeft className="w-5 h-5 text-[#111827]" />
                        </div>
                        <span className="text-[16px] font-extrabold tracking-tight">Added Me</span>
                        <div className="w-8 h-8 rounded-full bg-[#FFFC00] flex items-center justify-center">
                          <SnapchatGhostIcon className="w-7 h-7 border-none shadow-none" />
                        </div>
                      </div>
                      <div className="mt-4 text-[11px] font-bold uppercase tracking-wider text-[#64748B]">
                        New Friend Request
                      </div>
                      <div className="mt-2.5 rounded-2xl bg-[#F8FAFC] border border-black/8 p-3.5 shadow-sm flex items-center gap-3">
                        <div className="w-12 h-12 rounded-full bg-gradient-to-br from-[#FFFC00] to-[#F59E0B] border-2 border-black/10 flex items-center justify-center font-black text-base text-[#111827] shrink-0">
                          NT
                        </div>
                        <div className="flex-1 min-w-0 text-left">
                          <div className="text-[14px] font-black text-[#0F172A] truncate">
                            Nebojša Tomić
                          </div>
                          <div className="text-[12px] font-semibold text-[#64748B] truncate">
                            nebojsatomic4
                          </div>
                        </div>
                        <button
                          type="button"
                          onClick={() => {
                            setSnapAccepted(true);
                            window.setTimeout(() => setBeat('SNAP_CHAT'), 400);
                          }}
                          className={`px-3.5 py-2 rounded-full text-[12px] font-extrabold flex items-center gap-1 transition-all cursor-pointer shrink-0 ${
                            snapAccepted
                              ? 'bg-[#22C55E] text-white scale-105'
                              : 'bg-[#7C3AED] text-white'
                          }`}
                        >
                          {snapAccepted ? (
                            <>
                              <Check className="w-3.5 h-3.5 stroke-[3]" />
                              Added
                            </>
                          ) : (
                            <>
                              <UserPlus className="w-3.5 h-3.5" />
                              Accept
                            </>
                          )}
                        </button>
                      </div>
                    </div>
                  )}

                  {/* SNAPCHAT FULL SCRIPTED CHAT */}
                  {beat === 'SNAP_CHAT' && (
                    <div className="absolute inset-0 bg-[#FFFFFF] text-[#111827] flex flex-col pt-12 pb-6">
                      <div className="flex items-center justify-between px-4 pb-3 border-b border-black/10">
                        <div className="flex items-center gap-2.5 min-w-0">
                          <ChevronLeft className="w-5 h-5 text-[#64748B] shrink-0" />
                          <div className="w-9 h-9 rounded-full bg-gradient-to-br from-[#FFFC00] to-[#F59E0B] border border-black/10 flex items-center justify-center font-black text-xs text-[#111827] shrink-0">
                            NT
                          </div>
                          <div className="min-w-0 text-left">
                            <div className="text-[14px] font-black leading-tight truncate">
                              nebojsatomic4
                            </div>
                            <div className="text-[10px] font-bold text-[#10B981]">
                              Četvrtak · Online
                            </div>
                          </div>
                        </div>
                        <SnapchatGhostIcon className="w-7 h-7" />
                      </div>

                      <div
                        ref={snapScrollRef}
                        className="flex-1 overflow-y-auto px-3.5 py-3 space-y-2 text-left"
                      >
                        {SNAP_MESSAGES.slice(0, visibleSnapMsgs).map((msg) => {
                          const isHer = msg.sender === 'her';
                          return (
                            <div key={msg.id} className="movie-msg-in space-y-0.5">
                              <div
                                className={`text-[9px] font-black tracking-wider ${
                                  isHer ? 'text-[#E11D48]' : 'text-[#2563EB]'
                                }`}
                              >
                                {msg.label}
                              </div>
                              <div
                                className={`border-l-[3px] pl-2.5 py-1 text-[12.5px] font-semibold leading-snug text-[#0F172A] ${
                                  isHer
                                    ? 'border-[#E11D48] bg-[#FFF1F2]/70 rounded-r-lg'
                                    : 'border-[#2563EB] bg-[#EFF6FF]/70 rounded-r-lg'
                                }`}
                              >
                                {msg.text}
                              </div>
                            </div>
                          );
                        })}

                        {visibleSnapMsgs < SNAP_MESSAGES.length && (
                          <div className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-full bg-[#F1F5F9]">
                            <span className="w-1.5 h-1.5 rounded-full bg-[#94A3B8] animate-bounce" />
                            <span
                              className="w-1.5 h-1.5 rounded-full bg-[#94A3B8] animate-bounce"
                              style={{ animationDelay: '160ms' }}
                            />
                            <span
                              className="w-1.5 h-1.5 rounded-full bg-[#94A3B8] animate-bounce"
                              style={{ animationDelay: '320ms' }}
                            />
                          </div>
                        )}
                      </div>

                      <div className="px-3.5 pt-2 border-t border-black/10 flex items-center gap-2">
                        <div className="w-9 h-9 rounded-full bg-[#F1F5F9] flex items-center justify-center shrink-0">
                          <Camera className="w-4 h-4 text-[#334155]" />
                        </div>
                        <div className="flex-1 h-9 rounded-full bg-[#F1F5F9] px-3.5 flex items-center text-[12px] font-semibold text-[#94A3B8]">
                          Send a chat
                        </div>
                        <div className="w-9 h-9 rounded-full bg-[#0EA5E9] flex items-center justify-center shrink-0">
                          <Send className="w-4 h-4 text-white" />
                        </div>
                      </div>
                    </div>
                  )}

                  {/* INSTAGRAM LOADING */}
                  {beat === 'IG_LOADING' && (
                    <div className="absolute inset-0 bg-[#FFFFFF] flex flex-col items-center justify-between pt-20 pb-8 px-6">
                      <div />
                      <div className="flex flex-col items-center gap-5">
                        <div className="relative">
                          <div className="absolute -inset-4 rounded-[36px] border-4 border-transparent border-t-[#D6249F] border-r-[#FD5949] animate-spin opacity-80" />
                          <InstagramLogoSvg className="w-24 h-24 movie-ig-pulse drop-shadow-[0_10px_28px_rgba(214,36,159,0.35)]" />
                        </div>
                        <div className="text-[13px] font-bold tracking-wide text-[#64748B] animate-pulse">
                          Učitavanje...
                        </div>
                      </div>
                      <div className="flex flex-col items-center gap-0.5 select-none">
                        <span className="text-[10px] font-medium text-[#94A3B8]">from</span>
                        <span className="text-[13px] font-extrabold tracking-wide bg-gradient-to-r from-[#285AEB] via-[#D6249F] to-[#FD5949] bg-clip-text text-transparent">
                          Meta
                        </span>
                      </div>
                    </div>
                  )}

                  {/* INSTAGRAM SEARCH: types tomicnebojsa4 */}
                  {beat === 'IG_SEARCH' && (
                    <div className="absolute inset-0 bg-[#FFFFFF] text-[#111827] flex flex-col pt-12 px-4 pb-6 text-left">
                      <div className="flex items-center gap-2 rounded-xl bg-[#F1F5F9] px-3 py-2 border border-black/5">
                        <Search className="w-4 h-4 text-[#64748B] shrink-0" />
                        <span className="text-[13px] font-semibold text-[#0F172A] truncate">
                          {IG_HANDLE.slice(0, igTypedCount)}
                          <span className="inline-block w-[2px] h-3.5 bg-[#2563EB] ml-0.5 animate-pulse align-middle" />
                        </span>
                      </div>

                      {igTypedCount >= 5 && (
                        <button
                          type="button"
                          onClick={() => setBeat('IG_PROFILE')}
                          className="mt-4 flex items-center gap-3 p-2.5 rounded-xl hover:bg-[#F8FAFC] transition-colors cursor-pointer movie-msg-in"
                        >
                          <NebojsaIgAvatar className="w-12 h-12" />
                          <div className="min-w-0 text-left">
                            <div className="text-[13px] font-black text-[#0F172A] truncate">
                              {IG_HANDLE}
                            </div>
                            <div className="text-[11px] font-semibold text-[#64748B] truncate">
                              Nebojsa Tomic · 355 pratitelja
                            </div>
                          </div>
                        </button>
                      )}
                    </div>
                  )}

                  {/* INSTAGRAM PROFILE: exact dark-mode reproduction of IMG_4468 (NO suggested accounts!) */}
                  {beat === 'IG_PROFILE' && (
                    <div className="absolute inset-0 bg-[#0B0F14] text-white flex flex-col pt-12 pb-6 text-left">
                      {/* Header */}
                      <div className="flex items-center justify-between px-4 pb-3">
                        <ChevronLeft className="w-6 h-6 text-white stroke-[2.2]" />
                        <span className="text-[15px] font-bold tracking-tight text-white">
                          {IG_HANDLE}
                        </span>
                        <MoreHorizontal className="w-5 h-5 text-white" />
                      </div>

                      {/* Avatar + Name + Stats */}
                      <div className="flex items-center gap-4 px-4 pt-2">
                        <NebojsaIgAvatar className="w-[74px] h-[74px]" />

                        <div className="flex-1 min-w-0">
                          <div className="text-[13.5px] font-bold text-white leading-tight mb-2">
                            Nebojsa Tomic
                          </div>
                          <div className="grid grid-cols-3 text-left gap-1">
                            <div>
                              <div className="text-[14.5px] font-bold leading-tight text-white">0</div>
                              <div className="text-[10.5px] font-medium text-[#D1D5DB]">objave</div>
                            </div>
                            <div>
                              <div className="text-[14.5px] font-bold leading-tight text-white">355</div>
                              <div className="text-[10.5px] font-medium text-[#D1D5DB]">pratitelja</div>
                            </div>
                            <div>
                              <div className="text-[14.5px] font-bold leading-tight text-white">371</div>
                              <div className="text-[10.5px] font-medium text-[#D1D5DB]">pratim</div>
                            </div>
                          </div>
                        </div>
                      </div>

                      {/* Bio */}
                      <div className="mt-3 px-4 space-y-0.5 text-[12px] leading-snug">
                        <div className="font-normal text-white">愛|平和| 信頼</div>
                        <div className="font-normal text-white">
                          8 <span className="text-[#70A4FF] font-medium">@susica_1929</span>
                        </div>
                        <div className="font-semibold text-white pt-0.5">Pogledajte prijevod</div>
                      </div>

                      {/* Prati button (#4A5DF9) */}
                      <div className="px-4 mt-3.5">
                        <button
                          type="button"
                          onClick={() => setIgRequested(true)}
                          className={`w-full py-2 rounded-[9px] text-[13px] font-semibold transition-all duration-300 cursor-pointer flex items-center justify-center gap-1.5 ${
                            igRequested
                              ? 'bg-[#262B35] text-white border border-white/10'
                              : 'bg-[#4A5DF9] text-white hover:brightness-110'
                          }`}
                        >
                          {igRequested ? (
                            <>
                              <Check className="w-3.5 h-3.5 stroke-[2.5]" />
                              Zatraženo
                            </>
                          ) : (
                            'Prati'
                          )}
                        </button>
                      </div>

                      {/* 3-tab icon strip */}
                      <div className="mt-6 grid grid-cols-3 border-b border-white/10">
                        <div className="flex items-center justify-center py-2.5 border-b-[1.5px] border-white">
                          <Grid3X3 className="w-5 h-5 text-white" />
                        </div>
                        <div className="flex items-center justify-center py-2.5">
                          <Repeat2 className="w-5 h-5 text-[#6B7280]" />
                        </div>
                        <div className="flex items-center justify-center py-2.5">
                          <SquareUser className="w-5 h-5 text-[#6B7280]" />
                        </div>
                      </div>

                      {/* Private profile lock notice */}
                      <div className="flex-1 flex flex-col items-center justify-center px-6 text-center gap-2.5">
                        <div className="w-16 h-16 rounded-full border-[1.8px] border-white/90 flex items-center justify-center">
                          <Lock className="w-7 h-7 text-white stroke-[1.7]" />
                        </div>
                        <div className="text-[16px] font-bold text-white leading-tight mt-0.5">
                          Ovo je privatni profil
                        </div>
                        <div className="text-[11.5px] text-[#9CA3AF] leading-snug max-w-[230px]">
                          Počnite pratiti ovaj profil kako biste vidjeli fotografije i videozapise koje objavljuje.
                        </div>
                      </div>
                    </div>
                  )}

                  {/* FRIDAY EVENING: MESSENGER CHAT WITH CICI */}
                  {beat === 'CICI_CHAT' && (
                    <div className="absolute inset-0 bg-[#FFFFFF] text-[#111827] flex flex-col pt-12 pb-6">
                      <div className="flex items-center justify-between px-4 pb-3 border-b border-black/10">
                        <div className="flex items-center gap-2.5">
                          <ChevronLeft className="w-5 h-5 text-[#EC4899]" />
                          <CiciPhotoAvatar className="w-9 h-9" />
                          <div className="text-left">
                            <div className="text-[14px] font-black leading-tight">Cici</div>
                            <div className="text-[10px] font-bold text-[#10B981]">
                              Petak · Aktivna sada
                            </div>
                          </div>
                        </div>
                        <span className="text-[10px] font-extrabold text-[#A855F7] bg-[#F3E8FF] px-2 py-0.5 rounded-full">
                          Poruke
                        </span>
                      </div>

                      <div className="flex-1 overflow-y-auto px-3.5 py-4 space-y-2.5">
                        {CICI_MESSAGES.slice(0, visibleCiciMsgs).map((msg) => {
                          const isHer = msg.sender === 'her';
                          return (
                            <div
                              key={msg.id}
                              className={`flex ${isHer ? 'justify-end' : 'justify-start'} movie-msg-in`}
                            >
                              <div
                                className={`max-w-[82%] px-3.5 py-2.5 rounded-2xl text-[13px] font-semibold leading-snug text-left shadow-sm ${
                                  isHer
                                    ? 'bg-gradient-to-r from-[#EC4899] to-[#8B5CF6] text-white rounded-br-sm'
                                    : 'bg-[#F1F5F9] text-[#0F172A] rounded-bl-sm'
                                }`}
                              >
                                {msg.text}
                              </div>
                            </div>
                          );
                        })}
                      </div>

                      {visibleCiciMsgs >= CICI_MESSAGES.length && (
                        <div className="px-4 pt-2">
                          <button
                            type="button"
                            onClick={() => setBeat('OUTFIT_PICKER')}
                            className="w-full py-2.5 rounded-xl bg-gradient-to-r from-[#EC4899] to-[#F59E0B] text-white text-[12.5px] font-extrabold shadow-md cursor-pointer"
                          >
                            Izaberi autfit za Trezor →
                          </button>
                        </div>
                      )}
                    </div>
                  )}

                  {/* Status bar */}
                  <div
                    className={`relative z-20 flex items-center justify-between px-5 pt-3.5 text-[11px] font-bold ${
                      isLightStatusBar ? 'text-[#0F172A]' : 'text-white/95'
                    }`}
                  >
                    <span className="truncate max-w-[78px]">
                      {isLightStatusBar || beat === 'IG_PROFILE'
                        ? statusClock
                        : playerName?.trim() || 'A1 SRB'}
                    </span>
                    <div className="w-22 h-6 rounded-full bg-black border border-white/10 shadow-inner" />
                    <div className="flex items-center gap-1.5">
                      <Wifi className="w-3.5 h-3.5" />
                      <RedBattery20Icon dark={isLightStatusBar} />
                    </div>
                  </div>

                  {/* Lock screen time + date */}
                  {(beat === 'PHONE_LOW_BATTERY' || beat === 'PHONE_SNAP_NOTIF') && (
                    <>
                      <div className="relative z-10 text-center pt-9 sm:pt-11 px-5">
                        <div className="inline-flex items-center gap-1.5 text-sm sm:text-base font-semibold tracking-wide text-[#E0F2FE] drop-shadow-[0_2px_10px_rgba(0,0,0,0.8)]">
                          <Moon className="w-4 h-4 text-[#FDE047]" />
                          <span>Četvrtak, 16. jul</span>
                        </div>
                        <div className="font-sans text-[72px] sm:text-[82px] font-bold tracking-tight text-white/95 leading-none mt-1 drop-shadow-[0_6px_22px_rgba(0,0,0,0.7)] tabular-nums">
                          23:24
                        </div>
                      </div>

                      {beat === 'PHONE_SNAP_NOTIF' && (
                        <button
                          type="button"
                          onClick={() => setBeat('SNAP_OPEN')}
                          className="relative z-10 px-3.5 mt-7 sm:mt-8 w-full text-left cursor-pointer"
                        >
                          <div className="movie-snap-pop rounded-[22px] bg-[#141720]/84 backdrop-blur-xl border border-[#FFFC00]/60 p-3.5 shadow-[0_14px_34px_rgba(0,0,0,0.65),0_0_26px_rgba(255,252,0,0.24)] flex items-start gap-3">
                            <SnapchatGhostIcon className="w-10 h-10 mt-0.5" />
                            <div className="flex-1 min-w-0 text-left">
                              <div className="flex items-center justify-between gap-2">
                                <span className="text-[12px] font-extrabold text-[#FFFC00] tracking-wide">
                                  Snapchat
                                </span>
                                <span className="text-[10px] font-medium text-white/60">sada</span>
                              </div>
                              <div className="text-[14px] sm:text-[15px] font-black text-white leading-snug mt-0.5 truncate">
                                nebojsatomic4
                              </div>
                              <div className="text-[12px] font-semibold text-white/90 leading-snug">
                                added you on Snapchat!
                              </div>
                            </div>
                          </div>
                        </button>
                      )}

                      <div className="relative z-10 mt-auto pb-3 px-8 flex flex-col items-center gap-4">
                        <div className="w-full flex items-center justify-between">
                          <div className="w-11 h-11 rounded-full bg-black/45 backdrop-blur-md border border-white/15 flex items-center justify-center">
                            <span className="w-2.5 h-4 rounded-sm border-2 border-white/90" />
                          </div>
                          <div className="w-11 h-11 rounded-full bg-black/45 backdrop-blur-md border border-white/15 flex items-center justify-center">
                            <span className="w-5 h-3.5 rounded-sm border-2 border-white/90 flex items-center justify-center">
                              <span className="w-1.5 h-1.5 rounded-full bg-white/90" />
                            </span>
                          </div>
                        </div>
                        <div className="w-32 h-1.5 rounded-full bg-white/80" />
                      </div>
                    </>
                  )}

                  {/* FIRST: Authentic iPhone 20% Low Battery alert */}
                  {beat === 'PHONE_LOW_BATTERY' && (
                    <div className="absolute inset-0 z-30 bg-black/38 backdrop-blur-[1.5px] flex items-center justify-center p-5">
                      <div className="movie-ios-alert w-full max-w-[248px] rounded-[16px] bg-[#F2F2F7]/94 text-[#111827] overflow-hidden shadow-[0_20px_50px_rgba(0,0,0,0.65)] text-center">
                        <div className="px-4 pt-5 pb-4">
                          <div className="text-[16px] font-bold tracking-tight leading-snug">
                            Low Battery
                          </div>
                          <div className="text-[12.5px] font-medium text-[#1F2937] mt-1 leading-snug">
                            20% of battery remaining
                          </div>
                        </div>
                        <button
                          type="button"
                          onClick={() => setBeat('PHONE_SNAP_NOTIF')}
                          className="w-full py-2.5 border-t border-black/15 text-[15px] font-medium text-[#007AFF] hover:bg-black/5 active:bg-black/10 transition-colors cursor-pointer"
                        >
                          Low Power Mode
                        </button>
                        <button
                          type="button"
                          onClick={() => setBeat('PHONE_SNAP_NOTIF')}
                          className="w-full py-2.5 border-t border-black/15 text-[15px] font-semibold text-[#007AFF] hover:bg-black/5 active:bg-black/10 transition-colors cursor-pointer"
                        >
                          Close
                        </button>
                      </div>
                    </div>
                  )}

                  {(isLightStatusBar || beat === 'IG_PROFILE') && (
                    <div className="relative z-20 mt-auto pb-2 flex justify-center pointer-events-none">
                      <div
                        className={`w-28 h-1 rounded-full ${
                          beat === 'IG_PROFILE' ? 'bg-white/75' : 'bg-black/25'
                        }`}
                      />
                    </div>
                  )}
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Subtle bottom-right skip control (Ponovi film removed until movie is complete) */}
      <div className="fixed bottom-4 right-4 z-50 flex items-center gap-2 opacity-45 hover:opacity-100 transition-opacity">
        <button
          type="button"
          onClick={handleSkipBeat}
          aria-label="Sledeća scena"
          className="inline-flex items-center gap-1.5 px-3 py-2 rounded-full bg-black/55 hover:bg-black/80 border border-white/15 text-xs font-semibold text-white cursor-pointer backdrop-blur-md"
        >
          Dalje
          <SkipForward className="w-3.5 h-3.5" />
        </button>
      </div>
    </div>
  );
}
