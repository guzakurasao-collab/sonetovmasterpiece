import { useEffect, useState } from 'react';
import { Moon, Smartphone } from 'lucide-react';
import { CharacterConfig } from '../data/characterData';
import { SimsAvatarSvg } from './SimsAvatarSvg';
import { CiciRealisticSvg } from './CiciRealisticSvg';
import { NebojsaUnlockedIgPhone } from './NebojsaUnlockedIgPhone';
import { TrezorClubScene } from './TrezorClubScene';

const IG_SCREENSHOT_URL = '/assets/aistudio/IMG_4468_df74a7f6.png';

interface CarRideFrontSceneProps {
  characterConfig: CharacterConfig;
  playerName?: string;
}

interface DialogueLine {
  id: number;
  speaker: 'A' | 'C';
  text: string;
  pose?: 'normal' | 'laugh_cry' | 'look_phone' | 'show_phone';
  durationMs: number;
}

const DIALOGUE: DialogueLine[] = [
  {
    id: 1,
    speaker: 'A',
    text: 'Gdee sii ciciiii mojaaa',
    pose: 'normal',
    durationMs: 4400,
  },
  {
    id: 2,
    speaker: 'C',
    text: 'Ma pusti me, posvađala sam se sa ovim mojim',
    pose: 'normal',
    durationMs: 5200,
  },
  {
    id: 3,
    speaker: 'A',
    text: 'Kojim sad? Podgoričaninom?',
    pose: 'laugh_cry',
    durationMs: 5200,
  },
  {
    id: 4,
    speaker: 'C',
    text: 'Ma da.. Samo me ti zezaj.. Nego čudo idemo do grada?',
    pose: 'normal',
    durationMs: 6000,
  },
  {
    id: 5,
    speaker: 'A',
    text: 'Sad ćeš da vidiš, samo ako mi je prihvatio zahtev na Instagramu, ček da vidim',
    pose: 'look_phone',
    durationMs: 6800,
  },
  {
    id: 6,
    speaker: 'A',
    text: 'Ee jesteee!!!! Vidi gaaaa',
    pose: 'show_phone',
    durationMs: 5000,
  },
];

const AFTER_PHONE_DIALOGUE: DialogueLine[] = [
  {
    id: 101,
    speaker: 'C',
    text: 'Joj opet se vučeš sa decom',
    pose: 'normal',
    durationMs: 4600,
  },
  {
    id: 102,
    speaker: 'A',
    text: 'Ćuti tiii i tvoj Crnogorčić',
    pose: 'normal',
    durationMs: 4400,
  },
  {
    id: 103,
    speaker: 'C',
    text: 'Dobro ćutim ćutim',
    pose: 'normal',
    durationMs: 4000,
  },
  {
    id: 104,
    speaker: 'A',
    text: 'PA RECI NEŠTO!? KAKO TI SE ČINI',
    pose: 'normal',
    durationMs: 4800,
  },
  {
    id: 105,
    speaker: 'C',
    text: 'Pa lep je, msm šta imam ja da komentarišem tvoj je ukus',
    pose: 'normal',
    durationMs: 5600,
  },
  {
    id: 106,
    speaker: 'A',
    text: 'Joj samo da bude večeras tamo',
    pose: 'normal',
    durationMs: 5000,
  },
];

type CarSceneStage = 'intro_dialogue' | 'phone' | 'after_phone_dialogue' | 'in_trezor';

const REAR_STARS = [
  { id: 1, left: 12, top: 20, size: 2, dur: 2.8, delay: 0.2 },
  { id: 2, left: 26, top: 14, size: 2.4, dur: 3.4, delay: 0.9 },
  { id: 3, left: 40, top: 24, size: 1.8, dur: 2.6, delay: 0.4 },
  { id: 4, left: 56, top: 16, size: 2.2, dur: 3.1, delay: 1.1 },
  { id: 5, left: 72, top: 22, size: 2, dur: 3.6, delay: 0.3 },
  { id: 6, left: 86, top: 15, size: 2.4, dur: 2.9, delay: 0.7 },
];

