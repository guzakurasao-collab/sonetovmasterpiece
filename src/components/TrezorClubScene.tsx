import { useEffect, useRef, useState } from 'react';
import { Music } from 'lucide-react';
import { CharacterConfig } from '../data/characterData';
import { SimsAvatarSvg } from './SimsAvatarSvg';
import { CiciRealisticSvg } from './CiciRealisticSvg';
import { PostTrezorSequence } from './PostTrezorSequence';
import { getEffectiveMusicVolume, subscribeGlobalMusicVolume } from '../utils/volumeBus';
import { popAmbientPause, pushAmbientPause } from '../utils/movieAmbientMusic';

const TREZOR_BG_URL = '/assets/aistudio/IMG_4520_c3628130.jpg';
const DUGME_AUDIO_URL =
  '/assets/aistudio/GRU_FEAT._RASTA_-_DUGME_PO_DUGME__OFFICIAL_VIDEO__2014___CRhFixF4SvQ__79a1e3dd.mp3';
const DUGME_START_SEC = 54; // 0:54
const DUGME_FADE_IN_SEC = 1.4;

interface TrezorClubSceneProps {
  characterConfig: CharacterConfig;
  playerName?: string;
}

type WalkStep = 'enter' | 'crowd' | 'stairs' | 'upstairs_done';

interface DancerDef {
  id: string;
  xPct: number;
  bottomPct: number;
  scale: number;
  shirt: string;
  hair: string;
  skin: string;
  jumpDur: number;
  jumpDelay: number;
  jumpH: number;
  armsUp: boolean;
  layer: 'balcony' | 'mid' | 'front';
  holdingLight?: boolean;
}

