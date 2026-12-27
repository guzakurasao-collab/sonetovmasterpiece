import { useEffect, useRef, useState } from 'react';
import { ChevronLeft, ChevronRight, Disc3, Music, Pause, Play, Volume2 } from 'lucide-react';
import { CharacterConfig } from '../data/characterData';
import { SimsAvatarSvg } from './SimsAvatarSvg';
import { NebojsaRealisticSvg } from './NebojsaRealisticSvg';
import { MusicSlotKey, loadAllPageMusic } from '../utils/musicStore';
import { getEffectiveMusicVolume, subscribeGlobalMusicVolume } from '../utils/volumeBus';
import { popAmbientPause, pushAmbientPause } from '../utils/movieAmbientMusic';
import { LakeRoadArrivalScene } from './LakeRoadArrivalScene';

interface BridgeCarDjSceneProps {
  characterConfig: CharacterConfig;
  playerName?: string;
}

interface DjTrackItem {
  slot: MusicSlotKey;
  label: string;
  fileName: string | null;
  url: string | null;
  startSeconds: number;
  endSeconds?: number;
  coverUrl?: string | null;
}

const BUILTIN_DJ_TRACKS: {
  slot: MusicSlotKey;
  label: string;
  url: string;
  startSeconds: number;
  endSeconds?: number;
}[] = [
  {
    slot: 'DJ_1',
    label: 'Neda Ukraden - Da se nađemo na pola puta',
    url: '/assets/aistudio/Neda_Ukraden_-_Da_se_nadjemo_na_pola_puta_-__Audio_2009__HD_0fedeac4.mp3',
    startSeconds: 0,
    endSeconds: 193, // 3:13
  },
  {
    slot: 'DJ_2',
    label: 'FOX X GRCA - Kocke leda',
    url: '/assets/aistudio/FOX_X_GRCA_-_KOCKE_LEDA__LuJ6JLSMXW0__6ab8390a.mp3',
    startSeconds: 0,
  },
  {
    slot: 'DJ_3',
    label: 'Buba Corelli - Između nas',
    url: '/assets/aistudio/Buba_Corelli_feat.___ONN___CHI_-_Izmedju_nas__OFFICIAL_HD_VIDEO__8e85901b.mp3',
    startSeconds: 24, // 0:24 -> end
  },
  {
    slot: 'DJ_4',
    label: "Buba Corelli - Nju bi' da ljubim",
    url: '/assets/aistudio/Buba_Corelli_-_Nju_bi__da_ljubim_c0b786b5.mp3',
    startSeconds: 20, // 0:20
    endSeconds: 230, // 3:50
  },
  {
    slot: 'DJ_5',
    label: 'Bajaga i Instruktori - Gde si',
    url: '/assets/aistudio/Bajaga_i_Instruktori_-_Gde_si_-__Audio_1993___wvP9N5GjjN8__858818b2.mp3',
    startSeconds: 0,
  },
  {
    slot: 'DJ_6',
    label: 'Gru feat. Rasta - Dugme po dugme',
    url: '/assets/aistudio/GRU_FEAT._RASTA_-_DUGME_PO_DUGME__OFFICIAL_VIDEO__2014___CRhFixF4SvQ__79a1e3dd.mp3',
    startSeconds: 0,
  },
  {
    slot: 'DJ_7',
    label: 'The Weeknd - São Paulo',
    url: '/assets/aistudio/The_Weeknd_-_S_o_Paulo__Official_Music_Video__b081bb91.mp3',
    startSeconds: 0,
    endSeconds: 190, // 3:10
  },
  {
    slot: 'DJ_8',
    label: 'Martin Garrix - High On Life',
    url: '/assets/aistudio/Martin_Garrix_feat._Bonn_-_High_On_Life__Official_Video__eee13ae1.mp3',
    startSeconds: 0,
  },
  {
    slot: 'DJ_9',
    label: 'Šaban Šaulić - Cveta',
    url: '/assets/aistudio/Saban_Saulic_-_Cveta_-__Audio_2006___W4iMxn5ktAM__80e7c1c1.mp3',
    startSeconds: 42, // 0:42
    endSeconds: 260, // 4:20
  },
  {
    slot: 'DJ_10',
    label: 'Sanja Maletić - Mlađi',
    url: '/assets/aistudio/Sanja_Maletic_-_Mladji_-__Audio_2006___s79Htc41UDg__f6803f4b.mp3',
    startSeconds: 0,
    endSeconds: 190, // 3:10
  },
  {
    slot: 'DJ_11',
    label: 'Nucci - Rajske kiše',
    url: '/assets/aistudio/NUCCI_-_RAJSKE_KISE__OFFICIAL_VIDEO__Prod._by_Jhinsen_a001a7a8.mp3',
    startSeconds: 4, // 0:04 -> end
  },
  {
    slot: 'DJ_12',
    label: 'INNA - Ruleta (feat. Erik)',
    url: '/assets/aistudio/INNA_-_Ruleta__feat._Erik___Official_Music_Video_6ec8ae7e.mp3',
    startSeconds: 12, // 0:12
    endSeconds: 110, // 1:50
  },
];