function LaughingTearsOverlay() {
  return (
    <div
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 z-40 flex items-start justify-center pt-[24%] sm:pt-[22%]"
    >
      <div className="relative w-32 h-24">
        {/* Crying-laughing blue tear drops shooting from both eyes */}
        <span className="absolute left-[18%] top-[18%] text-2xl sm:text-3xl animate-bounce -rotate-[32deg] drop-shadow-[0_4px_10px_rgba(56,189,248,0.7)]">
          💧
        </span>
        <span
          className="absolute right-[18%] top-[18%] text-2xl sm:text-3xl animate-bounce rotate-[32deg] drop-shadow-[0_4px_10px_rgba(56,189,248,0.7)]"
          style={{ animationDelay: '120ms' }}
        >
          💧
        </span>
        <span className="absolute left-[6%] top-[44%] text-lg animate-ping opacity-80">
          💧
        </span>
        <span
          className="absolute right-[6%] top-[44%] text-lg animate-ping opacity-80"
          style={{ animationDelay: '220ms' }}
        >
          💧
        </span>
        <span className="absolute -top-8 left-1/2 -translate-x-1/2 text-4xl sm:text-5xl drop-shadow-[0_8px_18px_rgba(0,0,0,0.6)] animate-bounce">
          😂
        </span>
      </div>
    </div>
  );
}