const DANCERS: DancerDef[] = [
  // Upper balcony above the Bulldog bar
  { id: 'b1', xPct: 68, bottomPct: 58, scale: 0.36, shirt: '#EC4899', hair: '#1E1B24', skin: '#E5B493', jumpDur: 0.68, jumpDelay: 0.05, jumpH: 7, armsUp: true, layer: 'balcony' },
  { id: 'b2', xPct: 73, bottomPct: 58, scale: 0.35, shirt: '#38BDF8', hair: '#3B261C', skin: '#DFAC82', jumpDur: 0.74, jumpDelay: 0.22, jumpH: 6, armsUp: false, layer: 'balcony' },
  { id: 'b3', xPct: 78, bottomPct: 58, scale: 0.36, shirt: '#F8FAFC', hair: '#171717', skin: '#EBC2A4', jumpDur: 0.62, jumpDelay: 0.4, jumpH: 8, armsUp: true, layer: 'balcony', holdingLight: true },
  { id: 'b4', xPct: 83, bottomPct: 58, scale: 0.35, shirt: '#A855F7', hair: '#4B2E1E', skin: '#DDA988', jumpDur: 0.79, jumpDelay: 0.14, jumpH: 6, armsUp: false, layer: 'balcony' },
  { id: 'b5', xPct: 89, bottomPct: 58, scale: 0.36, shirt: '#FACC15', hair: '#111827', skin: '#E7B99B', jumpDur: 0.66, jumpDelay: 0.52, jumpH: 8, armsUp: true, layer: 'balcony' },
  { id: 'b6', xPct: 94, bottomPct: 58, scale: 0.34, shirt: '#10B981', hair: '#271A14', skin: '#D8A27E', jumpDur: 0.71, jumpDelay: 0.33, jumpH: 7, armsUp: true, layer: 'balcony' },

  // Courtyard left & center midground
  { id: 'm1', xPct: 8, bottomPct: 22, scale: 0.78, shirt: '#F472B6', hair: '#3D2516', skin: '#E7B89A', jumpDur: 0.69, jumpDelay: 0.12, jumpH: 13, armsUp: true, layer: 'mid' },
  { id: 'm2', xPct: 15, bottomPct: 24, scale: 0.74, shirt: '#22D3EE', hair: '#141418', skin: '#DCAC8C', jumpDur: 0.76, jumpDelay: 0.34, jumpH: 12, armsUp: false, layer: 'mid', holdingLight: true },
  { id: 'm3', xPct: 22, bottomPct: 26, scale: 0.7, shirt: '#A855F7', hair: '#D6B170', skin: '#EDC2A5', jumpDur: 0.63, jumpDelay: 0.05, jumpH: 15, armsUp: true, layer: 'mid' },
  { id: 'm4', xPct: 29, bottomPct: 29, scale: 0.64, shirt: '#F8FAFC', hair: '#1F1B1A', skin: '#E1B08E', jumpDur: 0.72, jumpDelay: 0.45, jumpH: 12, armsUp: true, layer: 'mid' },
  { id: 'm5', xPct: 35, bottomPct: 31, scale: 0.6, shirt: '#EF4444', hair: '#2B1B12', skin: '#DFAD8A', jumpDur: 0.65, jumpDelay: 0.21, jumpH: 11, armsUp: false, layer: 'mid' },
  { id: 'm6', xPct: 41, bottomPct: 32, scale: 0.56, shirt: '#3B82F6', hair: '#111116', skin: '#EAC0A3', jumpDur: 0.74, jumpDelay: 0.58, jumpH: 12, armsUp: true, layer: 'mid', holdingLight: true },
  { id: 'm7', xPct: 48, bottomPct: 33, scale: 0.54, shirt: '#E879F9', hair: '#312018', skin: '#E6B799', jumpDur: 0.67, jumpDelay: 0.29, jumpH: 11, armsUp: true, layer: 'mid' },

  // Right side in front of Bulldog bar
  { id: 'm8', xPct: 71, bottomPct: 28, scale: 0.62, shirt: '#1E293B', hair: '#18181B', skin: '#DFAD8C', jumpDur: 0.71, jumpDelay: 0.17, jumpH: 12, armsUp: true, layer: 'mid' },
  { id: 'm9', xPct: 78, bottomPct: 24, scale: 0.68, shirt: '#F1F5F9', hair: '#2C1B12', skin: '#E8BB9C', jumpDur: 0.64, jumpDelay: 0.48, jumpH: 14, armsUp: true, layer: 'mid', holdingLight: true },
  { id: 'm10', xPct: 86, bottomPct: 23, scale: 0.72, shirt: '#0EA5E9', hair: '#141417', skin: '#D9A685', jumpDur: 0.78, jumpDelay: 0.09, jumpH: 11, armsUp: false, layer: 'mid' },
  { id: 'm11', xPct: 93, bottomPct: 25, scale: 0.7, shirt: '#F59E0B', hair: '#3D2619', skin: '#EAC0A1', jumpDur: 0.68, jumpDelay: 0.31, jumpH: 13, armsUp: true, layer: 'mid' },

  // Foreground depth crowd (bobbing in front as the girls walk past!)
  { id: 'f1', xPct: 5, bottomPct: -6, scale: 1.05, shirt: '#1F1B2E', hair: '#0F0D14', skin: '#C99677', jumpDur: 0.73, jumpDelay: 0.15, jumpH: 14, armsUp: true, layer: 'front' },
  { id: 'f2', xPct: 16, bottomPct: -7, scale: 1.02, shirt: '#2E1065', hair: '#1C1414', skin: '#D6A484', jumpDur: 0.66, jumpDelay: 0.42, jumpH: 16, armsUp: false, layer: 'front' },
  { id: 'f3', xPct: 62, bottomPct: -7, scale: 1.04, shirt: '#1E293B', hair: '#2A1A14', skin: '#D5A282', jumpDur: 0.7, jumpDelay: 0.27, jumpH: 15, armsUp: true, layer: 'front', holdingLight: true },
  { id: 'f4', xPct: 76, bottomPct: -6, scale: 1.08, shirt: '#4C0519', hair: '#141016', skin: '#CC9A7B', jumpDur: 0.75, jumpDelay: 0.04, jumpH: 14, armsUp: true, layer: 'front' },
  { id: 'f5', xPct: 90, bottomPct: -6, scale: 1.06, shirt: '#0F172A', hair: '#3A2318', skin: '#D7A587', jumpDur: 0.64, jumpDelay: 0.37, jumpH: 16, armsUp: false, layer: 'front' },
];