function createDefaultDjTracks(): DjTrackItem[] {
  return BUILTIN_DJ_TRACKS.map((d) => ({
    slot: d.slot,
    label: d.label,
    fileName: d.label,
    url: d.url,
    startSeconds: d.startSeconds,
    endSeconds: d.endSeconds,
  }));
}

/**
 * Animated night illustration of the Gružansko jezero lake bridge
 * faithfully modeled after the user's bridge screenshot with NO other cars.
 */
function LakeBridgeNightSvg() {
  return (
    <svg
      viewBox="0 0 1280 720"
      className="absolute inset-0 w-full h-full object-cover select-none pointer-events-none"
      preserveAspectRatio="xMidYMid slice"
      aria-label="Vožnja preko mosta na jezeru noću"
    >
      <defs>
        <linearGradient id="brSky" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#030714" />
          <stop offset="48%" stopColor="#0B1E40" />
          <stop offset="100%" stopColor="#1B3A63" />
        </linearGradient>
        <linearGradient id="brLake" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#132D4F" />
          <stop offset="40%" stopColor="#1A3F66" />
          <stop offset="100%" stopColor="#0D223B" />
        </linearGradient>
        <linearGradient id="brRoad" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#1F2530" />
          <stop offset="60%" stopColor="#181D26" />
          <stop offset="100%" stopColor="#101319" />
        </linearGradient>
        <linearGradient id="brBarrier" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#CBD5E1" />
          <stop offset="55%" stopColor="#94A3B8" />
          <stop offset="100%" stopColor="#64748B" />
        </linearGradient>
        <linearGradient id="brMoonReflect" x1="0.5" y1="0" x2="0.5" y2="1">
          <stop offset="0%" stopColor="#FEF08A" stopOpacity="0.45" />
          <stop offset="60%" stopColor="#BAE6FD" stopOpacity="0.16" />
          <stop offset="100%" stopColor="#BAE6FD" stopOpacity="0" />
        </linearGradient>
      </defs>

      {/* Sky */}
      <rect width="1280" height="335" fill="url(#brSky)" />

      {/* Soft drifting night clouds */}
      <g className="movie-cloud-drift-slow" opacity="0.2">
        <ellipse cx="260" cy="112" rx="140" ry="26" fill="#475569" />
        <ellipse cx="330" cy="96" rx="95" ry="24" fill="#64748B" />
      </g>
      <g className="movie-cloud-drift" opacity="0.16">
        <ellipse cx="980" cy="108" rx="150" ry="24" fill="#475569" />
        <ellipse cx="1040" cy="94" rx="85" ry="22" fill="#64748B" />
      </g>

      {/* Stars */}
      {[
        [80, 48, 2], [190, 82, 1.7], [320, 42, 2.2], [470, 92, 1.6], [620, 38, 2.4],
        [755, 76, 1.8], [890, 52, 2.1], [1085, 62, 1.8], [1190, 118, 2.2], [540, 128, 1.4],
      ].map(([cx, cy, r], i) => (
        <circle
          key={i}
          cx={cx}
          cy={cy}
          r={r}
          fill="#F8FAFC"
          className="hp-star"
          style={{ '--star-dur': `${2.4 + (i % 4) * 0.6}s`, '--star-delay': `${i * 0.28}s` } as React.CSSProperties}
        />
      ))}

      {/* Crescent moon above the lake */}
      <g transform="translate(860, 118)">
        <circle r="48" fill="#FEF9C3" opacity="0.12" />
        <circle r="24" fill="#FEF9C3" />
        <circle cx="9" cy="-6" r="20" fill="#0B1D3E" />
      </g>

      {/* Distant dark rolling hills & shoreline around the lake */}
      <path
        d="M 0 326 Q 110 288 220 302 Q 340 278 460 308 Q 590 296 700 318 L 1280 318 L 1280 340 L 0 340 Z"
        fill="#132232"
      />
      <path
        d="M 760 318 Q 920 272 1080 284 Q 1190 264 1280 272 L 1280 326 L 760 326 Z"
        fill="#102124"
      />

      {/* Wide calm lake (Gružansko jezero) */}
      <polygon points="340,318 1280,318 1280,552 340,378" fill="url(#brLake)" />

      {/* Moon reflection shimmering gently on water */}
      <g opacity="0.85">
        <polygon points="820,318 900,318 940,468 780,468" fill="url(#brMoonReflect)" />
        {[332, 348, 366, 388, 412, 438].map((y, idx) => (
          <rect
            key={y}
            x={826 - idx * 8}
            y={y}
            width={68 + idx * 18}
            height={3}
            rx={1.5}
            fill="#FEF9C3"
            opacity={0.42 - idx * 0.05}
            className="animate-pulse"
            style={{ animationDelay: `${idx * 220}ms` }}
          />
        ))}
      </g>

      {/* EMPTY bridge asphalt deck stretching cleanly toward vanishing point left (ZERO other cars!) */}
      <polygon points="0,336 92,336 1280,564 1280,720 0,720" fill="url(#brRoad)" />

      {/* Solid white right shoulder line */}
      <line x1="86" y1="336" x2="1180" y2="594" stroke="#E2E8F0" strokeWidth="7" opacity="0.8" />
      {/* Animated dashed center line giving smooth driving sensation */}
      <line
        x1="28"
        y1="336"
        x2="510"
        y2="720"
        stroke="#E2E8F0"
        strokeWidth="6"
        strokeDasharray="46 38"
        opacity="0.72"
        className="bridge-lane-move"
      />

      {/* White concrete Jersey barrier wall running straight across the bridge */}
      <polygon points="74,335 1280,548 1280,624 68,342" fill="url(#brBarrier)" stroke="#475569" strokeWidth="1.5" />
      {/* Weathering stripe shadow along barrier base */}
      <line x1="68" y1="342" x2="1280" y2="624" stroke="#334155" strokeWidth="3" opacity="0.55" />

      {/* Iconic rust-red / terracotta metal bridge railing stretching into distance */}
      <g>
        {/* Top double horizontal rust-red rails */}
        <line x1="78" y1="319" x2="1280" y2="482" stroke="#9A4E3B" strokeWidth="7.5" />
        <line x1="78" y1="325" x2="1280" y2="500" stroke="#C26D53" strokeWidth="3.5" />
        <line x1="78" y1="333" x2="1280" y2="538" stroke="#7F3C2C" strokeWidth="4.5" />

        {/* Vertical bridge posts gliding smoothly right-to-foreground for driving speed */}
        <g className="bridge-rail-move">
          {Array.from({ length: 24 }).map((_, i) => {
            const t = i / 23;
            const x = 90 + t * t * 1190;
            const topY = 319 + ((x - 78) / (1280 - 78)) * (482 - 319);
            const botY = 335 + ((x - 74) / (1280 - 74)) * (548 - 335);
            const w = 2.2 + t * 5.2;
            return (
              <rect
                key={i}
                x={x}
                y={topY}
                width={w}
                height={Math.max(8, botY - topY)}
                fill={i % 3 === 0 ? '#7C3828' : '#A6543F'}
                opacity={0.78 + t * 0.22}
              />
            );
          })}
        </g>
      </g>

      {/* Subtle atmospheric night vignette */}
      <radialGradient id="brVig" cx="50%" cy="50%" r="72%">
        <stop offset="56%" stopColor="#020617" stopOpacity="0" />
        <stop offset="100%" stopColor="#020617" stopOpacity="0.62" />
      </radialGradient>
      <rect width="1280" height="720" fill="url(#brVig)" />
    </svg>
  );
}

