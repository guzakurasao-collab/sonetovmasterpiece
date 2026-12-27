import { useEffect, useRef, useState } from 'react';
import { ChevronLeft, Info, Phone, Video, Pause, Play, Send, Camera, Mic, Image as ImageIcon } from 'lucide-react';
import { CharacterConfig } from '../data/characterData';
import { BridgeCarDjScene } from './BridgeCarDjScene';
import { playMessagePopSound } from '../utils/sound';

interface SeptemberChatSceneProps {
  characterConfig: CharacterConfig;
  playerName?: string;
}

const IG_BLUE_AVATAR_SRC = '/assets/aistudio/image_37fba380.png';

type ChatFlowStage = 'pozdrav_slide' | 'chat' | 'laz_interrupt' | 'final_slide' | 'bridge_dj';

interface ChatItem {
  id: string;
  kind: 'divider' | 'msg';
  sender?: 'A' | 'S';
  text: string;
  isEmojiOnly?: boolean;
  triggerLazAfter?: boolean;
  delayMs: number;
}

const CHAT_SCRIPT: ChatItem[] = [
  { id: 'd1', kind: 'divider', text: 'Petak, 11. septembar · 23:27', delayMs: 900 },
  { id: 'm1', kind: 'msg', sender: 'A', text: 'Dečko?', delayMs: 1400 },
  { id: 'm2', kind: 'msg', sender: 'S', text: 'Da da', delayMs: 1500 },
  { id: 'm3', kind: 'msg', sender: 'A', text: 'Hvala takođe', delayMs: 1650 },
  { id: 'm4', kind: 'msg', sender: 'S', text: '🫂', isEmojiOnly: true, delayMs: 1650 },
  { id: 'm5', kind: 'msg', sender: 'A', text: 'Odmah ti preneo', delayMs: 1750 },
  { id: 'm6', kind: 'msg', sender: 'S', text: 'Pa kako drugačije', delayMs: 1750 },
  { id: 'm7', kind: 'msg', sender: 'A', text: 'Ovaaa', delayMs: 1200 },
  { id: 'm8', kind: 'msg', sender: 'A', text: 'loll', delayMs: 1300 },
  { id: 'm9', kind: 'msg', sender: 'S', text: 'Rekao je da se zoveš Anđela', delayMs: 1950 },
  { id: 'm10', kind: 'msg', sender: 'S', text: 'lol', delayMs: 1200 },
  { id: 'm11', kind: 'msg', sender: 'A', text: 'Super', delayMs: 1600 },

  { id: 'd2', kind: 'divider', text: 'Posle par minuta rasprave i dopisivanja...', delayMs: 2200 },
  { id: 'm12', kind: 'msg', sender: 'S', text: "Je l' možeš da zablejiš posle tvog grada?", delayMs: 2200 },
  { id: 'm13', kind: 'msg', sender: 'A', text: 'Ja iskreno nemam pojma kad ću kući', delayMs: 2200 },
  {
    id: 'm14',
    kind: 'msg',
    sender: 'S',
    text: "Dobro, a je l' možeš kad završiš sa gradom da napišeš poruku kad stigneš kući ili kad završiš da zablejimo?",
    delayMs: 3100,
  },
  { id: 'm15', kind: 'msg', sender: 'A', text: 'Čućemo se', delayMs: 1600 },
  { id: 'm16', kind: 'msg', sender: 'S', text: 'Važi nemoj zaboravit', delayMs: 1800 },
  { id: 'm17', kind: 'msg', sender: 'A', text: 'Oki', delayMs: 1500 },

  { id: 'd3', kind: 'divider', text: 'Posle 2 i po sata...', delayMs: 2400 },
  { id: 'm18', kind: 'msg', sender: 'S', text: 'Javi bar 10 min ranije', delayMs: 1900 },
  { id: 'm19', kind: 'msg', sender: 'A', text: 'Ne verujem da ću moći, i dalje u gradu', delayMs: 2200 },
  { id: 'm20', kind: 'msg', sender: 'S', text: 'Dobro kasnije ako budeš mogla?', delayMs: 2000 },
  { id: 'm21', kind: 'msg', sender: 'A', text: 'Pa kako sad možeš sa mnom', delayMs: 2000 },
  { id: 'm22', kind: 'msg', sender: 'S', text: 'Potreban mi je razgovor?', delayMs: 1800 },
  { id: 'm23', kind: 'msg', sender: 'S', text: 'Uvek sam mogao?', delayMs: 1650 },
  { id: 'm24', kind: 'msg', sender: 'A', text: 'Malopre si rekao ne', delayMs: 1900 },
  { id: 'm25', kind: 'msg', sender: 'S', text: 'Kad', delayMs: 1200 },
  { id: 'm26', kind: 'msg', sender: 'A', text: 'Vidi dc', delayMs: 1600 },
  {
    id: 'm27',
    kind: 'msg',
    sender: 'S',
    text: 'Pa to ne menja činjenicu da želim da te vidim?',
    delayMs: 2350,
  },
  { id: 'm28', kind: 'msg', sender: 'S', text: 'Ja samo sebi škodim sa tim', delayMs: 1900 },
  { id: 'm29', kind: 'msg', sender: 'S', text: 'A potrebno mi malo da razbistrim glavu', delayMs: 2150 },
  { id: 'm30', kind: 'msg', sender: 'A', text: 'Pa kako sad to', delayMs: 1650 },
  { id: 'm31', kind: 'msg', sender: 'S', text: 'Pa lepo', delayMs: 1500 },
  { id: 'm32', kind: 'msg', sender: 'A', text: 'Oki', delayMs: 1400 },
  {
    id: 'm33',
    kind: 'msg',
    sender: 'A',
    text: 'Krećem iz grada, hoćeš kod tvoje ulice?',
    delayMs: 2250,
  },
  { id: 'm34', kind: 'msg', sender: 'S', text: 'Kad krećeš', delayMs: 1400 },
  { id: 'm35', kind: 'msg', sender: 'A', text: 'Sad', delayMs: 1100 },
  { id: 'm36', kind: 'msg', sender: 'A', text: 'Ali vrv idem da jedem', delayMs: 1750 },
  {
    id: 'm37',
    kind: 'msg',
    sender: 'S',
    text: 'Pa to je za koliko si ispred dole da te pokupim',
    delayMs: 2300,
  },
  { id: 'm38', kind: 'msg', sender: 'A', text: 'Tako da za 10ak', delayMs: 1700 },
  { id: 'm39', kind: 'msg', sender: 'S', text: 'Važi', delayMs: 1150 },
  { id: 'm40', kind: 'msg', sender: 'S', text: 'Kad kreneš', delayMs: 1050 },
  { id: 'm41', kind: 'msg', sender: 'S', text: 'Ka mn', delayMs: 1000 },
  { id: 'm42', kind: 'msg', sender: 'S', text: 'Pusti por', delayMs: 1200 },
  { id: 'm43', kind: 'msg', sender: 'A', text: 'Krećem', delayMs: 1400 },
  { id: 'm44', kind: 'msg', sender: 'S', text: 'Vz', delayMs: 1150 },
  { id: 'm45', kind: 'msg', sender: 'A', text: 'Čekam te', delayMs: 1500 },
  { id: 'm46', kind: 'msg', sender: 'S', text: 'Ispred si?', delayMs: 1400 },
  { id: 'm47', kind: 'msg', sender: 'A', text: 'Preko puta tvoje', delayMs: 1300 },
  { id: 'm48', kind: 'msg', sender: 'A', text: 'Ulice', delayMs: 1250 },
  { id: 'm49', kind: 'msg', sender: 'S', text: 'Ok, za minut, obuvam se', delayMs: 1850 },
  { id: 'm50', kind: 'msg', sender: 'A', text: 'Oke', delayMs: 1200 },
  { id: 'm51', kind: 'msg', sender: 'A', text: 'Čekam te kod auta onda', delayMs: 1750 },
  { id: 'm52', kind: 'msg', sender: 'S', text: 'Važi al nemoj kerove da probudiš', delayMs: 2050 },
  { id: 'm53', kind: 'msg', sender: 'S', text: 'Budi tiha', delayMs: 1400 },
  {
    id: 'm54',
    kind: 'msg',
    sender: 'A',
    text: 'Ok omašila sam ulicu',
    triggerLazAfter: true,
    delayMs: 2200,
  },
  { id: 'm55', kind: 'msg', sender: 'S', text: 'Ok', delayMs: 1350 },
  { id: 'm56', kind: 'msg', sender: 'A', text: 'UPS', delayMs: 1200 },
  { id: 'm57', kind: 'msg', sender: 'A', text: 'Laju ipak', delayMs: 1450 },
  { id: 'm58', kind: 'msg', sender: 'S', text: 'Znao sam', delayMs: 1550 },
  { id: 'm59', kind: 'msg', sender: 'A', text: 'Bila i neka mačka ovde', delayMs: 1850 },
  { id: 'm60', kind: 'msg', sender: 'A', text: 'Koliko se obuvaš', delayMs: 1700 },
];