const MUSIC_NOTES = [
  { id: 1, left: 16, bottom: 42, glyph: '♪', dx: 18, dur: 2.5, delay: 0.2, color: '#67E8F9' },
  { id: 2, left: 32, bottom: 45, glyph: '♫', dx: -22, dur: 2.9, delay: 0.9, color: '#F472B6' },
  { id: 3, left: 52, bottom: 48, glyph: '♪', dx: 16, dur: 2.3, delay: 1.4, color: '#FDE047' },
  { id: 4, left: 74, bottom: 44, glyph: '♫', dx: -16, dur: 2.7, delay: 0.5, color: '#C084FC' },
  { id: 5, left: 86, bottom: 46, glyph: '♪', dx: 20, dur: 2.6, delay: 1.7, color: '#34D399' },
  { id: 6, left: 42, bottom: 44, glyph: '♫', dx: 14, dur: 2.8, delay: 1.1, color: '#FB7185' },
];

function AnimatedPartygoer({ d }: { d: DancerDef }) {
  const isFront = d.layer === 'front';
  return (
    <div
      className="trezor-crowd-jump absolute pointer-events-none select-none"
      style={
        {
          left: `${d.xPct}%`,
          bottom: `${d.bottomPct}%`,
          transform: 'translateX(-50%)',
          '--jump-dur': `${d.jumpDur}s`,
          '--jump-delay': `${d.jumpDelay}s`,
          '--jump-h': `${d.jumpH}px`,
        } as React.CSSProperties
      }
    >
      <svg
        width={Math.round(58 * d.scale)}
        height={Math.round(118 * d.scale)}
        viewBox="0 0 60 120"
        className={isFront ? 'brightness-[0.42] blur-[0.4px] drop-shadow-[0_6px_12px_rgba(0,0,0,0.85)]' : 'drop-shadow-[0_4px_10px_rgba(0,0,0,0.65)]'}
        aria-hidden="true"
      >
        {/* Left arm */}
        <g
          className="trezor-arm-wave"
          style={
            {
              transformOrigin: '16px 46px',
              '--wave-dur': `${(d.jumpDur * 0.95).toFixed(2)}s`,
              '--wave-delay': `${d.jumpDelay}s`,
            } as React.CSSProperties
          }
        >
          {d.armsUp ? (
            <>
              <path d="M16 46 Q8 28 11 12" stroke={d.skin} strokeWidth="7" strokeLinecap="round" fill="none" />
              <circle cx="11" cy="10" r="4.5" fill={d.skin} />
            </>
          ) : (
            <>
              <path d="M16 46 Q10 60 16 74" stroke={d.skin} strokeWidth="7" strokeLinecap="round" fill="none" />
              <circle cx="16" cy="75" r="4" fill={d.skin} />
            </>
          )}
        </g>

        {/* Right arm */}
        <g
          className="trezor-arm-wave"
          style={
            {
              transformOrigin: '44px 46px',
              '--wave-dur': `${(d.jumpDur * 1.05).toFixed(2)}s`,
              '--wave-delay': `${(d.jumpDelay + 0.18).toFixed(2)}s`,
            } as React.CSSProperties
          }
        >
          {d.armsUp ? (
            <>
              <path d="M44 46 Q52 26 49 11" stroke={d.skin} strokeWidth="7" strokeLinecap="round" fill="none" />
              <circle cx="49" cy="9" r="4.5" fill={d.skin} />
              {d.holdingLight && (
                <>
                  <rect x="44" y="1" width="9" height="12" rx="2" fill="#E0F2FE" />
                  <circle cx="48.5" cy="7" r="10" fill="#BAE6FD" opacity="0.4" />
                </>
              )}
            </>
          ) : (
            <>
              <path d="M44 46 Q50 58 45 72" stroke={d.skin} strokeWidth="7" strokeLinecap="round" fill="none" />
              <circle cx="45" cy="73" r="4" fill={d.skin} />
            </>
          )}
        </g>

        {/* Torso / shirt */}
        <path
          d="M15 44 Q30 38 45 44 L48 92 Q30 96 12 92 Z"
          fill={d.shirt}
          stroke="rgba(255,255,255,0.14)"
          strokeWidth="1.2"
        />
        {/* Jeans / legs */}
        <rect x="16" y="90" width="12" height="30" rx="5" fill="#1E293B" />
        <rect x="32" y="90" width="12" height="30" rx="5" fill="#1E293B" />

        {/* Head & hair */}
        <circle cx="30" cy="28" r="13" fill={d.skin} />
        <path
          d="M16 29 Q15 11 30 11 Q45 11 44 29 Q40 20 30 20 Q20 20 16 29 Z"
          fill={d.hair}
        />
        {/* Subtle club rim highlight on shoulders */}
        <path
          d="M16 44 Q30 39 44 44"
          stroke="rgba(103,232,249,0.55)"
          strokeWidth="1.8"
          fill="none"
        />
      </svg>
    </div>
  );
}