/**
 * Compact black iPhone SE (classic thick bezels + circular Home button Touch ID!)
 * featuring "AJDE DJ MEŠAJ" with arrow controls to mix & play uploaded MP3s.
 */
function BlackIphoneSePlayer({
  track,
  trackIndex,
  totalTracks,
  uploadedCount,
  isPlaying,
  onPrev,
  onNext,
  onTogglePlay,
}: {
  track: DjTrackItem;
  trackIndex: number;
  totalTracks: number;
  uploadedCount: number;
  isPlaying: boolean;
  onPrev: () => void;
  onNext: () => void;
  onTogglePlay: () => void;
}) {
  const displayName = track.fileName
    ? track.fileName.replace(/\.(mp3|m4a|wav|ogg)$/i, '')
    : `${track.label} (ubaci MP3 u 🔑)`;

  return (
    <div className="relative flex flex-col items-center">
      {/* Classic compact black iPhone SE chassis */}
      <div className="w-[154px] sm:w-[172px] rounded-[26px] bg-gradient-to-b from-[#1E2025] via-[#0B0C0F] to-[#17191E] p-[8px] border-[2px] border-[#3F4550] shadow-[0_22px_50px_rgba(0,0,0,0.88),0_0_26px_rgba(56,189,248,0.22)]">
        {/* Top thick black bezel with camera & speaker slit */}
        <div className="h-6 flex flex-col items-center justify-center gap-1">
          <span className="w-1.5 h-1.5 rounded-full bg-[#1E293B] border border-[#475569]/60" />
          <div className="flex items-center gap-1.5">
            <span className="w-1.5 h-1.5 rounded-full bg-[#0F172A] border border-[#334155]/70" />
            <span className="w-9 h-1 rounded-full bg-[#1F242C]" />
          </div>
        </div>

        {/* Classic compact 4-inch iPhone SE screen */}
        <div className="rounded-[5px] bg-gradient-to-b from-[#090B14] via-[#131830] to-[#0A0814] border border-white/10 p-2.5 text-white flex flex-col items-center text-center min-h-[192px] sm:min-h-[208px] justify-between overflow-hidden relative">
          {/* Tiny status bar */}
          <div className="w-full flex items-center justify-between text-[8px] text-white/65 font-semibold">
            <span>23:44</span>
            <span>LTE · 82%</span>
          </div>

          {/* Album disc visual */}
          <div className="relative my-1">
            <div
              className={`w-12 h-12 sm:w-14 sm:h-14 rounded-full bg-gradient-to-br from-[#2563EB] via-[#7C3AED] to-[#EC4899] flex items-center justify-center shadow-[0_0_20px_rgba(168,85,247,0.5)] ${
                isPlaying && track.url ? 'film-reel-spin' : ''
              }`}
            >
              <Disc3 className="w-7 h-7 sm:w-8 sm:h-8 text-white/95" />
            </div>
            {isPlaying && track.url && (
              <span className="absolute -top-1 -right-2 text-xs animate-bounce">♪</span>
            )}
          </div>

          {/* Song title & status */}
          <div className="w-full px-0.5">
            <div className="text-[8.5px] uppercase tracking-[0.16em] text-[#7DD3FC] font-extrabold">
              AJDE DJ MEŠAJ
            </div>
            <div className="mt-0.5 text-[10px] sm:text-[10.5px] font-bold text-white leading-tight line-clamp-2 min-h-[26px] flex items-center justify-center">
              {displayName}
            </div>
          </div>

          {/* Equalizer bars */}
          <div className="flex items-end justify-center gap-0.5 h-3 my-0.5">
            {[0, 1, 2, 3, 4, 5].map((b) => (
              <span
                key={b}
                className={`w-1 rounded-full ${
                  isPlaying && track.url
                    ? 'bg-gradient-to-t from-[#38BDF8] to-[#F472B6] talk-wave-bar'
                    : 'bg-white/25 h-1'
                }`}
                style={{
                  animationDelay: `${b * 100}ms`,
                }}
              />
            ))}
          </div>

          {/* Mini screen controls */}
          <div className="w-full flex items-center justify-between px-1 pt-0.5">
            <button
              type="button"
              onClick={onPrev}
              className="w-7 h-7 rounded-full bg-white/12 hover:bg-white/24 flex items-center justify-center transition-colors cursor-pointer"
              aria-label="Prethodna pesma"
            >
              <ChevronLeft className="w-4 h-4 text-white" />
            </button>
            <button
              type="button"
              onClick={onTogglePlay}
              className="w-8 h-8 rounded-full bg-gradient-to-r from-[#2563EB] to-[#EC4899] hover:brightness-110 flex items-center justify-center shadow-md cursor-pointer"
              aria-label={isPlaying ? 'Pauziraj' : 'Pusti pesmu'}
            >
              {isPlaying ? (
                <Pause className="w-3.5 h-3.5 text-white" />
              ) : (
                <Play className="w-3.5 h-3.5 text-white ml-0.5" />
              )}
            </button>
            <button
              type="button"
              onClick={onNext}
              className="w-7 h-7 rounded-full bg-white/12 hover:bg-white/24 flex items-center justify-center transition-colors cursor-pointer"
              aria-label="Sledeća pesma"
            >
              <ChevronRight className="w-4 h-4 text-white" />
            </button>
          </div>

          <div className="text-[7.5px] text-white/45 font-medium">
            {uploadedCount > 0 ? `${trackIndex + 1} / ${totalTracks}` : 'Ključić 1604 · MP3'}
          </div>
        </div>

        {/* Classic circular iPhone SE Touch ID Home Button */}
        <div className="h-9 flex items-center justify-center">
          <div className="w-7 h-7 rounded-full bg-[#090A0D] border-[1.8px] border-[#4B5563] shadow-inner" />
        </div>
      </div>
    </div>
  );
}