export function CarRideFrontScene({ characterConfig, playerName }: CarRideFrontSceneProps) {
  const [stage, setStage] = useState<CarSceneStage>('intro_dialogue');
  const [lineIdx, setLineIdx] = useState(0);
  const [afterLineIdx, setAfterLineIdx] = useState(0);

  const showUnlockedPhone = stage === 'phone';
  const isAfterPhone = stage === 'after_phone_dialogue';
  const currentDialogue = isAfterPhone ? AFTER_PHONE_DIALOGUE : DIALOGUE;
  const currentIdx = isAfterPhone ? afterLineIdx : lineIdx;

  const outfitNoCat: CharacterConfig = { ...characterConfig, catEnabled: false };
  const activeLine = currentDialogue[currentIdx];
  const isLaughCry = !isAfterPhone && activeLine?.pose === 'laugh_cry';
  const isLookingPhone = !isAfterPhone && activeLine?.pose === 'look_phone';
  const isShowingPhone = !isAfterPhone && activeLine?.pose === 'show_phone';
  const showTrezorButton = isAfterPhone && afterLineIdx === AFTER_PHONE_DIALOGUE.length - 1;

  // Auto-pace dialogue lines
  useEffect(() => {
    if (stage === 'phone' || stage === 'in_trezor') return;
    const current = currentDialogue[currentIdx];
    if (!current) return;

    if (isAfterPhone && afterLineIdx >= AFTER_PHONE_DIALOGUE.length - 1) {
      return;
    }

    const timer = window.setTimeout(() => {
      if (stage === 'intro_dialogue') {
        if (lineIdx < DIALOGUE.length - 1) {
          setLineIdx((i) => i + 1);
        } else {
          setStage('phone');
        }
      } else if (stage === 'after_phone_dialogue') {
        if (afterLineIdx < AFTER_PHONE_DIALOGUE.length - 1) {
          setAfterLineIdx((i) => i + 1);
        }
      }
    }, current.durationMs);

    return () => window.clearTimeout(timer);
  }, [stage, lineIdx, afterLineIdx, currentDialogue, currentIdx, isAfterPhone]);

  function handleAdvanceClick() {
    if (stage === 'phone' || stage === 'in_trezor') return;
    if (stage === 'intro_dialogue') {
      if (lineIdx < DIALOGUE.length - 1) {
        setLineIdx((i) => i + 1);
      } else {
        setStage('phone');
      }
      return;
    }
    if (stage === 'after_phone_dialogue' && afterLineIdx < AFTER_PHONE_DIALOGUE.length - 1) {
      setAfterLineIdx((i) => i + 1);
    }
  }

  if (stage === 'in_trezor') {
    return <TrezorClubScene characterConfig={outfitNoCat} playerName={playerName} />;
  }

  return (
    <div className="fixed inset-0 z-50 w-screen h-screen overflow-hidden bg-[#03060E] select-none flex flex-col items-center justify-center">
      {/* NIGHT EXTERIOR & FRONT WINDSHIELD */}
      <div
        onClick={handleAdvanceClick}
        className={`relative w-full h-full flex items-center justify-center transition-all duration-700 ${
          showUnlockedPhone ? 'blur-[6px] brightness-[0.55] scale-[1.06]' : 'cursor-pointer'
        }`}
      >
        <div className="absolute inset-0 bg-gradient-to-b from-[#040817] via-[#0B142C] to-[#111827]" />

        {/* Stars */}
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

        {/* Passing warm streetlamps gliding past left & right windows */}
        <div aria-hidden="true" className="pointer-events-none absolute inset-0 overflow-hidden">
          {[0, 0.8, 1.6].map((delay, idx) => (
            <div
              key={`l-${idx}`}
              className="car-lamp-left absolute left-[36%] top-[34%] flex flex-col items-center"
              style={{ animationDelay: `${delay}s` }}
            >
              <div className="w-8 h-8 rounded-full bg-[#FDE68A] shadow-[0_0_38px_18px_rgba(245,158,11,0.55)]" />
              <div className="w-1.5 h-32 bg-[#0B1120]/70" />
            </div>
          ))}
          {[0.3, 1.1, 1.9].map((delay, idx) => (
            <div
              key={`r-${idx}`}
              className="car-lamp-right absolute right-[36%] top-[34%] flex flex-col items-center"
              style={{ animationDelay: `${delay}s` }}
            >
              <div className="w-8 h-8 rounded-full bg-[#FDE68A] shadow-[0_0_38px_18px_rgba(245,158,11,0.55)]" />
              <div className="w-1.5 h-32 bg-[#0B1120]/70" />
            </div>
          ))}
          <div className="absolute left-1/2 -translate-x-1/2 top-[48%] w-[55%] h-14 bg-gradient-to-t from-[#F59E0B]/18 via-[#EF4444]/10 to-transparent blur-2xl" />
        </div>

        {/* Windshield cabin */}
        <div className="movie-car-idle relative w-full h-full max-w-[1440px] overflow-hidden">
          {/* Interior headliner */}
          <div className="absolute inset-x-0 top-0 h-[14%] bg-gradient-to-b from-[#070A12] via-[#131823] to-[#1D2433]" />

          {/* Rear window horizon behind front seats */}
          <div className="absolute left-[18%] right-[18%] top-[17%] h-[34%] rounded-t-3xl bg-gradient-to-b from-[#050B1B] via-[#0B1530] to-[#18233A] border-t-4 border-[#1B2230] shadow-inner overflow-hidden">
            <div className="absolute left-[22%] bottom-4 w-3 h-3 rounded-full bg-[#EF4444]/75 blur-[2px] animate-pulse" />
            <div
              className="absolute left-[28%] bottom-4 w-3 h-3 rounded-full bg-[#EF4444]/60 blur-[2px] animate-pulse"
              style={{ animationDelay: '300ms' }}
            />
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

          {/* LEFT SEAT (PASSENGER): Same head & shoulder scale as Cici! NO green diamond! */}
          <div className="absolute left-[2%] sm:left-[10%] md:left-[14%] bottom-[13%] sm:bottom-[12%] z-20 flex flex-col items-center">
            {/* Speech bubble for A (chosen character) */}
            {!showUnlockedPhone && activeLine?.speaker === 'A' && (
              <div className="movie-msg-in absolute -top-24 sm:-top-28 left-1/2 -translate-x-1/2 w-[240px] sm:w-[300px] z-40 pointer-events-none">
                <div className="relative rounded-2xl bg-gradient-to-br from-[#FFF1F2] to-[#FCE7F3] border-2 border-[#F472B6] px-4 py-2.5 text-[#1E1B2E] shadow-[0_12px_30px_rgba(0,0,0,0.55)] text-center">
                  <div className="text-[12.5px] sm:text-[14px] font-extrabold leading-snug">
                    {activeLine.text}
                  </div>
                  <span className="absolute -bottom-2.5 left-1/2 -translate-x-1/2 w-4 h-4 bg-[#FCE7F3] border-r-2 border-b-2 border-[#F472B6] rotate-45" />
                </div>
              </div>
            )}

            <div className="relative flex flex-col items-center">
              {/* Seat headrest & back */}
              <div
                aria-hidden="true"
                className="absolute -top-4 w-36 sm:w-44 h-32 sm:h-36 rounded-[28px] bg-gradient-to-b from-[#1F242F] to-[#11151D] border border-white/8 shadow-2xl"
              />
              <div
                aria-hidden="true"
                className="absolute bottom-0 -z-10 w-60 sm:w-76 h-56 sm:h-64 rounded-t-[44px] bg-gradient-to-b from-[#1B202B] to-[#0C0F16] border-t border-white/8"
              />

              {/* EXACT MATCHED HEIGHT CONTAINER AS CICI */}
              <div
                className={`relative h-[285px] sm:h-[340px] md:h-[385px] w-[260px] sm:w-[310px] md:w-[345px] overflow-hidden flex items-start justify-center transition-transform duration-500 ${
                  isLookingPhone
                    ? 'translate-y-2 rotate-[6deg]'
                    : isLaughCry
                      ? 'animate-bounce'
                      : activeLine?.speaker === 'A'
                        ? 'passenger-explain'
                        : ''
                }`}
              >
                <SimsAvatarSvg
                  config={{ ...outfitNoCat, headPose: 'upright' }}
                  mood="happy"
                  hidePlumbob
                  className="h-[510px] sm:h-[605px] md:h-[685px] w-auto shrink-0 -mt-[42px] sm:-mt-[50px] md:-mt-[56px] brightness-[1.06] drop-shadow-[0_14px_26px_rgba(0,0,0,0.65)]"
                />
                {isLaughCry && <LaughingTearsOverlay />}
              </div>
            </div>
          </div>

          {/* RIGHT SEAT (DRIVER - CICI): Same height as player character! */}
          <div className="absolute right-[2%] sm:right-[10%] md:right-[14%] bottom-[13%] sm:bottom-[12%] z-20 flex flex-col items-center">
            {/* Speech bubble for C (Cici) */}
            {!showUnlockedPhone && activeLine?.speaker === 'C' && (
              <div className="movie-msg-in absolute -top-24 sm:-top-28 left-1/2 -translate-x-1/2 w-[240px] sm:w-[300px] z-40 pointer-events-none">
                <div className="relative rounded-2xl bg-gradient-to-br from-[#FEF9C3] to-[#FDE68A] border-2 border-[#EAB308] px-4 py-2.5 text-[#1F2937] shadow-[0_12px_30px_rgba(0,0,0,0.55)] text-center">
                  <div className="text-[12.5px] sm:text-[14px] font-extrabold leading-snug">
                    {activeLine.text}
                  </div>
                  <span className="absolute -bottom-2.5 left-1/2 -translate-x-1/2 w-4 h-4 bg-[#FDE68A] border-r-2 border-b-2 border-[#EAB308] rotate-45" />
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
              <div
                aria-hidden="true"
                className="pointer-events-none absolute -left-8 top-10 w-44 h-44 rounded-full bg-[radial-gradient(circle,rgba(248,214,226,0.22)_0%,transparent_72%)] blur-xl"
              />

              {/* EXACT MATCHED HEIGHT WITH PLAYER CHARACTER */}
              <CiciRealisticSvg
                listening
                phoneGlow={isShowingPhone}
                className="h-[285px] sm:h-[340px] md:h-[385px] w-auto drop-shadow-[0_14px_26px_rgba(0,0,0,0.68)]"
              />

              {/* Seatbelt strap */}
              <div
                aria-hidden="true"
                className="pointer-events-none absolute right-[24%] bottom-[2%] w-4 h-36 bg-gradient-to-b from-[#2A2F3A] to-[#151820] border-x border-black/40 rotate-[24deg] rounded-sm opacity-90"
              />

              {/* Steering wheel */}
              <div className="absolute -bottom-8 sm:-bottom-10 left-1/2 -translate-x-1/2 z-30 pointer-events-none">
                <div className="cici-steer-sway relative w-44 sm:w-52 h-28 sm:h-32">
                  <svg viewBox="0 0 220 140" className="w-full h-full drop-shadow-[0_-6px_18px_rgba(0,0,0,0.85)]">
                    <ellipse cx="110" cy="92" rx="92" ry="68" fill="none" stroke="#141820" strokeWidth="17" />
                    <ellipse cx="110" cy="92" rx="92" ry="68" fill="none" stroke="#334155" strokeWidth="2.5" opacity="0.45" />
                    <path d="M22 92 L82 96" stroke="#1C222D" strokeWidth="15" strokeLinecap="round" />
                    <path d="M198 92 L138 96" stroke="#1C222D" strokeWidth="15" strokeLinecap="round" />
                    <rect x="76" y="76" width="68" height="44" rx="18" fill="#181D27" stroke="#334155" strokeWidth="1.5" />
                    <circle cx="110" cy="98" r="10" fill="none" stroke="#94A3B8" strokeWidth="2" />
                    <line x1="101" y1="100" x2="119" y2="96" stroke="#94A3B8" strokeWidth="2" />
                    <ellipse cx="42" cy="54" rx="15" ry="11" fill="#DFAC82" transform="rotate(-22 42 54)" stroke="#A66D49" strokeWidth="1.2" />
                    <ellipse cx="178" cy="54" rx="15" ry="11" fill="#DFAC82" transform="rotate(22 178 54)" stroke="#A66D49" strokeWidth="1.2" />
                  </svg>
                </div>
              </div>
            </div>
          </div>

          {/* Foreground pink-cased phone rendered ABOVE both Cici and passenger (zero clipping/glitching!) */}
          {!showUnlockedPhone && (isLookingPhone || isShowingPhone) && (
            <div
              className={`absolute z-40 pointer-events-none transition-all duration-700 ease-out ${
                isShowingPhone
                  ? 'left-1/2 -translate-x-1/2 bottom-[24%] sm:bottom-[26%] scale-110'
                  : 'left-[22%] sm:left-[26%] md:left-[28%] -translate-x-1/2 bottom-[18%] sm:bottom-[19%] scale-95'
              }`}
            >
              <div
                aria-hidden="true"
                className="absolute -inset-12 rounded-full bg-[radial-gradient(circle,rgba(244,114,182,0.42)_0%,rgba(186,230,253,0.24)_45%,transparent_72%)] blur-xl"
              />
              <div
                className={`relative w-20 sm:w-24 h-[142px] sm:h-[170px] rounded-[18px] p-[4px] bg-gradient-to-br from-[#FBCFE8] via-[#F472B6] to-[#DB2777] shadow-[0_18px_42px_rgba(0,0,0,0.88),0_0_28px_rgba(244,114,182,0.58)] transition-transform duration-500 ${
                  isShowingPhone ? 'rotate-[-4deg]' : 'rotate-[8deg]'
                }`}
              >
                <div className="w-full h-full rounded-[14px] bg-[#0B0F14] p-2 flex flex-col items-center justify-between text-white overflow-hidden">
                  <div className="w-7 h-1 rounded-full bg-black/90" />
                  <div className="flex flex-col items-center gap-1.5 my-auto w-full">
                    <div className="w-11 h-11 sm:w-12 sm:h-12 rounded-full overflow-hidden ring-1 ring-white/30 bg-[#0A192F]">
                      <svg
                        viewBox="51 327 250 250"
                        preserveAspectRatio="xMidYMid slice"
                        className="w-full h-full block"
                        aria-hidden="true"
                      >
                        <image href={IG_SCREENSHOT_URL} width="1170" height="2532" />
                      </svg>
                    </div>
                    <span className="text-[7px] sm:text-[8px] font-bold tracking-tight text-white/95 truncate max-w-full">
                      tomicnebojsa4
                    </span>
                    <div className="w-full py-0.5 rounded bg-[#262B35] text-[6.5px] font-bold text-center text-[#34D399]">
                      Praćenje ✓
                    </div>
                  </div>
                  <div className="w-8 h-0.5 rounded-full bg-white/55" />
                </div>
              </div>
            </div>
          )}

          {/* Dashboard bottom edge & wipers */}
          <div className="absolute inset-x-0 bottom-0 h-[15%] sm:h-[14%] z-30 bg-gradient-to-b from-[#171C27] via-[#0F131B] to-[#06080D] border-t-2 border-[#334155]/45 shadow-[0_-14px_40px_rgba(0,0,0,0.85)]">
            <div className="absolute right-[22%] top-2 w-40 h-5 rounded-full bg-[#38BDF8]/18 blur-md" />
            <div className="absolute left-[14%] -top-2 w-[36%] h-1.5 rounded-full bg-[#0A0D13] rotate-[-3deg]" />
            <div className="absolute right-[14%] -top-2 w-[34%] h-1.5 rounded-full bg-[#0A0D13] rotate-[3deg]" />
          </div>

          {/* White A-pillars & roof lip */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-y-0 left-0 w-10 sm:w-20 bg-gradient-to-r from-[#E2E8F0] via-[#1E2430] to-transparent z-40"
            style={{ clipPath: 'polygon(0 0, 100% 0, 48% 100%, 0 100%)' }}
          />
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-y-0 right-0 w-10 sm:w-20 bg-gradient-to-l from-[#E2E8F0] via-[#1E2430] to-transparent z-40"
            style={{ clipPath: 'polygon(0 0, 100% 0, 100% 100%, 52% 100%)' }}
          />
          <div className="pointer-events-none absolute inset-x-0 top-0 h-3 sm:h-4 bg-gradient-to-b from-[#F1F5F9] to-[#64748B]/40 z-40" />

          {/* Sweeping glass reflections */}
          <div aria-hidden="true" className="pointer-events-none absolute inset-0 overflow-hidden z-30">
            <div className="windshield-glint absolute inset-y-0 w-36 bg-gradient-to-r from-transparent via-[#FEF3C7]/35 to-transparent" />
            <div
              className="windshield-glint absolute inset-y-0 w-24 bg-gradient-to-r from-transparent via-[#BAE6FD]/20 to-transparent"
              style={{ animationDelay: '1.6s' }}
            />
          </div>
        </div>
      </div>

      {/* Subtle night vignette */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 z-40 bg-[radial-gradient(circle_at_50%_46%,transparent_54%,rgba(2,6,18,0.68)_100%)]"
      />

      {/* Minimal top pill */}
      <div className="absolute top-6 inset-x-0 z-50 flex justify-center px-4 pointer-events-none">
        <div className="inline-flex items-center gap-2 px-5 py-1.5 rounded-full bg-black/62 backdrop-blur-md border border-white/15 text-xs sm:text-sm font-extrabold tracking-wide text-[#FEF08A] shadow-lg">
          <Moon className="w-3.5 h-3.5 text-[#FDE047]" />
          <span>Na putu do Trezora</span>
        </div>
      </div>

      {/* Subtle bottom prompt during car dialogue */}
      {!showUnlockedPhone && !showTrezorButton && (
        <div className="absolute bottom-5 inset-x-0 z-50 flex justify-center pointer-events-none">
          <div className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full bg-black/55 border border-white/15 text-[11px] font-semibold text-white/75">
            {isShowingPhone ? (
              <>
                <Smartphone className="w-3.5 h-3.5 text-[#F472B6]" />
                Otvara Instagram profil...
              </>
            ) : (
              'Klikni za sledeću rečenicu'
            )}
          </div>
        </div>
      )}

      {/* Bottom-right "U trezoru" button after finishing the post-phone dialogue */}
      {showTrezorButton && (
        <button
          type="button"
          onClick={() => setStage('in_trezor')}
          className="fixed bottom-6 right-6 z-50 px-6 py-3 rounded-2xl bg-gradient-to-r from-[#FACC15] via-[#FDE047] to-[#F59E0B] text-[#111827] text-sm sm:text-base font-black tracking-wide shadow-[0_12px_32px_rgba(250,204,21,0.45)] hover:brightness-105 active:scale-95 transition cursor-pointer movie-msg-in"
        >
          u trezoru →
        </button>
      )}

      {/* UNLOCKED INSTAGRAM PROFILE OVERLAY (interactive posts + clickable highlights w/ Creator Menu audio!) */}
      {showUnlockedPhone && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#040814]/55 backdrop-blur-[2px]">
          <NebojsaUnlockedIgPhone
            onBackToCar={() => setStage('intro_dialogue')}
            onExitPhone={() => {
              setAfterLineIdx(0);
              setStage('after_phone_dialogue');
            }}
            playerName={playerName}
          />
        </div>
      )}
    </div>
  );
}