export function TrezorClubScene({ characterConfig, playerName }: TrezorClubSceneProps) {
  const [step, setStep] = useState<WalkStep>('enter');
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const blockedRef = useRef(false);

  const outfitNoCat: CharacterConfig = { ...characterConfig, catEnabled: false };

  function stopClubAudio() {
    if (audioRef.current) {
      audioRef.current.pause();
      audioRef.current.src = '';
      audioRef.current = null;
    }
    blockedRef.current = false;
  }

  const effVolRef = useRef<number>(getEffectiveMusicVolume());

  // Play bundled Gru feat. Rasta - Dugme po dugme from 0:54 while walking up through the club
  useEffect(() => {
    pushAmbientPause('trezor_dugme');
    const audio = new Audio(DUGME_AUDIO_URL);
    audio.loop = false;
    audio.preload = 'auto';
    audio.volume = 0;
    audioRef.current = audio;

    const applyEnv = () => {
      const base = effVolRef.current;
      const t = audio.currentTime;
      if (base <= 0 || t < DUGME_START_SEC - 0.35) {
        audio.volume = 0;
        return;
      }
      const since = Math.max(0, t - DUGME_START_SEC);
      const fadeIn = Math.min(1, since / DUGME_FADE_IN_SEC);
      audio.volume = Math.max(0, Math.min(1, base * fadeIn));
    };

    const seekStart = () => {
      try {
        if (audio.currentTime < DUGME_START_SEC - 0.25) {
          audio.currentTime = DUGME_START_SEC;
        }
      } catch {
        // Ignore before metadata
      }
      applyEnv();
    };

    const onEnded = () => {
      try {
        audio.currentTime = DUGME_START_SEC;
      } catch {
        // Ignore
      }
      audio.play().catch(() => {});
    };

    audio.addEventListener('loadedmetadata', seekStart);
    audio.addEventListener('ended', onEnded);
    seekStart();
    audio
      .play()
      .then(() => {
        blockedRef.current = false;
      })
      .catch(() => {
        blockedRef.current = true;
      });

    const id = window.setInterval(() => {
      if (audio.readyState >= 1 && audio.currentTime < DUGME_START_SEC - 0.35) {
        try {
          audio.currentTime = DUGME_START_SEC;
        } catch {
          // Ignore
        }
      }
      applyEnv();
    }, 60);

    const onGesture = () => {
      if (audio.paused && blockedRef.current) {
        seekStart();
        audio
          .play()
          .then(() => {
            blockedRef.current = false;
          })
          .catch(() => {});
      }
    };
    window.addEventListener('pointerdown', onGesture);
    window.addEventListener('keydown', onGesture);

    return () => {
      window.clearInterval(id);
      window.removeEventListener('pointerdown', onGesture);
      window.removeEventListener('keydown', onGesture);
      audio.removeEventListener('loadedmetadata', seekStart);
      audio.removeEventListener('ended', onEnded);
      stopClubAudio();
      popAmbientPause('trezor_dugme');
    };
  }, []);

  // Keep Trezor music volume synced live with the bottom volume key
  useEffect(() => {
    return subscribeGlobalMusicVolume((eff) => {
      effVolRef.current = eff;
    });
  }, []);

  // Stop club music immediately once the scene transitions upstairs
  useEffect(() => {
    if (step === 'upstairs_done') {
      stopClubAudio();
      popAmbientPause('trezor_dugme');
    }
  }, [step]);

  // Smooth 15-second choreography: Enter foreground → walk through crowd → climb stairs → next shot!
  useEffect(() => {
    const t1 = window.setTimeout(() => setStep('crowd'), 150);
    const t2 = window.setTimeout(() => setStep('stairs'), 7200);
    const t3 = window.setTimeout(() => setStep('upstairs_done'), 15000);
    return () => {
      window.clearTimeout(t1);
      window.clearTimeout(t2);
      window.clearTimeout(t3);
    };
  }, []);

  // Position of Cici + Chosen Character mapped precisely onto the 3:2 Trezor photo
  const walkerTransform =
    step === 'enter'
      ? { left: '26%', bottom: '-8%', scale: 0.96, opacity: 1, transitionMs: 600 }
      : step === 'crowd'
        ? { left: '54%', bottom: '32%', scale: 0.44, opacity: 1, transitionMs: 7000 }
        : step === 'stairs'
          ? { left: '64.5%', bottom: '56%', scale: 0.24, opacity: 0.85, transitionMs: 7200 }
          : { left: '66%', bottom: '61%', scale: 0.16, opacity: 0, transitionMs: 500 };

  if (step === 'upstairs_done') {
    return <PostTrezorSequence characterConfig={outfitNoCat} playerName={playerName} />;
  }

  return (
    <div
      onClick={() => {
        if (blockedRef.current && audioRef.current) {
          audioRef.current
            .play()
            .then(() => {
              blockedRef.current = false;
            })
            .catch(() => {});
        }
      }}
      className="fixed inset-0 z-50 w-screen h-screen overflow-hidden bg-[#03050C] select-none flex items-center justify-center"
    >
      {/* Soft blurred full-bleed club backdrop so there are zero hard bars on wide/tall viewports */}
      <img
        src={TREZOR_BG_URL}
        alt=""
        aria-hidden="true"
        className="absolute inset-0 w-full h-full object-cover blur-2xl brightness-[0.3] scale-110 pointer-events-none"
      />

      {/* Exact 3:2 Trezor stage matching IMG_4520_c3628130.jpg coordinates 1:1 */}
      <div className="relative w-full h-full max-w-[150vh] max-h-[66.6667vw] aspect-[3/2] overflow-hidden shadow-[0_0_90px_rgba(0,0,0,0.95)] bg-[#04070F]">
        {/* Real club photo pulsing subtly with bass */}
        <img
          src={TREZOR_BG_URL}
          alt="Klub Trezor"
          className="trezor-bass-pulse absolute inset-0 w-full h-full object-cover pointer-events-none"
        />

        {/* Atmospheric teal/violet club tint + strobe glow */}
        <div
          aria-hidden="true"
          className="trezor-strobe-glow absolute inset-0 pointer-events-none mix-blend-screen bg-[radial-gradient(circle_at_58%_24%,rgba(34,211,238,0.55)_0%,rgba(168,85,247,0.3)_38%,transparent_70%)]"
        />

        {/* Warm glowing highlight inside the two upstairs doorway windows */}
        <div
          aria-hidden="true"
          className="trezor-strobe-glow absolute left-[59%] top-[24%] w-[10%] h-[18%] rounded-md bg-[radial-gradient(circle,rgba(253,224,71,0.55)_0%,rgba(244,114,182,0.3)_55%,transparent_80%)] blur-md pointer-events-none mix-blend-screen"
        />

        {/* Sweeping Club Lasers originating from the real ceiling spotlight rig */}
        <div aria-hidden="true" className="absolute inset-0 pointer-events-none overflow-hidden mix-blend-screen">
          {/* Cyan laser from spotlight #1 */}
          <div
            className="trezor-laser-a absolute left-[56%] top-[16%] w-[16%] h-[96%] -translate-x-1/2"
            style={
              {
                background:
                  'conic-gradient(from 180deg at 50% 0%, transparent 0deg, rgba(34,211,238,0.58) 12deg, rgba(186,230,253,0.95) 16deg, rgba(34,211,238,0.58) 20deg, transparent 32deg)',
                clipPath: 'polygon(49% 0%, 51% 0%, 100% 100%, 0% 100%)',
                '--laser-dur': '2.6s',
                '--laser-delay': '0s',
              } as React.CSSProperties
            }
          />
          {/* Magenta/Pink laser from spotlight #2 */}
          <div
            className="trezor-laser-b absolute left-[62%] top-[17%] w-[18%] h-[95%] -translate-x-1/2"
            style={
              {
                background:
                  'conic-gradient(from 180deg at 50% 0%, transparent 0deg, rgba(244,114,182,0.52) 11deg, rgba(251,207,232,0.92) 16deg, rgba(236,72,153,0.52) 21deg, transparent 32deg)',
                clipPath: 'polygon(49% 0%, 51% 0%, 100% 100%, 0% 100%)',
                '--laser-dur': '3.1s',
                '--laser-delay': '0.4s',
              } as React.CSSProperties
            }
          />
          {/* Electric violet/blue beam from spotlight #3 */}
          <div
            className="trezor-laser-c absolute left-[70%] top-[15%] w-[14%] h-[98%] -translate-x-1/2"
            style={
              {
                background:
                  'conic-gradient(from 180deg at 50% 0%, transparent 0deg, rgba(139,92,246,0.55) 12deg, rgba(221,214,254,0.9) 16deg, rgba(56,189,248,0.55) 20deg, transparent 32deg)',
                clipPath: 'polygon(49% 0%, 51% 0%, 100% 100%, 0% 100%)',
                '--laser-dur': '3.7s',
                '--laser-delay': '0.8s',
              } as React.CSSProperties
            }
          />
          {/* Crisp neon green/lime razor laser beam */}
          <div
            className="trezor-laser-a absolute left-[61%] top-[17%] w-[2px] h-[95%] bg-gradient-to-b from-white via-[#4ADE80] to-transparent shadow-[0_0_14px_3px_rgba(74,222,128,0.85)]"
            style={{ '--laser-dur': '2.1s', '--laser-delay': '0.2s' } as React.CSSProperties}
          />
          {/* Crisp electric pink razor laser beam */}
          <div
            className="trezor-laser-b absolute left-[70%] top-[15%] w-[2px] h-[95%] bg-gradient-to-b from-white via-[#F472B6] to-transparent shadow-[0_0_14px_3px_rgba(244,114,182,0.85)]"
            style={{ '--laser-dur': '2.4s', '--laser-delay': '0.7s' } as React.CSSProperties}
          />
          {/* Crisp cyan laser sweeping from left courtyard */}
          <div
            className="trezor-laser-c absolute left-[42%] top-[6%] w-[2px] h-[100%] bg-gradient-to-b from-[#67E8F9] via-[#22D3EE] to-transparent shadow-[0_0_14px_3px_rgba(34,211,238,0.8)]"
            style={{ '--laser-dur': '3.4s', '--laser-delay': '0.5s' } as React.CSSProperties}
          />
          {/* Glowing spotlight lens flares right on the real rig */}
          <span className="absolute left-[60.5%] top-[17%] w-5 h-5 -translate-x-1/2 -translate-y-1/2 rounded-full bg-white shadow-[0_0_24px_10px_rgba(34,211,238,0.85)] animate-pulse" />
          <span
            className="absolute left-[69.5%] top-[15%] w-5 h-5 -translate-x-1/2 -translate-y-1/2 rounded-full bg-white shadow-[0_0_24px_10px_rgba(244,114,182,0.85)] animate-pulse"
            style={{ animationDelay: '350ms' }}
          />
          <span
            className="absolute left-[79%] top-[11%] w-4 h-4 -translate-x-1/2 -translate-y-1/2 rounded-full bg-[#FEF08A] shadow-[0_0_20px_8px_rgba(250,204,21,0.75)] animate-pulse"
            style={{ animationDelay: '700ms' }}
          />
        </div>

        {/* Balcony dancers */}
        <div className="absolute inset-0 z-10 pointer-events-none">
          {DANCERS.filter((d) => d.layer === 'balcony').map((d) => (
            <AnimatedPartygoer key={d.id} d={d} />
          ))}
        </div>

        {/* Midground jumping crowd */}
        <div className="absolute inset-0 z-20 pointer-events-none">
          {DANCERS.filter((d) => d.layer === 'mid').map((d) => (
            <AnimatedPartygoer key={d.id} d={d} />
          ))}
        </div>

        {/* CICI + CHOSEN CHARACTER walking through crowd → behind pillar → UP the staircase into the two windows! */}
        <div
          className="absolute z-[25] pointer-events-none origin-bottom"
          style={{
            left: walkerTransform.left,
            bottom: walkerTransform.bottom,
            opacity: walkerTransform.opacity,
            transform: `translateX(-50%) scale(${walkerTransform.scale})`,
            transitionProperty: 'left, bottom, transform, opacity',
            transitionDuration: `${walkerTransform.transitionMs}ms`,
            transitionTimingFunction: step === 'stairs' ? 'linear' : 'cubic-bezier(0.32, 0.08, 0.25, 1)',
          }}
        >
          <div className="trezor-walker-step flex items-end -space-x-6 drop-shadow-[0_14px_24px_rgba(0,0,0,0.92)]">
            {/* Chosen player character cropped waist-up to match Cici's scale (NO green diamond!) */}
            <div className="h-[195px] w-[155px] overflow-hidden flex items-start justify-center shrink-0">
              <SimsAvatarSvg
                config={outfitNoCat}
                mood="happy"
                hidePlumbob
                className="h-[345px] w-auto shrink-0 -mt-[28px] brightness-[1.08]"
              />
            </div>
            {/* Cici right beside her at exact same head height */}
            <CiciRealisticSvg
              listening
              className="h-[195px] w-auto shrink-0 brightness-[1.06]"
            />
          </div>
          {/* Soft floor shadow under their feet */}
          <div className="mx-auto -mt-3 w-44 h-6 rounded-full bg-black/55 blur-md" />
        </div>

        {/* Clear smooth entrance straight toward the upstairs club area */}

        {/* Foreground jumping silhouettes creating strong courtyard depth */}
        <div className="absolute inset-0 z-[35] pointer-events-none">
          {DANCERS.filter((d) => d.layer === 'front').map((d) => (
            <AnimatedPartygoer key={d.id} d={d} />
          ))}
        </div>

        {/* Rising music notes above the dancing crowd */}
        <div aria-hidden="true" className="absolute inset-0 z-40 pointer-events-none overflow-hidden">
          {MUSIC_NOTES.map((n) => (
            <span
              key={n.id}
              className="trezor-note-rise absolute font-black text-2xl sm:text-3xl drop-shadow-[0_0_10px_rgba(0,0,0,0.9)]"
              style={
                {
                  left: `${n.left}%`,
                  bottom: `${n.bottom}%`,
                  color: n.color,
                  '--note-dx': `${n.dx}px`,
                  '--note-dur': `${n.dur}s`,
                  '--note-delay': `${n.delay}s`,
                } as React.CSSProperties
              }
            >
              {n.glyph}
            </span>
          ))}
        </div>

        {/* Edge vignette */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 z-40 bg-[radial-gradient(circle_at_54%_48%,transparent_48%,rgba(2,5,14,0.72)_100%)]"
        />
      </div>

      {/* Top minimal pill */}
      <div className="absolute top-6 inset-x-0 z-50 flex justify-center px-4 pointer-events-none">
        <div className="inline-flex items-center gap-2 px-5 py-1.5 rounded-full bg-black/68 backdrop-blur-md border border-white/15 text-xs sm:text-sm font-extrabold tracking-wide text-[#FEF08A] shadow-lg">
          <Music className="w-3.5 h-3.5 text-[#F472B6] animate-pulse" />
          <span>Trezor</span>
        </div>
      </div>

      {/* Subtle bottom status line */}
      <div className="absolute bottom-5 inset-x-0 z-50 flex justify-center pointer-events-none">
        <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-black/60 border border-white/15 text-[11.5px] font-semibold text-white/85">
          {step === 'stairs'
            ? 'Staje pravo iza svog kida...'
            : 'Ulaze kroz masu u Trezor...'}
        </div>
      </div>

    </div>
  );
}