export function BridgeCarDjScene({ characterConfig, playerName }: BridgeCarDjSceneProps) {
  const heroName = playerName?.trim() || 'Tvoj lik';
  const outfitNoCat: CharacterConfig = { ...characterConfig, catEnabled: false };

  const [tracks, setTracks] = useState<DjTrackItem[]>(() => createDefaultDjTracks());
  const [currentIdx, setCurrentIdx] = useState(0);
  const [isPlaying, setIsPlaying] = useState(false);
  const [noteBurst, setNoteBurst] = useState(0);
  const [droveToLake, setDroveToLake] = useState(false);
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const activeTrackRef = useRef<DjTrackItem>(createDefaultDjTracks()[0]);
  const effVolRef = useRef<number>(getEffectiveMusicVolume());
  const urlsToRevoke = useRef<string[]>([]);

  function computeTrackVolume(audio: HTMLAudioElement, item: DjTrackItem): number {
    const base = effVolRef.current;
    if (base <= 0) return 0;
    const start = Math.max(0, item.startSeconds || 0);
    const t = audio.currentTime;
    if (start > 0 && t < start - 0.35) return 0;

    const endLimit =
      item.endSeconds !== undefined
        ? item.endSeconds
        : Number.isFinite(audio.duration) && audio.duration > start + 1
          ? audio.duration
          : undefined;

    let env = 1;
    const fadeInLen = start > 0 ? 1.2 : 0.6;
    const since = Math.max(0, t - start);
    if (since < fadeInLen) {
      env = Math.min(env, since / fadeInLen);
    }
    if (endLimit !== undefined && endLimit > start + 2) {
      const rem = Math.max(0, endLimit - t);
      if (rem < 1.8) {
        env = Math.min(env, rem / 1.8);
      }
    }
    return Math.max(0, Math.min(1, base * env));
  }

  function playTrack(item: DjTrackItem) {
    activeTrackRef.current = item;
    if (!audioRef.current) {
      audioRef.current = new Audio();
      audioRef.current.preload = 'auto';
      audioRef.current.loop = false;
    }
    const audio = audioRef.current;
    if (!item.url) {
      audio.pause();
      setIsPlaying(false);
      return;
    }

    const start = Math.max(0, item.startSeconds || 0);
    audio.pause();
    audio.src = item.url;
    audio.volume = start > 0 ? 0 : effVolRef.current;

    const seekAndPlay = () => {
      try {
        if (audio.currentTime < start - 0.25 || (item.endSeconds !== undefined && audio.currentTime >= item.endSeconds)) {
          audio.currentTime = start;
        }
      } catch {
        // Ignore before metadata loads
      }
      audio.volume = computeTrackVolume(audio, item);
      audio
        .play()
        .then(() => setIsPlaying(true))
        .catch(() => setIsPlaying(false));
    };

    audio.onloadedmetadata = seekAndPlay;
    audio.onended = () => {
      try {
        audio.currentTime = start;
      } catch {
        // Ignore
      }
      audio.play().catch(() => {});
    };

    if (audio.readyState >= 1) {
      seekAndPlay();
    } else {
      audio.load();
      audio
        .play()
        .then(() => setIsPlaying(true))
        .catch(() => setIsPlaying(false));
    }
  }

  // Merge any custom uploaded DJ_1..DJ_12 overrides from IndexedDB and auto-start track 1 (Neda Ukraden)
  useEffect(() => {
    let alive = true;
    const defaults = createDefaultDjTracks();
    playTrack(defaults[0]);

    (async () => {
      try {
        const stored = await loadAllPageMusic();
        if (!alive) return;
        const created: string[] = [];
        const list: DjTrackItem[] = BUILTIN_DJ_TRACKS.map((d) => {
          const item = stored[d.slot];
          if (!item) {
            return {
              slot: d.slot,
              label: d.label,
              fileName: d.label,
              url: d.url,
              startSeconds: d.startSeconds,
              endSeconds: d.endSeconds,
            };
          }
          const url = URL.createObjectURL(item.blob);
          created.push(url);
          return {
            slot: d.slot,
            label: d.label,
            fileName: item.fileName,
            url,
            startSeconds: item.startSeconds || 0,
            endSeconds: undefined,
          };
        });
        urlsToRevoke.current = created;
        setTracks(list);

        // If the user uploaded a custom override for DJ_1, switch to it cleanly
        if (stored.DJ_1) {
          playTrack(list[0]);
        }
      } catch {
        // Ignore IDB errors gracefully
      }
    })();

    const guardId = window.setInterval(() => {
      const audio = audioRef.current;
      const item = activeTrackRef.current;
      if (!audio || !item?.url) return;
      const start = Math.max(0, item.startSeconds || 0);
      if (audio.readyState >= 1) {
        if (start > 0 && audio.currentTime < start - 0.35) {
          try {
            audio.currentTime = start;
          } catch {
            // Ignore
          }
        } else if (item.endSeconds !== undefined && audio.currentTime >= item.endSeconds - 0.05) {
          try {
            audio.currentTime = start;
          } catch {
            // Ignore
          }
          if (audio.paused) audio.play().catch(() => {});
        }
      }
      audio.volume = computeTrackVolume(audio, item);
    }, 60);

    const onGesture = () => {
      const audio = audioRef.current;
      const item = activeTrackRef.current;
      if (audio && item?.url && audio.paused) {
        const start = Math.max(0, item.startSeconds || 0);
        if (audio.readyState >= 1 && start > 0 && audio.currentTime < start - 0.3) {
          try {
            audio.currentTime = start;
          } catch {
            // Ignore
          }
        }
        audio
          .play()
          .then(() => setIsPlaying(true))
          .catch(() => {});
      }
    };
    window.addEventListener('pointerdown', onGesture, { once: true });
    window.addEventListener('keydown', onGesture, { once: true });

    return () => {
      alive = false;
      window.clearInterval(guardId);
      window.removeEventListener('pointerdown', onGesture);
      window.removeEventListener('keydown', onGesture);
      if (audioRef.current) {
        audioRef.current.pause();
        audioRef.current.src = '';
        audioRef.current.onloadedmetadata = null;
        audioRef.current.onended = null;
      }
      urlsToRevoke.current.forEach((u) => URL.revokeObjectURL(u));
      urlsToRevoke.current = [];
    };
  }, []);

  const uploadedList = tracks.filter((t) => Boolean(t.url));
  const activePool = uploadedList.length > 0 ? uploadedList : tracks;
  const safeIdx = currentIdx % activePool.length;
  const activeTrack = activePool[safeIdx];

  // Keep DJ phone music volume synced live with the bottom volume key
  useEffect(() => {
    return subscribeGlobalMusicVolume((eff) => {
      effVolRef.current = eff;
      if (audioRef.current && activeTrackRef.current) {
        audioRef.current.volume = computeTrackVolume(audioRef.current, activeTrackRef.current);
      }
    });
  }, []);

  // Pause Marina ambient music whenever a DJ track is actively playing
  useEffect(() => {
    if (isPlaying && Boolean(activeTrack?.url)) {
      pushAmbientPause('dj_car_audio');
    } else {
      popAmbientPause('dj_car_audio');
    }
    return () => {
      popAmbientPause('dj_car_audio');
    };
  }, [isPlaying, activeTrack?.url]);

  function handleEnsureTrack4() {
    const idx = activePool.findIndex((t) => t.slot === 'DJ_4');
    if (idx < 0) return;
    const target = activePool[idx];
    if (
      activeTrackRef.current?.slot === 'DJ_4' &&
      audioRef.current &&
      !audioRef.current.paused
    ) {
      return;
    }
    setCurrentIdx(idx);
    setNoteBurst((b) => b + 1);
    playTrack(target);
  }

  function handleStopDj() {
    if (audioRef.current) {
      audioRef.current.pause();
    }
    setIsPlaying(false);
  }

  function handlePrev() {
    const nextIdx = (safeIdx - 1 + activePool.length) % activePool.length;
    setCurrentIdx(nextIdx);
    setNoteBurst((b) => b + 1);
    playTrack(activePool[nextIdx]);
  }

  function handleNext() {
    const nextIdx = (safeIdx + 1) % activePool.length;
    setCurrentIdx(nextIdx);
    setNoteBurst((b) => b + 1);
    playTrack(activePool[nextIdx]);
  }

  function handleTogglePlay() {
    if (!activeTrack.url) {
      setNoteBurst((b) => b + 1);
      return;
    }
    if (!audioRef.current) {
      playTrack(activeTrack);
      return;
    }
    if (isPlaying) {
      audioRef.current.pause();
      setIsPlaying(false);
    } else {
      if (activeTrackRef.current.slot !== activeTrack.slot) {
        playTrack(activeTrack);
      } else {
        audioRef.current
          .play()
          .then(() => setIsPlaying(true))
          .catch(() => setIsPlaying(false));
      }
    }
  }

  const activeTrackTitle = activeTrack.fileName
    ? activeTrack.fileName.replace(/\.(mp3|m4a|wav|ogg)$/i, '')
    : activeTrack.label;

  if (droveToLake) {
    return (
      <LakeRoadArrivalScene
        characterConfig={outfitNoCat}
        playerName={playerName}
        djTrackLabel={activeTrackTitle}
        djHasAudio={Boolean(activeTrack.url)}
        djIsPlaying={isPlaying}
        djTrackIndex={safeIdx}
        djTotalTracks={activePool.length}
        onDjPrev={handlePrev}
        onDjNext={handleNext}
        onDjTogglePlay={handleTogglePlay}
        onDjEnsureTrack4={handleEnsureTrack4}
        onDjStop={handleStopDj}
      />
    );
  }

  return (
    <div className="fixed inset-0 z-50 w-screen h-screen overflow-hidden bg-[#020612] select-none flex items-center justify-center">
      {/* Animated lake bridge behind front windshield (NO other cars!) */}
      <LakeBridgeNightSvg />

      {/* Passing warm cabin reflection & soft bass glow when playing */}
      {isPlaying && activeTrack.url && (
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 z-10 bg-[radial-gradient(circle_at_38%_62%,rgba(56,189,248,0.16)_0%,rgba(236,72,153,0.1)_38%,transparent_68%)] trezor-bass-pulse"
        />
      )}

      {/* Silver 2003 VW Polo cabin silhouette */}
      <div className="movie-car-idle relative z-20 w-full h-full max-w-[1440px] overflow-hidden">
        {/* Interior roof headliner */}
        <div className="absolute inset-x-0 top-0 h-[12%] bg-gradient-to-b from-[#070A12] via-[#131823] to-[#1D2433]" />

        {/* Rear-view mirror */}
        <div className="absolute left-1/2 -translate-x-1/2 top-[8%] z-30 flex flex-col items-center pointer-events-none">
          <div className="w-2 h-8 bg-[#0E1117]" />
          <div className="w-36 sm:w-44 h-10 rounded-[14px] bg-gradient-to-b from-[#1E2433] to-[#0B0F17] border-2 border-[#334155]/75 shadow-[0_12px_26px_rgba(0,0,0,0.8)] flex items-center justify-center">
            <div className="w-[88%] h-[68%] rounded-[9px] bg-gradient-to-b from-[#0A1328] via-[#1B253B] to-[#0C121F]" />
          </div>
        </div>

        {/* LEFT SEAT (PASSENGER): Chosen character holding the black iPhone SE */}
        <div className="absolute left-[1%] sm:left-[8%] md:left-[12%] bottom-[13%] sm:bottom-[12%] z-20 flex flex-col items-center">
          <div className="relative flex flex-col items-center">
            <div
              aria-hidden="true"
              className="absolute -top-4 w-36 sm:w-44 h-32 sm:h-36 rounded-[28px] bg-gradient-to-b from-[#1F242F] to-[#11151D] border border-white/8 shadow-2xl"
            />
            <div
              aria-hidden="true"
              className="absolute bottom-0 -z-10 w-60 sm:w-76 h-56 sm:h-64 rounded-t-[44px] bg-gradient-to-b from-[#1B202B] to-[#0C0F16] border-t border-white/8"
            />
            <div className="relative h-[280px] sm:h-[335px] md:h-[380px] w-[250px] sm:w-[305px] md:w-[340px] overflow-hidden flex items-start justify-center">
              <SimsAvatarSvg
                config={{ ...outfitNoCat, headPose: 'upright' }}
                mood="happy"
                hidePlumbob
                className="h-[505px] sm:h-[600px] md:h-[678px] w-auto shrink-0 -mt-[42px] sm:-mt-[50px] md:-mt-[56px] brightness-[1.06] drop-shadow-[0_14px_26px_rgba(0,0,0,0.68)]"
              />
            </div>

            {/* Black iPhone SE held in front of her + floating notes */}
            <div className="absolute -right-6 sm:-right-12 md:-right-16 bottom-6 sm:bottom-8 z-30 flex flex-col items-center">
              {noteBurst > 0 && (
                <div key={noteBurst} className="pointer-events-none absolute -top-8 flex gap-2">
                  <span className="text-lg text-[#7DD3FC] animate-bounce">♪</span>
                  <span className="text-xl text-[#F472B6] animate-bounce" style={{ animationDelay: '120ms' }}>
                    ♫
                  </span>
                </div>
              )}
              <BlackIphoneSePlayer
                track={activeTrack}
                trackIndex={safeIdx}
                totalTracks={activePool.length}
                uploadedCount={uploadedList.length}
                isPlaying={isPlaying}
                onPrev={handlePrev}
                onNext={handleNext}
                onTogglePlay={handleTogglePlay}
              />
            </div>
          </div>
        </div>

        {/* RIGHT SEAT (DRIVER): Upgraded faithful Nebojša in black Puma zip hoodie */}
        <div className="absolute right-[1%] sm:right-[8%] md:right-[12%] bottom-[13%] sm:bottom-[12%] z-20 flex flex-col items-center">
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
              expression={isPlaying && activeTrack.url ? 'bigSmile' : 'smile'}
              blushing={isPlaying && Boolean(activeTrack.url)}
              className="h-[280px] sm:h-[335px] md:h-[380px] w-auto drop-shadow-[0_14px_26px_rgba(0,0,0,0.74)]"
            />

            {/* Seatbelt strap */}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute right-[24%] bottom-[2%] w-4 h-36 bg-gradient-to-b from-[#2A2F3A] to-[#151820] border-x border-black/40 rotate-[24deg] rounded-sm opacity-90"
            />

            {/* VW steering wheel with hands gripping it */}
            <div className="absolute -bottom-8 sm:-bottom-10 left-1/2 -translate-x-1/2 z-30 pointer-events-none">
              <div className="cici-steer-sway relative w-44 sm:w-52 h-28 sm:h-32">
                <svg viewBox="0 0 220 140" className="w-full h-full drop-shadow-[0_-6px_18px_rgba(0,0,0,0.85)]">
                  <ellipse cx="110" cy="92" rx="92" ry="68" fill="none" stroke="#141820" strokeWidth="17" />
                  <ellipse cx="110" cy="92" rx="92" ry="68" fill="none" stroke="#334155" strokeWidth="2.5" opacity="0.45" />
                  <path d="M22 92 L82 96" stroke="#1C222D" strokeWidth="15" strokeLinecap="round" />
                  <path d="M198 92 L138 96" stroke="#1C222D" strokeWidth="15" strokeLinecap="round" />
                  <rect x="76" y="76" width="68" height="44" rx="18" fill="#181D27" stroke="#334155" strokeWidth="1.5" />
                  <circle cx="110" cy="98" r="10.5" fill="#0F172A" stroke="#CBD5E1" strokeWidth="1.8" />
                  <text x="110" y="101.5" textAnchor="middle" fill="#E2E8F0" fontSize="9" fontWeight="900">
                    VW
                  </text>
                  <ellipse cx="42" cy="54" rx="16" ry="12" fill="#E4B397" transform="rotate(-22 42 54)" stroke="#A66D49" strokeWidth="1.3" />
                  <ellipse cx="178" cy="54" rx="16" ry="12" fill="#E4B397" transform="rotate(22 178 54)" stroke="#A66D49" strokeWidth="1.3" />
                </svg>
              </div>
            </div>
          </div>
        </div>

        {/* Dashboard bottom edge */}
        <div className="absolute inset-x-0 bottom-0 h-[15%] sm:h-[14%] z-30 bg-gradient-to-b from-[#171C27] via-[#0F131B] to-[#06080D] border-t-2 border-[#334155]/45 shadow-[0_-14px_40px_rgba(0,0,0,0.85)]">
          <div className="absolute left-[14%] -top-2 w-[36%] h-1.5 rounded-full bg-[#0A0D13] rotate-[-3deg]" />
          <div className="absolute right-[14%] -top-2 w-[34%] h-1.5 rounded-full bg-[#0A0D13] rotate-[3deg]" />
        </div>

        {/* Silver Polo A-pillars */}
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
          <div className="windshield-glint absolute inset-y-0 w-36 bg-gradient-to-r from-transparent via-[#BAE6FD]/22 to-transparent" />
        </div>
      </div>

      {/* Prominent top "AJDE DJ MEŠAJ" arrow switcher bar */}
      <div className="absolute top-5 sm:top-6 inset-x-0 z-50 flex flex-col items-center gap-2 px-4">
        <div className="inline-flex items-center gap-2 sm:gap-3 px-3 sm:px-4 py-1.5 sm:py-2 rounded-full bg-black/72 backdrop-blur-md border border-[#38BDF8]/40 shadow-[0_12px_34px_rgba(0,0,0,0.65)]">
          <button
            type="button"
            onClick={handlePrev}
            className="w-8 h-8 rounded-full bg-white/12 hover:bg-white/25 flex items-center justify-center text-[#FEF08A] transition-colors cursor-pointer"
            aria-label="Prethodna DJ pesma"
          >
            <ChevronLeft className="w-5 h-5" />
          </button>

          <div className="flex items-center gap-2 px-1">
            <Music className="w-4 h-4 text-[#F472B6]" />
            <span className="text-xs sm:text-sm font-black tracking-wider uppercase text-[#FEF08A]">
              AJDE DJ MEŠAJ
            </span>
            <Volume2 className={`w-4 h-4 ${isPlaying && activeTrack.url ? 'text-[#38BDF8] animate-pulse' : 'text-white/45'}`} />
          </div>

          <button
            type="button"
            onClick={handleNext}
            className="w-8 h-8 rounded-full bg-white/12 hover:bg-white/25 flex items-center justify-center text-[#FEF08A] transition-colors cursor-pointer"
            aria-label="Sledeća DJ pesma"
          >
            <ChevronRight className="w-5 h-5" />
          </button>
        </div>

        <div className="text-[11px] font-semibold text-white/75 bg-black/48 px-3 py-0.5 rounded-full border border-white/10">
          {heroName} i Nebojša · Na mostu ka jezeru
        </div>
      </div>

      {/* Prominent "Vozi se dalje" button — no need to wait for songs to finish! */}
      <button
        type="button"
        onClick={() => setDroveToLake(true)}
        className="fixed bottom-5 right-5 z-50 inline-flex items-center gap-2 px-6 py-3 rounded-full bg-gradient-to-r from-[#2563EB] to-[#EC4899] hover:brightness-110 text-sm sm:text-base font-extrabold text-white shadow-[0_12px_32px_rgba(37,99,235,0.48)] transition-all cursor-pointer"
      >
        <span>Vozi se dalje</span>
        <ChevronRight className="w-5 h-5" />
      </button>
    </div>
  );
}