const LAZ_TRIGGER_INDEX = CHAT_SCRIPT.findIndex((i) => i.triggerLazAfter);

function NebojsaBlueIgAvatar({ size = 34 }: { size?: number }) {
  return (
    <div
      style={{ width: size, height: size }}
      className="rounded-full overflow-hidden shrink-0 ring-2 ring-[#3B82F6]/70 bg-[#040914] shadow-md"
    >
      <img
        src={IG_BLUE_AVATAR_SRC}
        alt="tomicnebojsa4"
        className="w-full h-full object-cover object-center scale-[1.08] block select-none pointer-events-none"
      />
    </div>
  );
}

export function SeptemberChatScene({ characterConfig, playerName }: SeptemberChatSceneProps) {
  const heroName = playerName?.trim() || 'Tvoj lik';
  const [flow, setFlow] = useState<ChatFlowStage>('pozdrav_slide');
  const [visibleCount, setVisibleCount] = useState(2); // divider + first "Dečko?" visible immediately on chat open
  const [isPaused, setIsPaused] = useState(false);
  const [lazShown, setLazShown] = useState(false);
  const [finalVisibleLines, setFinalVisibleLines] = useState(1);

  const scrollRef = useRef<HTMLDivElement>(null);

  const finalLines = [
    'Njih dvoje su sada u kolima, voze se...',
    'Nebojši je predivno jer opet bleji sa osobom koja mu mnogo znači, a njoj?',
    'Nikada nećemo saznati, ali hajde da vidimo šta se dalje desilo... hmmm',
  ];

  // Auto-scroll chat to newest message + play chat pop sound
  useEffect(() => {
    if (flow !== 'chat') return;
    const newest = CHAT_SCRIPT[visibleCount - 1];
    if (newest && newest.kind === 'msg') {
      playMessagePopSound(newest.sender === 'A');
    }
    const el = scrollRef.current;
    if (!el) return;
    el.scrollTo({ top: el.scrollHeight, behavior: 'smooth' });
  }, [visibleCount, flow]);

  // Auto-reveal chat messages at a comfortable reading pace
  useEffect(() => {
    if (flow !== 'chat' || isPaused) return;
    if (visibleCount >= CHAT_SCRIPT.length) return;

    const currentItem = CHAT_SCRIPT[visibleCount - 1];
    const nextItem = CHAT_SCRIPT[visibleCount];

    if (currentItem?.triggerLazAfter && !lazShown) {
      const t = window.setTimeout(() => {
        setLazShown(true);
        setFlow('laz_interrupt');
      }, 1350);
      return () => window.clearTimeout(t);
    }

    const t = window.setTimeout(() => {
      setVisibleCount((n) => Math.min(n + 1, CHAT_SCRIPT.length));
    }, nextItem.delayMs);
    return () => window.clearTimeout(t);
  }, [flow, isPaused, visibleCount, lazShown]);

  // Auto-return from LAŽ interrupt back into chat
  useEffect(() => {
    if (flow !== 'laz_interrupt') return;
    const t = window.setTimeout(() => {
      setFlow('chat');
      setVisibleCount((n) => Math.max(n, LAZ_TRIGGER_INDEX + 2));
    }, 3400);
    return () => window.clearTimeout(t);
  }, [flow]);

  // Auto-reveal final dramatic slide sentences slowly
  useEffect(() => {
    if (flow !== 'final_slide') return;
    if (finalVisibleLines >= finalLines.length) return;
    const t = window.setTimeout(() => setFinalVisibleLines((n) => n + 1), 3500);
    return () => window.clearTimeout(t);
  }, [flow, finalVisibleLines, finalLines.length]);

  function handleAdvanceMessage() {
    const currentItem = CHAT_SCRIPT[visibleCount - 1];
    if (currentItem?.triggerLazAfter && !lazShown) {
      setLazShown(true);
      setFlow('laz_interrupt');
      return;
    }
    if (visibleCount < CHAT_SCRIPT.length) {
      setVisibleCount((n) => Math.min(n + 1, CHAT_SCRIPT.length));
    }
  }

  // 1) DRAMATIC SLIDE: "Anđela, pozdravio te dečko!"
  if (flow === 'pozdrav_slide') {
    return (
      <div
        onClick={() => setFlow('chat')}
        className="fixed inset-0 z-50 bg-gradient-to-br from-[#07020A] via-[#27091B] to-[#050C1D] text-white flex flex-col items-center justify-center p-6 sm:p-10 text-center select-none cursor-pointer overflow-hidden"
      >
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_50%_46%,rgba(59,130,246,0.22)_0%,rgba(244,63,94,0.18)_42%,transparent_74%)]"
        />
        <div className="relative flex flex-col items-center max-w-3xl space-y-7 movie-msg-in">
          <NebojsaBlueIgAvatar size={88} />
          <p className="font-display text-4xl sm:text-6xl md:text-7xl font-black leading-tight tracking-tight text-[#FDE047] drop-shadow-[0_8px_36px_rgba(250,204,21,0.5)]">
            „Anđela, pozdravio te dečko!“
          </p>
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              setFlow('chat');
            }}
            className="mt-4 px-7 py-3 rounded-full bg-gradient-to-r from-[#2563EB] to-[#EC4899] hover:brightness-110 text-sm sm:text-base font-extrabold text-white shadow-[0_12px_32px_rgba(59,130,246,0.45)] transition-all cursor-pointer"
          >
            Otvori poruku →
          </button>
        </div>
      </div>
    );
  }

  // 2) FULL-SCREEN INTERRUPT: "LAŽŽŽŽŽ DA NE ZNAŠ KOJA JE MOJA ULICAA!"
  if (flow === 'laz_interrupt') {
    return (
      <div
        onClick={() => {
          setFlow('chat');
          setVisibleCount((n) => Math.max(n, LAZ_TRIGGER_INDEX + 2));
        }}
        className="fixed inset-0 z-50 bg-gradient-to-br from-[#3B0311] via-[#7F1D1D] to-[#0A0306] text-white flex flex-col items-center justify-center p-6 sm:p-10 text-center select-none cursor-pointer overflow-hidden"
      >
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_50%_50%,rgba(251,191,36,0.22)_0%,rgba(220,38,38,0.25)_45%,transparent_75%)] animate-pulse"
        />
        <div className="relative max-w-5xl movie-msg-in falis-pink-shake">
          <p className="font-display text-4xl sm:text-6xl md:text-7xl lg:text-8xl font-black uppercase leading-[1.02] tracking-tight text-[#FEF08A] drop-shadow-[0_10px_40px_rgba(0,0,0,0.85)]">
            LAŽŽŽŽŽŽŽŽ
          </p>
          <p className="mt-3 font-display text-2xl sm:text-5xl md:text-6xl font-black uppercase leading-tight tracking-tight text-white drop-shadow-[0_8px_30px_rgba(0,0,0,0.9)]">
            DA NE ZNAŠ KOJA JE MOJA ULICAA!
          </p>
        </div>
        <span className="relative mt-10 text-xs font-semibold text-white/70 tracking-wide">
          Klikni za povratak u chat
        </span>
      </div>
    );
  }

  // 3) FINAL DRAMATIC SLIDE -> advances to BridgeCarDjScene
  if (flow === 'bridge_dj') {
    return <BridgeCarDjScene characterConfig={characterConfig} playerName={playerName} />;
  }

  if (flow === 'final_slide') {
    const allFinalVisible = finalVisibleLines >= finalLines.length;
    return (
      <div
        onClick={() => {
          if (!allFinalVisible) setFinalVisibleLines((n) => n + 1);
          else setFlow('bridge_dj');
        }}
        className="fixed inset-0 z-50 bg-gradient-to-br from-[#040711] via-[#131937] to-[#0A0414] text-white flex flex-col items-center justify-center p-6 sm:p-10 text-center select-none cursor-pointer overflow-hidden"
      >
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_50%_46%,rgba(59,130,246,0.2)_0%,rgba(244,114,182,0.14)_44%,transparent_76%)]"
        />
        <div className="relative max-w-4xl space-y-7 sm:space-y-9">
          {finalLines.slice(0, finalVisibleLines).map((line, idx) => {
            const isLast = idx === finalLines.length - 1;
            return (
              <p
                key={idx}
                className={`movie-msg-in font-display leading-snug tracking-tight ${
                  isLast
                    ? 'text-3xl sm:text-5xl md:text-6xl font-black text-[#FDE047] drop-shadow-[0_6px_36px_rgba(250,204,21,0.52)]'
                    : 'text-xl sm:text-3xl md:text-4xl font-extrabold text-white/94 drop-shadow-[0_4px_20px_rgba(0,0,0,0.85)]'
                }`}
              >
                {line}
              </p>
            );
          })}
        </div>
        <div className="relative mt-10 min-h-[48px] flex items-center justify-center">
          {!allFinalVisible ? (
            <span className="text-xs font-semibold text-white/55 tracking-wide">
              Klikni za sledeću rečenicu
            </span>
          ) : (
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                setFlow('bridge_dj');
              }}
              className="px-7 py-3 rounded-full bg-gradient-to-r from-[#2563EB] to-[#EC4899] hover:brightness-110 text-sm sm:text-base font-extrabold text-white shadow-[0_12px_32px_rgba(59,130,246,0.45)] transition-all cursor-pointer"
            >
              Nastavi na most →
            </button>
          )}
        </div>
      </div>
    );
  }

  // 4) AUTHENTIC DARK-MODE INSTAGRAM DM CHAT
  const visibleItems = CHAT_SCRIPT.slice(0, visibleCount);
  const chatFinished = visibleCount >= CHAT_SCRIPT.length;
  const waitingForLaz = Boolean(CHAT_SCRIPT[visibleCount - 1]?.triggerLazAfter && !lazShown);

  return (
    <div className="fixed inset-0 z-50 bg-gradient-to-br from-[#020612] via-[#09122B] to-[#04030A] flex items-center justify-center p-2 sm:p-5 select-none">
      {/* Subtle blue aura matching Nebojša's blue IG avatar */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_50%_40%,rgba(59,130,246,0.18)_0%,rgba(168,85,247,0.1)_48%,transparent_76%)]"
      />

      {/* Realistic phone frame */}
      <div className="relative w-full max-w-[410px] h-[min(92vh,820px)] rounded-[40px] bg-[#000000] border-[7px] border-[#1F2937] shadow-[0_32px_90px_rgba(0,0,0,0.9),0_0_50px_rgba(59,130,246,0.18)] overflow-hidden flex flex-col text-white">
        {/* Dynamic island */}
        <div className="h-7 shrink-0 flex items-center justify-between px-6 pt-1 text-[11px] font-semibold text-white/90">
          <span>23:27</span>
          <div className="w-24 h-5 rounded-full bg-[#090B0E]" />
          <span className="text-[10px]">5G · 72%</span>
        </div>

        {/* Instagram DM top header */}
        <div className="shrink-0 px-3 py-2.5 border-b border-white/10 flex items-center justify-between bg-[#05070B]/95 backdrop-blur">
          <div className="flex items-center gap-2.5 min-w-0">
            <ChevronLeft className="w-5 h-5 text-white/80 shrink-0" />
            <NebojsaBlueIgAvatar size={36} />
            <div className="min-w-0">
              <div className="text-[13.5px] font-bold leading-tight truncate">tomicnebojsa4</div>
              <div className="text-[10.5px] text-[#60A5FA] font-medium flex items-center gap-1">
                <span className="w-1.5 h-1.5 rounded-full bg-[#22C55E]" />
                <span>Nebojša · {heroName}</span>
              </div>
            </div>
          </div>
          <div className="flex items-center gap-2.5 text-white/85">
            <button
              type="button"
              onClick={() => setIsPaused((p) => !p)}
              className="w-7 h-7 rounded-full bg-white/10 hover:bg-white/20 flex items-center justify-center transition-colors cursor-pointer"
              title={isPaused ? 'Nastavi poruke' : 'Pauziraj'}
            >
              {isPaused ? <Play className="w-3.5 h-3.5" /> : <Pause className="w-3.5 h-3.5" />}
            </button>
            <Phone className="w-4 h-4 opacity-75" />
            <Video className="w-4.5 h-4.5 opacity-75" />
            <Info className="w-4 h-4 opacity-75" />
          </div>
        </div>

        {/* Profile intro banner inside chat */}
        <div
          ref={scrollRef}
          onClick={() => {
            if (!chatFinished) handleAdvanceMessage();
          }}
          className="flex-1 overflow-y-auto px-3 py-4 space-y-2 cursor-pointer"
        >
          <div className="flex flex-col items-center text-center pb-3 pt-1">
            <NebojsaBlueIgAvatar size={64} />
            <div className="mt-2 text-[14px] font-bold">Nebojša Tomić</div>
            <div className="text-[11px] text-white/50">tomicnebojsa4 · Instagram</div>
          </div>

          {visibleItems.map((item, idx) => {
            if (item.kind === 'divider') {
              return (
                <div key={item.id} className="py-2.5 flex justify-center movie-msg-in">
                  <span className="px-3 py-1 rounded-full bg-white/8 border border-white/10 text-[10.5px] font-semibold text-white/70 text-center">
                    {item.text}
                  </span>
                </div>
              );
            }

            const isMe = item.sender === 'A';
            const prev = visibleItems[idx - 1];
            const showAvatar = !isMe && (!prev || prev.kind !== 'msg' || prev.sender !== 'S');
            const showSenderLabel = isMe && (!prev || prev.kind !== 'msg' || prev.sender !== 'A');

            return (
              <div
                key={item.id}
                className={`movie-msg-in flex flex-col ${isMe ? 'items-end' : 'items-start'}`}
              >
                {showSenderLabel && (
                  <span className="text-[9.5px] text-white/40 pr-2 mb-0.5 font-medium">
                    {heroName}
                  </span>
                )}
                <div
                  className={`flex items-end gap-2 max-w-[82%] ${
                    isMe ? 'flex-row-reverse' : 'flex-row'
                  }`}
                >
                  {!isMe && (
                    <div className="w-6 shrink-0 flex items-end">
                      {showAvatar ? <NebojsaBlueIgAvatar size={24} /> : null}
                    </div>
                  )}

                  {item.isEmojiOnly ? (
                    <div className="text-4xl leading-none py-1 px-1">{item.text}</div>
                  ) : (
                    <div
                      className={`px-3.5 py-2 text-[13px] leading-snug break-words shadow-sm ${
                        isMe
                          ? 'rounded-[18px] rounded-br-[5px] bg-gradient-to-br from-[#6366F1] via-[#8B5CF6] to-[#EC4899] text-white font-medium'
                          : 'rounded-[18px] rounded-bl-[5px] bg-[#262626] text-white/95'
                      }`}
                    >
                      {item.text}
                    </div>
                  )}
                </div>
              </div>
            );
          })}

          {waitingForLaz && (
            <div className="pt-1 flex justify-center">
              <span className="text-[10px] font-bold text-[#FDE047] animate-pulse">
                ...
              </span>
            </div>
          )}

          {!chatFinished && !isPaused && !waitingForLaz && (
            <div className="pt-1 pl-8 flex items-center gap-1 opacity-55">
              <span className="w-1.5 h-1.5 rounded-full bg-white animate-bounce" />
              <span
                className="w-1.5 h-1.5 rounded-full bg-white animate-bounce"
                style={{ animationDelay: '120ms' }}
              />
              <span
                className="w-1.5 h-1.5 rounded-full bg-white animate-bounce"
                style={{ animationDelay: '240ms' }}
              />
            </div>
          )}

          {chatFinished && (
            <div className="pt-4 pb-2 flex justify-center movie-msg-in">
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  setFinalVisibleLines(1);
                  setFlow('final_slide');
                }}
                className="px-6 py-2.5 rounded-full bg-gradient-to-r from-[#2563EB] to-[#EC4899] hover:brightness-110 text-xs sm:text-sm font-extrabold text-white shadow-[0_8px_24px_rgba(236,72,153,0.4)] transition-all cursor-pointer"
              >
                Nastavi →
              </button>
            </div>
          )}
        </div>

        {/* Fake Instagram DM input bar */}
        <div className="shrink-0 px-3 pt-2 pb-3 bg-[#05070B] border-t border-white/10">
          <div className="flex items-center gap-2 rounded-full bg-[#1C1F26] px-2 py-1.5 border border-white/8">
            <div className="w-7 h-7 rounded-full bg-[#3B82F6] flex items-center justify-center shrink-0">
              <Camera className="w-4 h-4 text-white" />
            </div>
            <div className="flex-1 text-[12px] text-white/40 truncate">
              {chatFinished ? 'Klikni Nastavi gore...' : 'Klikni za sledeću poruku...'}
            </div>
            <Mic className="w-4 h-4 text-white/60 shrink-0" />
            <ImageIcon className="w-4 h-4 text-white/60 shrink-0" />
            <Send className="w-4 h-4 text-[#60A5FA] shrink-0 mr-1" />
          </div>
          <div className="mt-2 flex justify-center">
            <div className="w-28 h-1 rounded-full bg-white/30" />
          </div>
        </div>
      </div>
    </div>
  );
}
