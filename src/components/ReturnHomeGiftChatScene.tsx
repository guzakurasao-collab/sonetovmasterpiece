import { useEffect, useRef, useState } from 'react';
import {
  ChevronLeft,
  ChevronRight,
  Disc3,
  Gift,
  Music,
  Pause,
  Play,
  RotateCcw,
  Sun,
} from 'lucide-react';
import { CharacterConfig } from '../data/characterData';
import { SimsAvatarSvg } from './SimsAvatarSvg';
import { NebojsaRealisticSvg } from './NebojsaRealisticSvg';
import { formatSeconds } from '../utils/musicStore';
import { getEffectiveMusicVolume, subscribeGlobalMusicVolume } from '../utils/volumeBus';
import { popAmbientPause, pushAmbientPause } from '../utils/movieAmbientMusic';
import { FireworksCanvas } from './FireworksCanvas';
import { playMessagePopSound, startFireworksAudio } from '../utils/sound';

type ReturnStage =
  | 'car_talk_hp'
  | 'nebojsa_song_duet'
  | 'after_song_chat'
  | 'half_hour_later'
  | 'after_song_chat_2'
  | 'bridge_return'
  | 'arrive_house_exit'
  | 'final_dm_chat'
  | 'final_credits';

interface CabinLine {
  speaker: 'A' | 'S' | 'S_laugh';
  text?: string;
  note?: string;
}

const HP_TALK_LINES: CabinLine[] = [
  { speaker: 'S', text: 'Ostavi to sad, nego da pričamo malo' },
  { speaker: 'A', text: 'Ajde, šta?' },
  { speaker: 'S', text: 'Si mi videla ripostove?' },
  { speaker: 'A', text: 'Jesam..' },
  { speaker: 'A', text: 'Šta kenjaš ti da gledaš Harry Pottera???' },
  { speaker: 'S_laugh', note: 'Smeje se 😂' },
  { speaker: 'S', text: 'Otkud ti znaš da ja ne gledam to?' },
  { speaker: 'A', text: 'Joj lažovu mali' },
  { speaker: 'A', text: 'Samo lažeš' },
  { speaker: 'S', text: 'Ja??' },
  { speaker: 'S', text: 'Nikad.' },
  {
    speaker: 'S',
    text: 'Baš mi je lepo sa tobom, ajde pusti neku pesmu ili oćeš ja da pustim?',
  },
  { speaker: 'A', text: 'Evo ti pusti' },
];

const BAJAGA_GDE_SI_URL =
  '/assets/aistudio/Bajaga_i_Instruktori_-_Gde_si_-__Audio_1993___wvP9N5GjjN8__858818b2.mp3';

const BTF_AUDIO_URL =
  '/assets/aistudio/sombr_-_back_to_friends__Lyrics__how_can_we_go_back_to_being_friends_68142f47.mp3';
const BTF_START_SEC = 43; // 0:43
const BTF_END_SEC = 64; // 1:04

interface BtfLyricLine {
  start: number;
  end: number;
  text: string;
}

const BTF_LYRICS: BtfLyricLine[] = [
  { start: 43.0, end: 48.2, text: 'How can we go back to being friends' },
  { start: 48.2, end: 53.5, text: 'when we just shared a bed?' },
  { start: 53.5, end: 58.8, text: 'How can you look at me and pretend' },
  { start: 58.8, end: 64.0, text: "I'm someone you've never met?" },
];

interface DuetCue {
  speaker: 'S' | 'A' | 'both' | 'inst';
  start: number;
  end: number;
  text: string;
}

/**
 * Exact timestamp-synced cues for bundled Bajaga i Instruktori - "Gde si" (243.85s).
 * Alternates 1 line Nebojša (S) / 1 line her (A) in verses, and BOTH sing the chorus together.
 */
const GDE_SI_TIMELINE: DuetCue[] = [
  { speaker: 'inst', start: 0.0, end: 1.0, text: '♪ ♫ ♪' },

  // Verse 1 (0:01–0:29) — naizmenično ja / ona
  { speaker: 'S', start: 1.0, end: 4.5, text: 'Stotine kilometara daleko od mene' },
  { speaker: 'A', start: 4.5, end: 8.0, text: "il' prostim jezikom, sa one strane reke" },
  { speaker: 'S', start: 8.0, end: 11.5, text: 'gde noću gore duše, planine i kuće' },
  { speaker: 'A', start: 11.5, end: 15.0, text: 'i neke svetiljke sad toliko daleke' },
  { speaker: 'S', start: 15.0, end: 18.5, text: 'Hiljadu krikova i iscepkanih slika' },
  { speaker: 'A', start: 18.5, end: 22.0, text: 'hiljadu užasa i strahova u noći' },
  { speaker: 'S', start: 22.0, end: 25.5, text: 'hiljadu stvari o kojim ne želiš da pričaš' },
  { speaker: 'A', start: 25.5, end: 29.0, text: 'hiljadu onih o kojim nećeš moći' },

  // Chorus 1 (0:29–0:56.5) — zajedno!
  { speaker: 'both', start: 29.0, end: 32.2, text: 'Gde si, Bože, gde si' },
  { speaker: 'both', start: 32.2, end: 36.0, text: 'crni se dani ređaju u nizu' },
  { speaker: 'both', start: 36.0, end: 39.2, text: 'šta još da se desi' },
  { speaker: 'both', start: 39.2, end: 43.0, text: 'tako daleko, a tako, tako blizu' },
  { speaker: 'both', start: 43.0, end: 46.2, text: 'Gde si, Bože, gde si' },
  { speaker: 'both', start: 46.2, end: 49.8, text: 'crni se dani ređaju u nizu' },
  { speaker: 'both', start: 49.8, end: 53.0, text: 'šta još da se desi' },
  { speaker: 'both', start: 53.0, end: 56.5, text: 'tako daleko, a tako, tako blizu' },

  // Instrumental break 1
  { speaker: 'inst', start: 56.5, end: 70.0, text: '♪ ♫ ♪' },

  // Verse 2 (1:10–1:37.5) — naizmenično ja / ona
  { speaker: 'S', start: 70.0, end: 73.5, text: 'Sada je neko drugačije doba' },
  { speaker: 'A', start: 73.5, end: 77.0, text: 'i pevaju se neke druge pesme' },
  { speaker: 'S', start: 77.0, end: 80.5, text: 'na kraju veka razlupala se slika' },
  { speaker: 'A', start: 80.5, end: 83.5, text: 'i ništa više isto biti ne sme' },
  { speaker: 'S', start: 83.5, end: 87.0, text: 'Sve one ulice što poznavao sam dobro' },
  { speaker: 'A', start: 87.0, end: 90.5, text: 'niz koje ove noći niko neće proći' },
  { speaker: 'S', start: 90.5, end: 94.0, text: 'svi oni ljudi koje voleo sam mnogo' },
  { speaker: 'A', start: 94.0, end: 97.5, text: 'a videti ih više nikad neću moći' },

  // Chorus 2 (1:37.5–2:04.5) — zajedno!
  { speaker: 'both', start: 97.5, end: 100.5, text: 'Gde si, Bože, gde si' },
  { speaker: 'both', start: 100.5, end: 104.0, text: 'crni se dani ređaju u nizu' },
  { speaker: 'both', start: 104.0, end: 107.2, text: 'šta još da se desi' },
  { speaker: 'both', start: 107.2, end: 111.0, text: 'tako daleko, a tako, tako blizu' },
  { speaker: 'both', start: 111.0, end: 114.2, text: 'Gde si, Bože, gde si' },
  { speaker: 'both', start: 114.2, end: 117.8, text: 'crni se dani ređaju u nizu' },
  { speaker: 'both', start: 117.8, end: 121.0, text: 'šta još da se desi' },
  { speaker: 'both', start: 121.0, end: 124.5, text: 'tako daleko, a tako, tako blizu' },

  // Guitar solo
  { speaker: 'inst', start: 124.5, end: 151.0, text: '♪ ♫ ♪' },

  // Chorus 3 (2:31–3:11.8) — zajedno (3x)!
  { speaker: 'both', start: 151.0, end: 154.5, text: 'Gde si, Bože, gde si' },
  { speaker: 'both', start: 154.5, end: 158.0, text: 'crni se dani ređaju u nizu' },
  { speaker: 'both', start: 158.0, end: 161.2, text: 'šta još da se desi' },
  { speaker: 'both', start: 161.2, end: 164.8, text: 'tako daleko, a tako, tako blizu' },
  { speaker: 'both', start: 164.8, end: 168.0, text: 'Gde si, Bože, gde si' },
  { speaker: 'both', start: 168.0, end: 171.6, text: 'crni se dani ređaju u nizu' },
  { speaker: 'both', start: 171.6, end: 174.8, text: 'šta još da se desi' },
  { speaker: 'both', start: 174.8, end: 178.4, text: 'tako daleko, a tako, tako blizu' },
  { speaker: 'both', start: 178.4, end: 181.6, text: 'Gde si, Bože, gde si' },
  { speaker: 'both', start: 181.6, end: 185.2, text: 'crni se dani ređaju u nizu' },
  { speaker: 'both', start: 185.2, end: 188.4, text: 'šta još da se desi' },
  { speaker: 'both', start: 188.4, end: 191.8, text: 'tako daleko, a tako, tako blizu' },

  // Bridge (3:11.8–3:25.8) — naizmenično ja / ona
  { speaker: 'S', start: 191.8, end: 195.2, text: 'Za jedan dan desilo se trista' },
  { speaker: 'A', start: 195.2, end: 198.6, text: 'ova glava više nikad neće biti ista' },
  { speaker: 'S', start: 198.6, end: 202.2, text: 'Za jedan dan desilo se trista' },
  { speaker: 'A', start: 202.2, end: 205.8, text: 'ova zemlja više nikad neće biti ista' },

  // Final Chorus 4 (3:25.8–3:52.8) — zajedno!
  { speaker: 'both', start: 205.8, end: 209.0, text: 'Gde si, Bože, gde si' },
  { speaker: 'both', start: 209.0, end: 212.5, text: 'crni se dani ređaju u nizu' },
  { speaker: 'both', start: 212.5, end: 215.7, text: 'šta još da se desi' },
  { speaker: 'both', start: 215.7, end: 219.2, text: 'tako daleko, a tako, tako blizu' },
  { speaker: 'both', start: 219.2, end: 222.4, text: 'Gde si, Bože, gde si' },
  { speaker: 'both', start: 222.4, end: 226.0, text: 'crni se dani ređaju u nizu' },
  { speaker: 'both', start: 226.0, end: 229.2, text: 'šta još da se desi' },
  { speaker: 'both', start: 229.2, end: 232.8, text: 'tako daleko, a tako, tako blizu' },

  // Outro
  { speaker: 'inst', start: 232.8, end: 250.0, text: '♪ ♫ ♪' },
];

function KaraokeCloudText({
  cue,
  currentSec,
}: {
  cue: DuetCue;
  currentSec: number;
}) {
  if (cue.speaker === 'inst') {
    return (
      <span className="inline-flex items-center justify-center gap-2 text-base sm:text-lg font-black text-[#9A3412]/85 tracking-widest animate-pulse">
        {cue.text}
      </span>
    );
  }
  const words = cue.text.split(' ');
  const weights = words.map((w) => Math.max(2, w.length + 0.6));
  const totalW = weights.reduce((acc, v) => acc + v, 0);
  const startEff = cue.start + 0.04;
  const endEff = Math.max(startEff + 0.4, cue.end - 0.12);
  const dur = endEff - startEff;

  let accW = 0;
  return (
    <span className="flex flex-wrap items-center justify-center gap-x-1 gap-y-0.5 leading-snug">
      {words.map((word, idx) => {
        const wStart = startEff + (accW / totalW) * dur;
        accW += weights[idx];
        const wEnd = startEff + (accW / totalW) * dur;
        const isCurrent = currentSec >= wStart && currentSec < wEnd;
        const isPast = currentSec >= wEnd;

        return (
          <span
            key={idx}
            className={`inline-block transition-all duration-100 ${
              isCurrent
                ? 'bg-[#1F120D] text-[#FEF08A] font-black px-1.5 py-[1px] rounded-md shadow-sm scale-[1.03]'
                : isPast
                  ? 'text-[#3B2116] font-extrabold'
                  : 'text-[#8C6D5D] font-semibold'
            }`}
          >
            {word}
          </span>
        );
      })}
    </span>
  );
}

const AFTER_SONG_1: CabinLine[] = [
  { speaker: 'A', text: 'Joj kasno je, a Ognjen ima tekmu sutra, mora ga budim..' },
  { speaker: 'S', text: 'A ostani još...' },
  { speaker: 'A', text: 'Jojjjj ajdeee' },
];

const AFTER_SONG_2: CabinLine[] = [
  { speaker: 'A', text: 'Sad bi već morala, budim ga za sat vremena' },
  { speaker: 'S', text: 'Joj ajde' },
];

interface DmMessage {
  sender: 'A' | 'S';
  text: string;
}

const FINAL_DM_MESSAGES: DmMessage[] = [
  { sender: 'A', text: 'Ček nisi mi rekao šta je ovaj poklon?' },
  { sender: 'A', text: 'Ovo nije bilo kad smo blejali?' },
  { sender: 'A', text: 'Wtf?' },
  { sender: 'A', text: 'Ništa mi nije jasno sad' },
  {
    sender: 'S',
    text: 'Pa nije istina to je ono što ćeš sada otići da pokupiš jer je to poklon od sad',
  },
  { sender: 'A', text: 'A?' },
  { sender: 'A', text: 'Kako od sad?' },
  {
    sender: 'S',
    text: 'Samo idi i nađi ga ako baš ne možeš da ga nađeš napiši mi poruku daću ti koordinate gde se tačno nalazi',
  },
  { sender: 'A', text: 'Oke ali ko je rekao da ću otići tamo?' },
  {
    sender: 'S',
    text: 'Ne moraš istina.. Niko te ne tera ali bi mi baš bilo drago da odeš tamo i uzmeš to..',
  },
  { sender: 'A', text: 'Zašto?' },
  { sender: 'A', text: 'Šta je to?' },
  { sender: 'S', text: 'Ne mogu ti reći' },
  { sender: 'S', text: 'Ali ti mogu reći sitnicu' },
  { sender: 'S', text: 'Ono što si znala a nikada se nisi uverila' },
  { sender: 'A', text: 'A???' },
  { sender: 'S', text: 'Veruj mi' },
  { sender: 'A', text: 'HAHAHAHHA NIKAD' },
  { sender: 'S', text: 'Onda se uveri sama šta je to.' },
  { sender: 'A', text: 'Aj sad ću idem pitam Cici da me vozi ili Mata jojj' },
  { sender: 'A', text: 'Šta mi radiš kidaro jedna' },
  { sender: 'S', text: 'Ajde ne fali ti ništa' },
  { sender: 'S', text: 'Ljubim te' },
  { sender: 'A', text: 'Ja tebe ne.' },
  { sender: 'S', text: 'Ok.' },
  { sender: 'A', text: 'Ok.' },
];

export interface ReturnHomeGiftChatSceneProps {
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

function MiniGiftBoxSvg({ className = 'w-14 h-14' }: { className?: string }) {
  return (
    <svg viewBox="0 0 120 120" className={`${className} overflow-visible drop-shadow-[0_10px_22px_rgba(251,191,36,0.45)]`}>
      <rect x="20" y="50" width="80" height="54" rx="7" fill="#9F1239" stroke="#FDE68A" strokeWidth="1.8" />
      <rect x="52" y="50" width="16" height="54" fill="#F59E0B" />
      <rect x="20" y="72" width="80" height="10" fill="#FDE047" />
      <rect x="14" y="36" width="92" height="19" rx="5" fill="#E11D48" stroke="#FDE68A" strokeWidth="1.8" />
      <rect x="52" y="36" width="16" height="19" fill="#F59E0B" />
      <path d="M 60 36 C 44 10, 22 18, 36 34 C 42 40, 54 38, 60 36 Z" fill="#FDE047" stroke="#B45309" strokeWidth="1.2" />
      <path d="M 60 36 C 76 10, 98 18, 84 34 C 78 40, 66 38, 60 36 Z" fill="#FDE047" stroke="#B45309" strokeWidth="1.2" />
      <circle cx="60" cy="34" r="7" fill="#FEF08A" />
    </svg>
  );
}

const CREDIT_STARS = Array.from({ length: 42 }).map((_, i) => ({
  id: i,
  left: ((i * 37 + 11) % 96) + 2,
  top: ((i * 53 + 7) % 88) + 3,
  size: (i % 3) + 1.5,
  dur: 2.4 + (i % 5) * 0.55,
  delay: (i % 7) * 0.38,
}));

/**
 * Car seatbacks & headrests placed right behind both characters so it always reads clearly
 * as sitting side-by-side inside the silver 2003 VW Polo cabin.
 */
function PoloCabinBackLayer() {
  return (
    <div aria-hidden="true" className="pointer-events-none absolute inset-0 z-10 overflow-hidden">
      {/* Left passenger seatback + headrest (behind A) */}
      <div className="absolute left-[4%] sm:left-[12%] md:left-[16%] bottom-[10%] w-[260px] sm:w-[310px] md:w-[330px] flex flex-col items-center">
        {/* Headrest */}
        <div className="w-[104px] sm:w-[122px] h-[72px] sm:h-[86px] rounded-[24px] bg-gradient-to-b from-[#2A2D38] via-[#171921] to-[#0D0E14] border-t-2 border-x border-[#FDBA74]/30 shadow-[0_8px_22px_rgba(0,0,0,0.65)] mb-[-6px]" />
        {/* Two metal headrest posts */}
        <div className="flex gap-11 sm:gap-14 mb-[-4px] z-10">
          <div className="w-2 h-5 bg-gradient-to-r from-[#64748B] via-[#CBD5E1] to-[#475569] rounded-sm" />
          <div className="w-2 h-5 bg-gradient-to-r from-[#64748B] via-[#CBD5E1] to-[#475569] rounded-sm" />
        </div>
        {/* Seatback */}
        <div className="relative w-[205px] sm:w-[245px] h-[250px] sm:h-[295px] rounded-t-[48px] bg-gradient-to-b from-[#1F222C] via-[#12141B] to-[#08090D] border-t-2 border-x border-[#FDBA74]/22 shadow-[inset_0_12px_28px_rgba(255,255,255,0.06)] overflow-hidden">
          <div className="absolute inset-y-4 inset-x-[26%] rounded-t-[28px] border border-white/[0.06] bg-[#0F1117]/70" />
        </div>
      </div>

      {/* Right driver seatback + headrest (behind Nebojša) */}
      <div className="absolute right-[4%] sm:right-[12%] md:right-[16%] bottom-[10%] w-[260px] sm:w-[310px] md:w-[330px] flex flex-col items-center">
        {/* Headrest */}
        <div className="w-[104px] sm:w-[122px] h-[72px] sm:h-[86px] rounded-[24px] bg-gradient-to-b from-[#2A2D38] via-[#171921] to-[#0D0E14] border-t-2 border-x border-[#FDBA74]/30 shadow-[0_8px_22px_rgba(0,0,0,0.65)] mb-[-6px]" />
        {/* Two metal headrest posts */}
        <div className="flex gap-11 sm:gap-14 mb-[-4px] z-10">
          <div className="w-2 h-5 bg-gradient-to-r from-[#64748B] via-[#CBD5E1] to-[#475569] rounded-sm" />
          <div className="w-2 h-5 bg-gradient-to-r from-[#64748B] via-[#CBD5E1] to-[#475569] rounded-sm" />
        </div>
        {/* Seatback */}
        <div className="relative w-[205px] sm:w-[245px] h-[250px] sm:h-[295px] rounded-t-[48px] bg-gradient-to-b from-[#1F222C] via-[#12141B] to-[#08090D] border-t-2 border-x border-[#FDBA74]/22 shadow-[inset_0_12px_28px_rgba(255,255,255,0.06)] overflow-hidden">
          <div className="absolute inset-y-4 inset-x-[26%] rounded-t-[28px] border border-white/[0.06] bg-[#0F1117]/70" />
        </div>
      </div>

      {/* Subtle diagonal seatbelt straps anchored on the outer B-pillars */}
      <svg
        viewBox="0 0 1280 720"
        className="absolute inset-0 w-full h-full"
        preserveAspectRatio="none"
      >
        {/* Passenger side outer belt strap */}
        <line x1="150" y1="210" x2="292" y2="620" stroke="#18181B" strokeWidth="20" strokeOpacity="0.82" />
        <line x1="149" y1="210" x2="291" y2="620" stroke="#64748B" strokeWidth="2" strokeOpacity="0.32" />
        {/* Driver side outer belt strap */}
        <line x1="1130" y1="210" x2="988" y2="620" stroke="#18181B" strokeWidth="20" strokeOpacity="0.82" />
        <line x1="1131" y1="210" x2="989" y2="620" stroke="#64748B" strokeWidth="2" strokeOpacity="0.32" />
      </svg>
    </div>
  );
}

/**
 * Full VW Polo cabin frame: roof headliner, rear-view mirror, angled A-pillars,
 * optional moving windshield glint, curved dashboard, vents, wipers, and VW steering wheel + hands.
 */
function PoloCabinFrontLayer({ driving = false }: { driving?: boolean }) {
  return (
    <div aria-hidden="true" className="pointer-events-none absolute inset-0 z-30 overflow-hidden">
      {/* Subtle windshield glint sweep while driving over the bridge */}
      {driving && (
        <div className="windshield-glint absolute -inset-y-20 w-[260px] bg-gradient-to-r from-transparent via-white/14 to-transparent -skew-x-12" />
      )}

      {/* Roof headliner */}
      <div className="absolute inset-x-0 top-0 h-[11%] sm:h-[12%] bg-gradient-to-b from-[#07090F] via-[#151822] to-[#23202A] border-b border-white/10 shadow-[0_10px_28px_rgba(0,0,0,0.65)]" />

      {/* Rear-view mirror hanging dead center */}
      <div className="absolute left-1/2 -translate-x-1/2 top-[7%] sm:top-[8%] flex flex-col items-center">
        <div className="w-3 h-7 bg-[#0B0D14] rounded-b-sm" />
        <div className="w-28 sm:w-36 h-9 sm:h-10 rounded-[10px] bg-gradient-to-b from-[#232836] via-[#0F1219] to-[#080A0F] border border-white/20 shadow-[0_8px_18px_rgba(0,0,0,0.75)] flex items-center justify-center px-2">
          <div className="w-full h-5 sm:h-6 rounded-[6px] bg-gradient-to-r from-[#1E1B4B] via-[#4C1D3A] to-[#7C2D12] opacity-65" />
        </div>
      </div>

      {/* Left & Right A-pillars sloping cleanly into the dashboard */}
      <svg
        viewBox="0 0 1280 720"
        className="absolute inset-0 w-full h-full"
        preserveAspectRatio="none"
      >
        <defs>
          <linearGradient id="poloPillarL" x1="0" y1="0" x2="1" y2="0">
            <stop offset="0%" stopColor="#090B11" />
            <stop offset="72%" stopColor="#1E222E" />
            <stop offset="100%" stopColor="#3B3238" />
          </linearGradient>
          <linearGradient id="poloPillarR" x1="1" y1="0" x2="0" y2="0">
            <stop offset="0%" stopColor="#090B11" />
            <stop offset="72%" stopColor="#1E222E" />
            <stop offset="100%" stopColor="#3B3238" />
          </linearGradient>
          <linearGradient id="poloDashGrad" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#2E262B" />
            <stop offset="28%" stopColor="#181922" />
            <stop offset="100%" stopColor="#07080D" />
          </linearGradient>
        </defs>

        {/* Left A-pillar */}
        <polygon points="0,0 130,0 56,635 0,635" fill="url(#poloPillarL)" />
        <line x1="130" y1="0" x2="56" y2="635" stroke="#FDBA74" strokeOpacity="0.28" strokeWidth="2.5" />

        {/* Right A-pillar */}
        <polygon points="1280,0 1150,0 1224,635 1280,635" fill="url(#poloPillarR)" />
        <line x1="1150" y1="0" x2="1224" y2="635" stroke="#FDBA74" strokeOpacity="0.28" strokeWidth="2.5" />

        {/* Windshield wipers resting at base of glass */}
        <path d="M 190 618 Q 370 598 545 612" stroke="#090A0F" strokeWidth="6" fill="none" strokeLinecap="round" />
        <path d="M 590 614 Q 775 595 955 610" stroke="#090A0F" strokeWidth="6" fill="none" strokeLinecap="round" />

        {/* Curved VW Polo Dashboard */}
        <path
          d="M 0 622 Q 320 596 640 596 Q 960 596 1280 622 L 1280 720 L 0 720 Z"
          fill="url(#poloDashGrad)"
          stroke="#FB923C"
          strokeOpacity="0.32"
          strokeWidth="2"
        />

        {/* Center air vents & subtle radio glow */}
        <rect x="572" y="638" width="60" height="24" rx="5" fill="#0B0D14" stroke="#334155" strokeWidth="1.5" />
        <rect x="648" y="638" width="60" height="24" rx="5" fill="#0B0D14" stroke="#334155" strokeWidth="1.5" />
        {[644, 650, 656].map((y) => (
          <g key={y}>
            <line x1="580" y1={y} x2="624" y2={y} stroke="#475569" strokeWidth="1.5" />
            <line x1="656" y1={y} x2="700" y2={y} stroke="#475569" strokeWidth="1.5" />
          </g>
        ))}

        {/* Instrument cluster soft amber/blue VW glow behind steering wheel */}
        <ellipse cx="972" cy="634" rx="88" ry="26" fill="#090C14" stroke="#475569" strokeWidth="1.5" />
        <circle cx="944" cy="636" r="14" fill="none" stroke="#38BDF8" strokeOpacity="0.65" strokeWidth="2.5" />
        <circle cx="1000" cy="636" r="14" fill="none" stroke="#FB923C" strokeOpacity="0.72" strokeWidth="2.5" />
      </svg>

      {/* VW Steering Wheel + Nebojša's hands gripping the rim on the right (driver) side */}
      <div className="absolute right-[10%] sm:right-[15%] md:right-[18%] -bottom-[56px] sm:-bottom-[66px] w-[178px] sm:w-[218px] h-[178px] sm:h-[218px] flex items-center justify-center">
        <div className={driving ? 'cici-steer-sway w-full h-full' : 'w-full h-full'}>
          <svg viewBox="0 0 220 220" className="w-full h-full drop-shadow-[0_8px_20px_rgba(0,0,0,0.85)]">
            {/* Outer rim */}
            <circle cx="110" cy="110" r="88" fill="none" stroke="#11131A" strokeWidth="20" />
            <circle cx="110" cy="110" r="88" fill="none" stroke="#334155" strokeOpacity="0.45" strokeWidth="3" />
            {/* Spokes */}
            <rect x="26" y="102" width="168" height="22" rx="8" fill="#181C26" />
            <rect x="97" y="112" width="26" height="82" rx="8" fill="#181C26" />
            {/* Center horn pad with crisp VW emblem */}
            <circle cx="110" cy="112" r="34" fill="#141720" stroke="#475569" strokeWidth="2" />
            <circle cx="110" cy="112" r="14" fill="none" stroke="#CBD5E1" strokeWidth="2" />
            <text
              x="110"
              y="116.5"
              textAnchor="middle"
              fill="#CBD5E1"
              fontSize="11"
              fontWeight="900"
              fontFamily="sans-serif"
            >
              VW
            </text>
            {/* Driver hands holding 10-and-2 */}
            <ellipse cx="42" cy="70" rx="18" ry="13" transform="rotate(-36 42 70)" fill="#E3B391" stroke="#A67454" strokeWidth="1.5" />
            <ellipse cx="178" cy="70" rx="18" ry="13" transform="rotate(36 178 70)" fill="#E3B391" stroke="#A67454" strokeWidth="1.5" />
          </svg>
        </div>
      </div>
    </div>
  );
}

/**
 * Reversed bridge SVG (mirrored direction heading home across Gružansko jezero in early morning light).
 */
function LakeBridgeMorningReturnSvg() {
  return (
    <svg
      viewBox="0 0 1280 720"
      className="absolute inset-0 w-full h-full object-cover select-none pointer-events-none"
      style={{ transform: 'scaleX(-1)' }}
      preserveAspectRatio="xMidYMid slice"
      aria-label="Povratak preko mosta u drugom smeru"
    >
      <defs>
        <linearGradient id="brRetSky" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#1E1B4B" />
          <stop offset="45%" stopColor="#9A3412" />
          <stop offset="85%" stopColor="#FB923C" />
          <stop offset="100%" stopColor="#FDE68A" />
        </linearGradient>
        <linearGradient id="brRetLake" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#9A3412" />
          <stop offset="48%" stopColor="#431E3E" />
          <stop offset="100%" stopColor="#1B1F3A" />
        </linearGradient>
        <linearGradient id="brRetRoad" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#2A242B" />
          <stop offset="60%" stopColor="#1F1C22" />
          <stop offset="100%" stopColor="#121015" />
        </linearGradient>
        <linearGradient id="brRetBarrier" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#FED7AA" />
          <stop offset="55%" stopColor="#94A3B8" />
          <stop offset="100%" stopColor="#475569" />
        </linearGradient>
      </defs>

      <rect width="1280" height="335" fill="url(#brRetSky)" />
      <circle cx="860" cy="245" r="72" fill="#FEF08A" opacity="0.55" />
      <path d="M 0 326 Q 110 288 220 302 Q 340 278 460 308 Q 590 296 700 318 L 1280 318 L 1280 340 L 0 340 Z" fill="#23121E" />
      <path d="M 760 318 Q 920 272 1080 284 Q 1190 264 1280 272 L 1280 326 L 760 326 Z" fill="#1C101B" />
      <polygon points="340,318 1280,318 1280,552 340,378" fill="url(#brRetLake)" />

      {/* Bridge deck heading in opposite direction */}
      <polygon points="0,336 92,336 1280,564 1280,720 0,720" fill="url(#brRetRoad)" />
      <line x1="86" y1="336" x2="1180" y2="594" stroke="#E2E8F0" strokeWidth="7" opacity="0.78" />
      <line
        x1="28"
        y1="336"
        x2="510"
        y2="720"
        stroke="#FDE68A"
        strokeWidth="6"
        strokeDasharray="46 38"
        opacity="0.72"
        className="bridge-lane-move"
      />
      <polygon points="74,335 1280,548 1280,624 68,342" fill="url(#brRetBarrier)" stroke="#475569" strokeWidth="1.5" />
      <line x1="78" y1="319" x2="1280" y2="482" stroke="#9A4E3B" strokeWidth="7.5" />
      <line x1="78" y1="325" x2="1280" y2="500" stroke="#C26D53" strokeWidth="3.5" />
      <line x1="78" y1="333" x2="1280" y2="538" stroke="#7F3C2C" strokeWidth="4.5" />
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
            />
          );
        })}
      </g>
    </svg>
  );
}

/**
 * Exact beige 2-story Serbian house in Opornica from NightPoloPickupScene (morning sky tint).
 */
function OpornicaMorningHouseSvg({ doorGlowing }: { doorGlowing: boolean }) {
  return (
    <svg
      viewBox="0 0 1280 720"
      preserveAspectRatio="xMidYMax slice"
      className="absolute inset-0 w-full h-full pointer-events-none"
      aria-hidden="true"
    >
      <defs>
        <linearGradient id="omSky" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#1E1B4B" />
          <stop offset="48%" stopColor="#6B213B" />
          <stop offset="82%" stopColor="#EA580C" />
          <stop offset="100%" stopColor="#FED7AA" />
        </linearGradient>
        <linearGradient id="omGrass" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#263B28" />
          <stop offset="100%" stopColor="#142118" />
        </linearGradient>
        <linearGradient id="omRoad" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#2E3440" />
          <stop offset="100%" stopColor="#191D24" />
        </linearGradient>
      </defs>

      <rect width="1280" height="360" fill="url(#omSky)" />
      <path d="M0 315 Q180 288 380 308 T760 300 T1120 296 L1280 308 L1280 385 L0 385 Z" fill="#1B2129" />
      <rect x="0" y="340" width="1280" height="380" fill="url(#omGrass)" />
      <path d="M 465 340 L 495 340 Q 485 450 560 720 L 20 720 Q 250 475 465 340 Z" fill="url(#omRoad)" />
      <path d="M 480 340 Q 374 456 298 720" fill="none" stroke="#E2E8F0" strokeWidth="4.5" strokeDasharray="24 22" opacity="0.65" />
      <polygon points="720,445 1280,530 1280,720 535,720 495,525" fill="#46434B" />

      {/* Opornica sign */}
      <g>
        <rect x="544" y="314" width="4.5" height="72" fill="#64748B" />
        <rect x="572" y="314" width="4.5" height="72" fill="#64748B" />
        <rect x="530" y="296" width="62" height="32" rx="3" fill="#EAB308" stroke="#111827" strokeWidth="2.4" />
        <text x="562" y="310" textAnchor="middle" fill="#0F172A" fontSize="8.5" fontWeight="800">Опорница</text>
        <text x="562" y="322" textAnchor="middle" fill="#0F172A" fontSize="8" fontWeight="700">Opornica</text>
      </g>

      {/* Beige 2-story house on RIGHT */}
      <g>
        <rect x="858" y="255" width="218" height="162" fill="#C9B79B" stroke="#5A5043" strokeWidth="1.5" />
        <rect x="1010" y="268" width="230" height="148" fill="#B19F84" />
        <polygon points="842,262 938,188 1036,262" fill="#CCB696" stroke="#5A5043" strokeWidth="1.5" />
        <polygon points="834,264 938,184 1044,264 1030,270 938,200 846,270" fill="#B44D2E" />
        <polygon points="938,184 1140,192 1218,266 1034,266" fill="#9E4226" stroke="#5F2312" strokeWidth="1.5" />
        <rect x="922" y="220" width="32" height="26" fill="#1E293B" stroke="#E2E8F0" strokeWidth="2" />
        <rect x="888" y="274" width="44" height="32" fill="#FDE68A" opacity="0.35" stroke="#E2E8F0" strokeWidth="2" />
        <rect x="980" y="274" width="32" height="26" fill="#1E293B" stroke="#E2E8F0" strokeWidth="2" />
        <rect
          x="996"
          y="344"
          width="34"
          height="68"
          fill={doorGlowing ? '#FDE68A' : '#334155'}
          stroke="#1E293B"
          strokeWidth="2"
        />
        <rect x="916" y="342" width="34" height="26" fill="#1E293B" stroke="#CBD5E1" strokeWidth="2" />
        <polygon points="972,334 1086,282 1268,334 1268,342 972,342" fill="#B24A29" stroke="#6B2814" strokeWidth="1.8" />
        <rect x="986" y="342" width="8" height="76" fill="#52525B" />
        <rect x="1116" y="342" width="8" height="76" fill="#52525B" />
        <rect x="1222" y="342" width="8" height="76" fill="#52525B" />
      </g>
    </svg>
  );
}

/**
 * Compact side silver VW Polo parked outside her house.
 */
function ParkedPoloHouseSvg({ doorOpen }: { doorOpen: boolean }) {
  return (
    <svg viewBox="0 0 430 190" className="w-[270px] sm:w-[375px] md:w-[430px] h-auto drop-shadow-[0_18px_30px_rgba(0,0,0,0.85)]">
      <ellipse cx="215" cy="166" rx="188" ry="15" fill="#000" opacity="0.65" />
      <path
        d="M 28 134 C 24 98, 34 80, 56 72 L 90 60 C 122 24, 168 20, 232 22 L 298 68 C 344 74, 384 88, 396 112 L 392 142 L 36 142 Z"
        fill="#CBD5E1"
        stroke="#475569"
        strokeWidth="2.4"
      />
      <path d="M 98 66 L 144 30 L 204 30 L 204 66 Z" fill="#1E293B" stroke="#0F172A" strokeWidth="2" />
      <path d="M 218 30 L 278 32 L 306 66 L 218 66 Z" fill={doorOpen ? '#FDE68A' : '#0F172A'} opacity={doorOpen ? 0.35 : 1} stroke="#1E293B" strokeWidth="2" />
      <path d="M 366 94 L 394 98 L 390 116 L 362 114 Z" fill="#FEF08A" />
      <path d="M 28 90 L 44 92 L 42 116 L 28 114 Z" fill="#DC2626" />
      <rect x="92" y="118" width="248" height="6" rx="3" fill="#18181B" />
      <rect x="330" y="122" width="54" height="13" rx="2" fill="#F8FAFC" stroke="#0F172A" strokeWidth="1" />
      <text x="357" y="131.5" textAnchor="middle" fill="#0F172A" fontSize="6.6" fontWeight="900" fontFamily="monospace">
        KG 169 AX
      </text>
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
 * Corner DJ mini-controller shown outside the locked duet stage.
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
  ReturnHomeGiftChatSceneProps,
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

export function ReturnHomeGiftChatScene({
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
}: ReturnHomeGiftChatSceneProps) {
  const heroName = playerName?.trim() || 'Tvoj lik';
  const outfitNoCat: CharacterConfig = { ...characterConfig, catEnabled: false };

  const [stage, setStage] = useState<ReturnStage>('car_talk_hp');
  const [lineIdx, setLineIdx] = useState(0);

  // Duet song state (bundled Bajaga i Instruktori - Gde si)
  const [songDuration, setSongDuration] = useState(0);
  const [songCurrent, setSongCurrent] = useState(0);
  const [songPlaying, setSongPlaying] = useState(false);
  const [songFinished, setSongFinished] = useState(false);
  const songAudioRef = useRef<HTMLAudioElement | null>(null);

  // House arrival choreography
  const [houseStep, setHouseStep] = useState<'sit' | 'walk_out' | 'enter_house'>('sit');

  // Final IG DM chat
  const [dmCount, setDmCount] = useState(1);
  const dmScrollRef = useRef<HTMLDivElement | null>(null);
  const [creditsKey, setCreditsKey] = useState(0);
  const [creditsStep, setCreditsStep] = useState<1 | 2 | 3>(1);
  const [finalePhase, setFinalePhase] = useState<'credits' | 'playing' | 'ended'>('credits');
  const [btfTime, setBtfTime] = useState(BTF_START_SEC);
  const [btfBlocked, setBtfBlocked] = useState(false);
  const btfAudioRef = useRef<HTMLAudioElement | null>(null);
  const stopFireworksAudioRef = useRef<(() => void) | null>(null);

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

  // Cleanup duet & finale audio on unmount
  useEffect(() => {
    return () => {
      if (songAudioRef.current) {
        songAudioRef.current.pause();
        songAudioRef.current.src = '';
        songAudioRef.current = null;
      }
      if (btfAudioRef.current) {
        btfAudioRef.current.pause();
        btfAudioRef.current.src = '';
        btfAudioRef.current = null;
      }
      stopFireworksAudioRef.current?.();
      stopFireworksAudioRef.current = null;
      popAmbientPause('nebojsa_duet_bajaga');
      popAmbientPause('ending_sequence');
    };
  }, []);

  // Stop DJ song when arriving at her house (Marina ambient continues playing!)
  // Pause Marina ONLY at final_credits for the fireworks + "back to friends" finale.
  useEffect(() => {
    if (stage === 'arrive_house_exit' || stage === 'final_dm_chat') {
      onDjStop?.();
    }
    if (stage === 'final_credits') {
      pushAmbientPause('ending_sequence');
    } else {
      popAmbientPause('ending_sequence');
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [stage]);

  // When entering the locked duet stage: stop DJ song, pause Marina, start Bajaga - "Gde si"
  useEffect(() => {
    if (stage !== 'nebojsa_song_duet') return;
    onDjStop?.();
    pushAmbientPause('nebojsa_duet_bajaga');
    setSongFinished(false);
    setSongCurrent(0);

    if (!songAudioRef.current) {
      songAudioRef.current = new Audio();
      songAudioRef.current.preload = 'auto';
    }
    const audio = songAudioRef.current;
    audio.volume = getEffectiveMusicVolume();
    audio.src = BAJAGA_GDE_SI_URL;
    audio.loop = false;
    audio.onloadedmetadata = () => {
      if (Number.isFinite(audio.duration)) setSongDuration(audio.duration);
      try {
        audio.currentTime = 0;
      } catch {
        // Ignore
      }
    };
    audio.ontimeupdate = () => {
      setSongCurrent(audio.currentTime);
    };
    audio.onended = () => {
      setSongPlaying(false);
      setSongFinished(true);
    };
    audio
      .play()
      .then(() => setSongPlaying(true))
      .catch(() => setSongPlaying(false));

    return () => {
      audio.pause();
      popAmbientPause('nebojsa_duet_bajaga');
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [stage]);

  // Keep duet & finale song volumes synced live with the bottom volume key
  useEffect(() => {
    return subscribeGlobalMusicVolume((eff) => {
      if (songAudioRef.current) {
        songAudioRef.current.volume = eff;
      }
      if (btfAudioRef.current) {
        btfAudioRef.current.volume = Math.max(0, Math.min(1, eff));
      }
    });
  }, []);

  // High-precision audio clock polling (50ms) so duet lyrics & word highlight stay locked to Bajaga
  useEffect(() => {
    if (stage !== 'nebojsa_song_duet' || !songPlaying) return;
    const id = window.setInterval(() => {
      if (songAudioRef.current) {
        setSongCurrent(songAudioRef.current.currentTime);
      }
    }, 50);
    return () => window.clearInterval(id);
  }, [stage, songPlaying]);

  // Interlude timer ("Posle pola sata...")
  useEffect(() => {
    if (stage !== 'half_hour_later') return;
    const t = window.setTimeout(() => {
      setLineIdx(0);
      setStage('after_song_chat_2');
    }, 2600);
    return () => window.clearTimeout(t);
  }, [stage]);

  // Reverse bridge return auto-advance to her house
  useEffect(() => {
    if (stage !== 'bridge_return') return;
    const t = window.setTimeout(() => {
      setHouseStep('sit');
      setStage('arrive_house_exit');
    }, 5400);
    return () => window.clearTimeout(t);
  }, [stage]);

  // Arrival at Opornica house choreography -> exit with gift box -> enter house -> IG DM chat
  useEffect(() => {
    if (stage !== 'arrive_house_exit') return;
    setHouseStep('sit');
    const t1 = window.setTimeout(() => setHouseStep('walk_out'), 1800);
    const t2 = window.setTimeout(() => setHouseStep('enter_house'), 4400);
    const t3 = window.setTimeout(() => {
      setDmCount(1);
      setStage('final_dm_chat');
    }, 6800);
    return () => {
      window.clearTimeout(t1);
      window.clearTimeout(t2);
      window.clearTimeout(t3);
    };
  }, [stage]);

  // Auto-scroll IG DM chat cleanly to newest message + play chat pop sound
  useEffect(() => {
    if (stage === 'final_dm_chat') {
      const msg = FINAL_DM_MESSAGES[dmCount - 1];
      if (msg) {
        playMessagePopSound(msg.sender === 'A');
      }
      if (dmScrollRef.current) {
        dmScrollRef.current.scrollTop = dmScrollRef.current.scrollHeight;
      }
    }
  }, [stage, dmCount]);

  // Sequence final New Year credits strictly in order:
  // 1) "Ovo je mali znak..." -> 2) "Želim ti najsrećniju 2027..." -> 3) "Za kraj... ljubi te tvoj kid"
  // -> fireworks sound + sombr "back to friends" (0:43–1:04) with synced word-by-word lyrics -> stop everything cleanly!
  useEffect(() => {
    if (stage !== 'final_credits') return;
    setCreditsStep(1);
    setFinalePhase('credits');
    setBtfTime(BTF_START_SEC);
    setBtfBlocked(false);
    const t2 = window.setTimeout(() => setCreditsStep(2), 7500);
    const t3 = window.setTimeout(() => setCreditsStep(3), 15500);
    return () => {
      window.clearTimeout(t2);
      window.clearTimeout(t3);
    };
  }, [stage, creditsKey]);

  // After "ljubi te tvoj kid" appears (step 3), launch fireworks sound + "back to friends" finale!
  useEffect(() => {
    if (stage !== 'final_credits' || creditsStep !== 3 || finalePhase !== 'credits') return;
    const t = window.setTimeout(() => {
      setFinalePhase('playing');
    }, 2600);
    return () => window.clearTimeout(t);
  }, [stage, creditsStep, finalePhase, creditsKey]);

  // Play fireworks audio + sombr - "back to friends" (0:43 -> 1:04) and stop cleanly at 1:04
  useEffect(() => {
    if (stage !== 'final_credits' || finalePhase !== 'playing') return;

    setBtfTime(BTF_START_SEC);
    setBtfBlocked(false);

    stopFireworksAudioRef.current?.();
    stopFireworksAudioRef.current = startFireworksAudio();

    if (!btfAudioRef.current) {
      btfAudioRef.current = new Audio();
      btfAudioRef.current.preload = 'auto';
    }
    const audio = btfAudioRef.current;
    audio.src = BTF_AUDIO_URL;
    audio.loop = false;
    audio.volume = 0;

    let finished = false;
    const finishFinale = () => {
      if (finished) return;
      finished = true;
      audio.pause();
      stopFireworksAudioRef.current?.();
      stopFireworksAudioRef.current = null;
      setFinalePhase('ended');
    };

    const seekStart = () => {
      try {
        if (audio.currentTime < BTF_START_SEC - 0.25 || audio.currentTime >= BTF_END_SEC) {
          audio.currentTime = BTF_START_SEC;
        }
      } catch {
        // Ignore before metadata
      }
    };

    audio.onloadedmetadata = seekStart;
    audio.onended = finishFinale;
    seekStart();
    audio
      .play()
      .then(() => setBtfBlocked(false))
      .catch(() => setBtfBlocked(true));

    const pollId = window.setInterval(() => {
      if (finished) return;
      if (audio.readyState >= 1) {
        if (audio.currentTime < BTF_START_SEC - 0.35) {
          try {
            audio.currentTime = BTF_START_SEC;
          } catch {
            // Ignore
          }
        }
        const t = audio.currentTime;
        setBtfTime(t);
        // Smooth fade-in and fade-out
        const base = getEffectiveMusicVolume();
        let env = 1;
        const since = Math.max(0, t - BTF_START_SEC);
        if (since < 0.8) env = Math.min(env, since / 0.8);
        const rem = Math.max(0, BTF_END_SEC - t);
        if (rem < 1.2) env = Math.min(env, rem / 1.2);
        audio.volume = Math.max(0, Math.min(1, base * env));

        if (t >= BTF_END_SEC - 0.05) {
          finishFinale();
        }
      }
    }, 60);

    // Safety fallback if metadata/audio stalled
    const safetyTimer = window.setTimeout(finishFinale, (BTF_END_SEC - BTF_START_SEC + 2.5) * 1000);

    const onGesture = () => {
      if (audio.paused && !finished) {
        seekStart();
        audio
          .play()
          .then(() => setBtfBlocked(false))
          .catch(() => {});
      }
    };
    window.addEventListener('pointerdown', onGesture, { once: true });
    window.addEventListener('keydown', onGesture, { once: true });

    return () => {
      finished = true;
      window.clearInterval(pollId);
      window.clearTimeout(safetyTimer);
      window.removeEventListener('pointerdown', onGesture);
      window.removeEventListener('keydown', onGesture);
      audio.onloadedmetadata = null;
      audio.onended = null;
      audio.pause();
      stopFireworksAudioRef.current?.();
      stopFireworksAudioRef.current = null;
    };
  }, [stage, finalePhase, creditsKey]);

  /* ================= INTERLUDE: "POSLE POLA SATA..." ================= */
  if (stage === 'half_hour_later') {
    return (
      <div
        onClick={() => {
          setLineIdx(0);
          setStage('after_song_chat_2');
        }}
        className="fixed inset-0 z-50 w-screen h-screen bg-gradient-to-br from-[#0F0716] via-[#2B101C] to-[#1A0E06] text-white flex flex-col items-center justify-center p-6 text-center select-none cursor-pointer"
      >
        <p className="movie-msg-in font-display text-5xl sm:text-7xl font-black italic text-[#FDBA74] drop-shadow-[0_6px_34px_rgba(251,146,60,0.55)]">
          Posle pola sata...
        </p>
        <DjCornerPlayer {...djProps} />
      </div>
    );
  }

  /* ================= STAGE: RETURN BRIDGE RIDE (OPPOSITE DIRECTION) ================= */
  if (stage === 'bridge_return') {
    return (
      <div
        onClick={() => {
          setHouseStep('sit');
          setStage('arrive_house_exit');
        }}
        className="fixed inset-0 z-50 w-screen h-screen overflow-hidden bg-[#140B1A] select-none flex items-center justify-center cursor-pointer"
      >
        <LakeBridgeMorningReturnSvg />

        <div className="movie-car-idle relative z-20 w-full h-full max-w-[1440px] overflow-hidden">
          <PoloCabinBackLayer />

          <div className="absolute left-[4%] sm:left-[12%] md:left-[16%] bottom-[13%] z-20 flex flex-col items-center">
            <div className="relative h-[280px] sm:h-[335px] md:h-[380px] w-[260px] sm:w-[310px] md:w-[330px] overflow-hidden flex items-start justify-center">
              <SimsAvatarSvg
                config={{ ...outfitNoCat, headPose: 'upright' }}
                mood="happy"
                hidePlumbob
                className="h-[505px] sm:h-[600px] w-auto shrink-0 -mt-[42px] sm:-mt-[50px] brightness-[1.06]"
              />
            </div>
          </div>

          <div className="absolute right-[4%] sm:right-[12%] md:right-[16%] bottom-[13%] z-20 flex flex-col items-center">
            <div className="w-[260px] sm:w-[310px] md:w-[330px] flex justify-center">
              <NebojsaRealisticSvg
                expression="smile"
                className="h-[280px] sm:h-[335px] md:h-[380px] w-auto drop-shadow-[0_14px_26px_rgba(0,0,0,0.72)]"
              />
            </div>
          </div>

          <PoloCabinFrontLayer driving />

          {/* Gift box on A's lap, cleanly visible above the dashboard curve */}
          <div className="absolute left-[4%] sm:left-[12%] md:left-[16%] bottom-[13.5%] sm:bottom-[14.5%] w-[260px] sm:w-[310px] md:w-[330px] flex justify-center z-[35] pointer-events-none">
            <MiniGiftBoxSvg className="w-20 h-20 sm:w-24 sm:h-24" />
          </div>
        </div>

        <div className="absolute top-6 inset-x-0 z-40 flex justify-center px-4 pointer-events-none">
          <div className="inline-flex items-center gap-2 px-5 py-1.5 rounded-full bg-black/62 backdrop-blur-md border border-[#FDBA74]/40 text-xs sm:text-sm font-extrabold text-[#FED7AA]">
            <Sun className="w-4 h-4 text-[#FDBA74]" />
            <span>Povratak kući preko mosta...</span>
          </div>
        </div>

        <div className="fixed bottom-5 left-5 z-40">
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              setHouseStep('sit');
              setStage('arrive_house_exit');
            }}
            className="px-5 py-2 rounded-full bg-black/65 border border-white/25 text-xs sm:text-sm font-bold text-white cursor-pointer"
          >
            Nastavi →
          </button>
        </div>

        <DjCornerPlayer {...djProps} />
      </div>
    );
  }

  /* ================= STAGE: ARRIVE AT OPORNICA HOUSE & EXIT WITH GIFT BOX ================= */
  if (stage === 'arrive_house_exit') {
    const walkerLeft =
      houseStep === 'sit'
        ? '34%'
        : houseStep === 'walk_out'
          ? '58%'
          : '77%';
    const showWalker = houseStep !== 'sit';

    return (
      <div className="fixed inset-0 z-50 w-screen h-screen overflow-hidden bg-[#160E1F] select-none">
        <OpornicaMorningHouseSvg doorGlowing={houseStep === 'enter_house'} />

        {/* Parked silver 2003 VW Polo KG 169 AX outside her house */}
        <div className="absolute left-[4%] sm:left-[9%] bottom-[13%] sm:bottom-[14%] z-20 pointer-events-none">
          <ParkedPoloHouseSvg doorOpen={houseStep === 'walk_out'} />
        </div>

        {/* Character exiting with decorative gift box and walking inside house */}
        {showWalker && (
          <div
            className="absolute bottom-[15%] sm:bottom-[16%] z-30 flex flex-col items-center transition-all duration-[2400ms] ease-in-out pointer-events-none"
            style={{
              left: walkerLeft,
              transform: houseStep === 'enter_house' ? 'translateX(-50%) scale(0.72)' : 'translateX(-50%) scale(0.95)',
              opacity: houseStep === 'enter_house' ? 0.65 : 1,
            }}
          >
            <div className="relative movie-walk-bob flex items-center">
              <SimsAvatarSvg
                config={outfitNoCat}
                mood="happy"
                hidePlumbob
                className="h-44 sm:h-52 w-auto drop-shadow-[0_12px_20px_rgba(0,0,0,0.75)]"
              />
              <div className="absolute -right-5 top-[42%] z-40">
                <MiniGiftBoxSvg className="w-12 h-12 sm:w-14 sm:h-14" />
              </div>
            </div>
          </div>
        )}

        <div className="absolute top-6 inset-x-0 z-40 flex justify-center px-4 pointer-events-none">
          <div className="inline-flex items-center gap-2 px-5 py-1.5 rounded-full bg-black/62 backdrop-blur-md border border-[#FDE047]/40 text-xs sm:text-sm font-extrabold text-[#FEF08A]">
            <Gift className="w-4 h-4 text-[#FDA4AF]" />
            <span>
              {houseStep === 'sit'
                ? 'Stigli su ispred njene kuće...'
                : houseStep === 'walk_out'
                  ? `${heroName} izlazi sa poklonom...`
                  : `${heroName} ulazi u kuću i uzima telefon...`}
            </span>
          </div>
        </div>

      </div>
    );
  }

  /* ================= STAGE: FINAL DARK-MODE INSTAGRAM DM CHAT ================= */
  if (stage === 'final_dm_chat') {
    const visibleMessages = FINAL_DM_MESSAGES.slice(0, dmCount);
    const hasMore = dmCount < FINAL_DM_MESSAGES.length;

    return (
      <div className="fixed inset-0 z-50 w-screen h-screen overflow-hidden bg-[#050608] text-white flex flex-col items-center justify-center p-3 sm:p-6 select-none">
        <div
          onClick={() => {
            if (hasMore) setDmCount((c) => c + 1);
          }}
          className="w-full max-w-[420px] h-[min(86vh,730px)] rounded-[32px] bg-[#0B0D12] border border-white/15 shadow-[0_24px_80px_rgba(0,0,0,0.9)] flex flex-col overflow-hidden cursor-pointer"
        >
          {/* IG DM Header */}
          <div className="px-4 py-3 border-b border-white/10 flex items-center gap-3 bg-[#10131A]">
            <div className="w-9 h-9 rounded-full overflow-hidden border border-[#38BDF8]/50 shrink-0">
              <img
                src="/assets/aistudio/image_37fba380.png"
                alt="Nebojša"
                className="w-full h-full object-cover scale-[1.08]"
              />
            </div>
            <div className="leading-tight min-w-0">
              <div className="text-sm font-bold text-white truncate">Nebojša</div>
              <div className="text-[11px] text-[#7DD3FC]">Aktivno sada</div>
            </div>
          </div>

          {/* Scrollable chat messages */}
          <div
            ref={dmScrollRef}
            className="flex-1 overflow-y-auto px-3.5 py-4 space-y-2 scroll-smooth"
          >
            {visibleMessages.map((msg, idx) => {
              const isHer = msg.sender === 'A';
              return (
                <div
                  key={idx}
                  className={`movie-msg-in flex items-end gap-2 ${
                    isHer ? 'justify-end' : 'justify-start'
                  }`}
                >
                  {!isHer && (
                    <img
                      src="/assets/aistudio/image_37fba380.png"
                      alt="S"
                      className="w-6 h-6 rounded-full object-cover shrink-0 scale-[1.08]"
                    />
                  )}
                  <div
                    className={`max-w-[78%] px-3.5 py-2 rounded-2xl text-[13px] sm:text-[13.5px] leading-snug font-medium ${
                      isHer
                        ? 'bg-gradient-to-r from-[#6366F1] to-[#A855F7] text-white rounded-br-sm'
                        : 'bg-[#262A34] text-white/95 rounded-bl-sm'
                    }`}
                  >
                    {msg.text}
                  </div>
                </div>
              );
            })}
          </div>

          {/* Footer control */}
          <div className="px-4 py-3 border-t border-white/10 bg-[#10131A] flex items-center justify-between gap-2">
            <span className="text-[11px] text-white/50 font-medium">
              {dmCount} / {FINAL_DM_MESSAGES.length}
            </span>
            {hasMore ? (
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  setDmCount((c) => c + 1);
                }}
                className="px-4 py-1.5 rounded-full bg-gradient-to-r from-[#6366F1] to-[#EC4899] text-xs font-extrabold text-white cursor-pointer"
              >
                Sledeća poruka →
              </button>
            ) : (
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  setCreditsKey((k) => k + 1);
                  setStage('final_credits');
                }}
                className="movie-msg-in px-5 py-1.5 rounded-full bg-gradient-to-r from-[#EA580C] via-[#EC4899] to-[#F59E0B] text-xs font-black text-white shadow-[0_6px_20px_rgba(236,72,153,0.45)] hover:scale-105 transition cursor-pointer"
              >
                Za kraj →
              </button>
            )}
          </div>
        </div>
      </div>
    );
  }

  /* ================= STAGE: FINAL SEQUENTIAL 2027 MESSAGE + FIREWORKS + BACK TO FRIENDS ================= */
  if (stage === 'final_credits') {
    const activeBtfLine =
      finalePhase === 'playing'
        ? BTF_LYRICS.find((l) => btfTime >= l.start && btfTime < l.end) || BTF_LYRICS[0]
        : null;
    const activeWords = activeBtfLine ? activeBtfLine.text.split(' ') : [];
    const lineDur = activeBtfLine ? activeBtfLine.end - activeBtfLine.start : 1;
    const wordStep = activeWords.length > 0 ? (lineDur * 0.86) / activeWords.length : 1;

    return (
      <div
        onClick={() => {
          if (finalePhase === 'credits') {
            setCreditsStep((s) => (s < 3 ? ((s + 1) as 1 | 2 | 3) : 3));
          }
        }}
        className={`fixed inset-0 z-50 w-screen h-screen overflow-hidden bg-gradient-to-b from-[#04050C] via-[#17091C] to-[#301017] text-white flex flex-col items-center justify-center p-6 sm:p-10 pb-24 select-none ${
          finalePhase === 'credits' ? 'cursor-pointer' : ''
        }`}
      >
        {/* Soft warm horizon glow */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute bottom-[-18%] left-1/2 -translate-x-1/2 w-[920px] h-[540px] rounded-full bg-[radial-gradient(circle,rgba(251,146,60,0.3)_0%,rgba(225,29,72,0.14)_46%,transparent_75%)]"
        />

        {/* Twinkling night stars */}
        <div aria-hidden="true" className="pointer-events-none absolute inset-0 z-[1]">
          {CREDIT_STARS.map((st) => (
            <span
              key={st.id}
              className="hp-star absolute rounded-full bg-[#FEF3C7]"
              style={{
                left: `${st.left}%`,
                top: `${st.top}%`,
                width: `${st.size}px`,
                height: `${st.size}px`,
                animationDuration: `${st.dur}s`,
                animationDelay: `${st.delay}s`,
              }}
            />
          ))}
        </div>

        {/* High-DPI New Year fireworks canvas (runs strictly during 'playing' finale) */}
        {finalePhase === 'playing' && (
          <FireworksCanvas key={`fw-${creditsKey}`} intensity="finale" />
        )}

        {/* Center text stage */}
        <div
          className={`relative z-10 w-full text-center px-4 sm:px-8 ${
            finalePhase === 'playing' ? 'max-w-6xl' : 'max-w-3xl'
          }`}
        >
          {finalePhase === 'credits' && creditsStep < 3 && (
            <div className="space-y-6 sm:space-y-8">
              <p
                key={`c1-${creditsKey}`}
                className="credits-glide-down font-sans text-lg sm:text-2xl leading-relaxed font-medium text-[#FFF7ED] drop-shadow-[0_4px_24px_rgba(0,0,0,0.92)]"
              >
                Ovo je mali znak pažnje povodom Nove godine jer ti nikada ništa nisam poklonio a da te podseti na mene, a ovako se bar nadam da ćeš zapamtiti bar deo..
              </p>

              {creditsStep >= 2 && (
                <p
                  key={`c2-${creditsKey}`}
                  className="credits-glide-down font-sans text-lg sm:text-2xl leading-relaxed font-medium text-[#FFEDD5] drop-shadow-[0_4px_24px_rgba(0,0,0,0.92)]"
                >
                  Želim ti najsrećniju 2027. godinu i želim ti sve najlepše u životu, bila sa mnom ili ne, posebna si osoba za mene.
                </p>
              )}
            </div>
          )}

          {finalePhase === 'credits' && creditsStep === 3 && (
            <div
              key={`c3-${creditsKey}`}
              className="credits-finale-pop flex flex-col items-center gap-4 sm:gap-5 rounded-3xl bg-black/28 backdrop-blur-[2px] px-6 py-7 sm:px-10 sm:py-9 border border-white/10"
            >
              <h2 className="font-display text-4xl sm:text-6xl font-black italic tracking-wide text-[#FDE047] drop-shadow-[0_6px_30px_rgba(250,204,21,0.65)]">
                Za kraj
              </h2>
              <p className="font-sans text-xl sm:text-3xl font-extrabold leading-snug text-[#FFE4E6] drop-shadow-[0_4px_26px_rgba(244,63,94,0.65)]">
                Značiš mi, sve najlepše u 2027. godini, ljubi te tvoj kid
              </p>
            </div>
          )}

          {finalePhase === 'playing' && activeBtfLine && (
            <div className="flex flex-col items-center gap-6">
              <p
                key={`btf-${activeBtfLine.start}`}
                className="flex flex-wrap justify-center gap-x-3.5 gap-y-2.5 sm:gap-x-5 sm:gap-y-4 font-display text-4xl sm:text-6xl md:text-7xl lg:text-8xl font-black tracking-tight leading-[1.08]"
              >
                {activeWords.map((word, idx) => {
                  const wordStart = activeBtfLine.start + idx * wordStep;
                  const active = btfTime >= wordStart;
                  const isCurrent =
                    btfTime >= wordStart && btfTime < wordStart + wordStep + 0.15;
                  return (
                    <span
                      key={`${activeBtfLine.start}-${idx}`}
                      className={`inline-block transition-all duration-300 ${
                        isCurrent
                          ? 'text-[#FEF08A] scale-110 drop-shadow-[0_0_28px_rgba(250,204,21,0.9)]'
                          : active
                            ? 'text-white opacity-100 drop-shadow-[0_4px_22px_rgba(244,63,94,0.65)]'
                            : 'text-white/25 scale-95'
                      }`}
                    >
                      {word}
                    </span>
                  );
                })}
              </p>

              {btfBlocked && (
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    if (btfAudioRef.current) {
                      btfAudioRef.current
                        .play()
                        .then(() => setBtfBlocked(false))
                        .catch(() => {});
                    }
                  }}
                  className="inline-flex items-center gap-2 px-5 py-2 rounded-full bg-white/15 hover:bg-white/25 border border-white/30 text-xs sm:text-sm font-bold text-[#FEF08A] cursor-pointer"
                >
                  <Play className="w-4 h-4" />
                  <span>Pusti zvuk</span>
                </button>
              )}
            </div>
          )}

          {finalePhase === 'ended' && (
            <div className="credits-finale-pop flex flex-col items-center gap-6">
              <p className="font-display text-3xl sm:text-5xl font-black italic text-[#FEF08A] drop-shadow-[0_6px_30px_rgba(250,204,21,0.45)]">
                Kraj · 2027
              </p>
              <div className="flex flex-wrap items-center justify-center gap-3 sm:gap-4">
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    setCreditsKey((k) => k + 1);
                    setCreditsStep(1);
                    setFinalePhase('credits');
                  }}
                  className="inline-flex items-center gap-2 px-7 py-3 rounded-full bg-gradient-to-r from-[#EA580C] via-[#EC4899] to-[#F59E0B] border border-white/25 text-sm sm:text-base font-extrabold text-white shadow-[0_12px_32px_rgba(236,72,153,0.48)] hover:scale-105 active:scale-95 transition-transform cursor-pointer"
                >
                  <RotateCcw className="w-4 h-4" />
                  <span>Opet vidi kraj</span>
                </button>

                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    window.dispatchEvent(new CustomEvent('dizel:restart-all'));
                  }}
                  className="inline-flex items-center gap-2 px-7 py-3 rounded-full bg-white/12 hover:bg-white/22 border border-white/25 text-sm sm:text-base font-extrabold text-white backdrop-blur-sm hover:scale-105 active:scale-95 transition-transform cursor-pointer"
                >
                  <span>Ispočetka</span>
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    );
  }

  /* ================= STAGE: LOCKED DUET SONG & SINGING CLOUDS ================= */
  if (stage === 'nebojsa_song_duet') {
    const pct =
      songDuration > 0 ? Math.min(100, (songCurrent / songDuration) * 100) : 0;
    const activeCue =
      GDE_SI_TIMELINE.find((c) => songCurrent >= c.start && songCurrent < c.end) ||
      GDE_SI_TIMELINE[GDE_SI_TIMELINE.length - 1];
    const showHerCloud = activeCue.speaker === 'A' || activeCue.speaker === 'both' || activeCue.speaker === 'inst';
    const showHisCloud = activeCue.speaker === 'S' || activeCue.speaker === 'both' || activeCue.speaker === 'inst';

    return (
      <div className="fixed inset-0 z-50 w-screen h-screen overflow-hidden bg-[#120714] select-none flex items-center justify-center">
        <div className="absolute inset-0 bg-gradient-to-b from-[#1E1032] via-[#9A1D24] to-[#FB923C]" />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute left-1/2 -translate-x-1/2 bottom-[24%] w-[560px] h-[560px] rounded-full bg-[radial-gradient(circle,rgba(254,240,138,0.88)_0%,rgba(251,146,60,0.58)_36%,transparent_78%)] sunrise-pulse-glow"
        />

        <div className="relative w-full h-full max-w-[1440px] overflow-hidden">
          <PoloCabinBackLayer />

          {/* Floating notes */}
          <div className="pointer-events-none absolute inset-x-0 top-[20%] flex justify-center gap-8 text-3xl text-[#FEF08A] opacity-90 z-30">
            <span className="animate-bounce">♪</span>
            <span className="animate-bounce text-[#FDA4AF]" style={{ animationDelay: '180ms' }}>
              ♫
            </span>
            <span className="animate-bounce" style={{ animationDelay: '340ms' }}>
              ♪
            </span>
          </div>

          {/* Refren badge when both sing together */}
          {activeCue.speaker === 'both' && (
            <div className="pointer-events-none absolute top-5 inset-x-0 z-40 flex justify-center px-4">
              <div className="movie-msg-in inline-flex items-center gap-2 px-4 py-1 rounded-full bg-black/60 backdrop-blur-md border border-[#FDE047]/55 text-[11px] sm:text-xs font-extrabold tracking-wide text-[#FEF08A] shadow-lg">
                <span>♪ Zajedno pevamo refren ♪</span>
              </div>
            </div>
          )}

          {/* LEFT: A singing along in cloud */}
          <div className="absolute bottom-[13%] sm:bottom-[12%] left-[4%] sm:left-[12%] md:left-[16%] z-20 flex flex-col items-center">
            {showHerCloud && (
              <div
                key={`ly-a-${activeCue.start}`}
                className="movie-msg-in absolute -top-28 sm:-top-32 left-1/2 -translate-x-1/2 w-[250px] sm:w-[325px] z-40"
              >
                <div
                  className={`relative rounded-2xl bg-white/95 border-2 px-4 py-2.5 text-[#2C140A] text-center shadow-[0_14px_30px_rgba(0,0,0,0.45)] text-xs sm:text-sm ${
                    activeCue.speaker === 'both' ? 'border-[#FACC15] shadow-[0_0_24px_rgba(250,204,21,0.45)]' : 'border-[#FB923C]'
                  }`}
                >
                  <KaraokeCloudText cue={activeCue} currentSec={songCurrent} />
                  <span
                    className={`absolute -bottom-2 left-1/2 -translate-x-1/2 w-3.5 h-3.5 bg-white border-r-2 border-b-2 rotate-45 ${
                      activeCue.speaker === 'both' ? 'border-[#FACC15]' : 'border-[#FB923C]'
                    }`}
                  />
                </div>
              </div>
            )}
            <div className={`relative h-[285px] sm:h-[340px] w-[260px] sm:w-[310px] md:w-[330px] overflow-hidden flex items-start justify-center ${songPlaying ? 'movie-char-breathe' : ''}`}>
              <SimsAvatarSvg
                config={{ ...outfitNoCat, headPose: 'upright' }}
                mood="happy"
                hidePlumbob
                className="h-[510px] sm:h-[605px] w-auto shrink-0 -mt-[42px] sm:-mt-[50px] brightness-[1.08]"
              />
            </div>
          </div>

          {/* RIGHT: Nebojša holding iPhone SE singing along */}
          <div className="absolute bottom-[13%] sm:bottom-[12%] right-[4%] sm:right-[12%] md:right-[16%] z-20 flex flex-col items-center">
            {showHisCloud && (
              <div
                key={`ly-s-${activeCue.start}`}
                className="movie-msg-in absolute -top-28 sm:-top-32 left-1/2 -translate-x-1/2 w-[250px] sm:w-[325px] z-40"
              >
                <div
                  className={`relative rounded-2xl bg-white/95 border-2 px-4 py-2.5 text-[#2C140A] text-center shadow-[0_14px_30px_rgba(0,0,0,0.45)] text-xs sm:text-sm ${
                    activeCue.speaker === 'both' ? 'border-[#FACC15] shadow-[0_0_24px_rgba(250,204,21,0.45)]' : 'border-[#FB7185]'
                  }`}
                >
                  <KaraokeCloudText cue={activeCue} currentSec={songCurrent} />
                  <span
                    className={`absolute -bottom-2 left-1/2 -translate-x-1/2 w-3.5 h-3.5 bg-white border-r-2 border-b-2 rotate-45 ${
                      activeCue.speaker === 'both' ? 'border-[#FACC15]' : 'border-[#FB7185]'
                    }`}
                  />
                </div>
              </div>
            )}
            <div className={`w-[260px] sm:w-[310px] md:w-[330px] flex justify-center ${songPlaying ? 'movie-char-breathe' : ''}`}>
              <NebojsaRealisticSvg
                expression="bigSmile"
                blushing
                className="h-[285px] sm:h-[340px] w-auto drop-shadow-[0_14px_26px_rgba(67,20,7,0.72)]"
              />
            </div>
          </div>

          <PoloCabinFrontLayer />

          {/* Gift box on A's lap, cleanly visible above the dashboard curve */}
          <div className="absolute left-[4%] sm:left-[12%] md:left-[16%] bottom-[13.5%] sm:bottom-[14.5%] w-[260px] sm:w-[310px] md:w-[330px] flex justify-center z-[35] pointer-events-none">
            <MiniGiftBoxSvg className="w-20 h-20 sm:w-24 sm:h-24" />
          </div>
        </div>

        {/* Locked Black iPhone SE center player (NO prev/next skip controls!) */}
        <div className="fixed bottom-5 inset-x-0 z-50 flex flex-col items-center gap-3 px-4">
          <div className="w-full max-w-[340px] rounded-2xl bg-black/82 backdrop-blur-md border border-[#FB7185]/60 p-3.5 shadow-[0_18px_46px_rgba(0,0,0,0.85)] text-white">
            <div className="flex items-center gap-3">
              <div
                className={`w-10 h-10 rounded-full bg-gradient-to-br from-[#EA580C] to-[#EC4899] flex items-center justify-center shrink-0 ${
                  songPlaying ? 'film-reel-spin' : ''
                }`}
              >
                <Disc3 className="w-5 h-5" />
              </div>
              <div className="min-w-0 flex-1">
                <div className="flex items-center gap-1.5 text-[10px] font-black uppercase tracking-wider text-[#FDA4AF]">
                  <Music className="w-3 h-3" />
                  <span>Pevamo zajedno</span>
                </div>
                <div className="text-xs font-bold truncate text-white/95">
                  Bajaga i Instruktori - Gde si
                </div>
              </div>
              {!songPlaying && !songFinished && (
                <button
                  type="button"
                  onClick={() => {
                    if (songAudioRef.current) {
                      songAudioRef.current.play().then(() => setSongPlaying(true)).catch(() => {});
                    }
                  }}
                  className="w-9 h-9 rounded-full bg-gradient-to-r from-[#EA580C] to-[#EC4899] flex items-center justify-center cursor-pointer"
                  aria-label="Pusti pesmu"
                >
                  <Play className="w-4 h-4 ml-0.5" />
                </button>
              )}
            </div>

            {/* Progress bar */}
            <div className="mt-2.5 h-1.5 w-full rounded-full bg-white/15 overflow-hidden">
              <div
                className="h-full bg-gradient-to-r from-[#FDE047] via-[#FB923C] to-[#EC4899] transition-all duration-300"
                style={{ width: `${pct}%` }}
              />
            </div>
            <div className="mt-1 flex justify-between text-[10px] font-mono text-white/65">
              <span>{formatSeconds(songCurrent)}</span>
              <span>{formatSeconds(songDuration)}</span>
            </div>
          </div>

          {songFinished && (
            <button
              type="button"
              onClick={() => {
                setLineIdx(0);
                setStage('after_song_chat');
              }}
              className="movie-msg-in inline-flex items-center gap-2 px-7 py-2.5 rounded-full bg-gradient-to-r from-[#EA580C] to-[#F43F5E] border border-white/25 text-sm font-extrabold text-white shadow-[0_12px_30px_rgba(234,88,12,0.5)] hover:scale-105 cursor-pointer"
            >
              <span>Nastavi →</span>
            </button>
          )}
        </div>
      </div>
    );
  }

  /* ================= STAGES: CAR TALK (HP / AFTER SONG 1 / AFTER SONG 2) ================= */
  const activeLines =
    stage === 'car_talk_hp'
      ? HP_TALK_LINES
      : stage === 'after_song_chat'
        ? AFTER_SONG_1
        : AFTER_SONG_2;
  const current = activeLines[lineIdx];
  const isLast = lineIdx >= activeLines.length - 1;

  function handleNextLine() {
    if (!isLast) {
      setLineIdx((i) => i + 1);
      return;
    }
    if (stage === 'car_talk_hp') {
      setStage('nebojsa_song_duet');
    } else if (stage === 'after_song_chat') {
      setStage('half_hour_later');
    } else {
      setStage('bridge_return');
    }
  }

  const nextBtnLabel = !isLast
    ? 'Dalje →'
    : stage === 'car_talk_hp'
      ? 'Daj mu telefon →'
      : stage === 'after_song_chat'
        ? 'Posle pola sata →'
        : 'Krenite kući →';

  return (
    <div
      onClick={handleNextLine}
      className="fixed inset-0 z-50 w-screen h-screen overflow-hidden bg-[#120714] select-none flex items-center justify-center cursor-pointer"
    >
      <div className="absolute inset-0 bg-gradient-to-b from-[#1E1032] via-[#9A1D24] to-[#FB923C]" />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute left-1/2 -translate-x-1/2 bottom-[24%] w-[560px] h-[560px] rounded-full bg-[radial-gradient(circle,rgba(254,240,138,0.92)_0%,rgba(251,146,60,0.6)_34%,rgba(220,38,38,0.28)_64%,transparent_80%)] sunrise-pulse-glow"
      />

      <div className="relative w-full h-full max-w-[1440px] overflow-hidden">
        {/* Horizon hills seen through the VW Polo windshield */}
        <svg viewBox="0 0 800 180" className="absolute inset-x-0 bottom-[26%] w-full h-[26%] opacity-85 pointer-events-none" preserveAspectRatio="none">
          <path d="M0 110 Q160 66 320 96 Q480 62 640 88 Q740 72 800 84 L800 180 L0 180 Z" fill="#220E18" />
        </svg>

        <PoloCabinBackLayer />

        {/* LEFT: A holding gift box */}
        <div className="absolute bottom-[13%] sm:bottom-[12%] left-[4%] sm:left-[12%] md:left-[16%] z-20 flex flex-col items-center">
          {current.speaker === 'A' && current.text && (
            <div
              key={`${stage}-a-${lineIdx}`}
              className="movie-msg-in absolute -top-28 sm:-top-32 left-1/2 -translate-x-1/2 w-[250px] sm:w-[320px] z-40 pointer-events-none"
            >
              <div className="relative rounded-2xl bg-gradient-to-br from-[#FFF7ED] to-[#FFEDD5] border-2 border-[#FB923C] px-4 py-2.5 text-[#2C140A] shadow-[0_14px_34px_rgba(0,0,0,0.55)] text-center">
                <div className="text-[13px] sm:text-[15.5px] font-extrabold leading-snug">
                  {current.text}
                </div>
                <span className="absolute -bottom-2.5 left-1/2 -translate-x-1/2 w-4 h-4 bg-[#FFEDD5] border-r-2 border-b-2 border-[#FB923C] rotate-45" />
              </div>
            </div>
          )}

          <div className="relative h-[285px] sm:h-[340px] md:h-[385px] w-[260px] sm:w-[310px] md:w-[330px] overflow-hidden flex items-start justify-center">
            <SimsAvatarSvg
              config={{ ...outfitNoCat, headPose: 'upright' }}
              mood="happy"
              hidePlumbob
              className="h-[510px] sm:h-[605px] md:h-[685px] w-auto shrink-0 -mt-[42px] sm:-mt-[50px] sepia-[0.14] saturate-[1.16]"
            />
          </div>
        </div>

        {/* RIGHT: Nebojša (S) */}
        <div className="absolute bottom-[13%] sm:bottom-[12%] right-[4%] sm:right-[12%] md:right-[16%] z-20 flex flex-col items-center">
          {current.speaker === 'S' && current.text && (
            <div
              key={`${stage}-s-${lineIdx}`}
              className="movie-msg-in absolute -top-28 sm:-top-32 left-1/2 -translate-x-1/2 w-[250px] sm:w-[325px] z-40 pointer-events-none"
            >
              <div className="relative rounded-2xl bg-gradient-to-br from-[#FFF1F2] to-[#FFE4E6] border-2 border-[#FB7185] px-4 py-2.5 text-[#2C140A] shadow-[0_14px_34px_rgba(0,0,0,0.55)] text-center">
                <div className="text-[13px] sm:text-[15.5px] font-extrabold leading-snug">
                  {current.text}
                </div>
                <span className="absolute -bottom-2.5 left-1/2 -translate-x-1/2 w-4 h-4 bg-[#FFE4E6] border-r-2 border-b-2 border-[#FB7185] rotate-45" />
              </div>
            </div>
          )}

          {current.speaker === 'S_laugh' && (
            <div className="movie-msg-in absolute -top-28 sm:-top-32 left-1/2 -translate-x-1/2 flex flex-col items-center z-40 pointer-events-none">
              <div className="text-3xl animate-bounce">😂</div>
              <div className="mt-1 px-4 py-1.5 rounded-full bg-[#FEF08A] border-2 border-[#F59E0B] text-[#451A03] text-xs sm:text-sm font-black shadow-lg">
                {current.note}
              </div>
            </div>
          )}

          <div className="w-[260px] sm:w-[310px] md:w-[330px] flex justify-center">
            <NebojsaRealisticSvg
              expression={current.speaker === 'S_laugh' ? 'bigSmile' : 'smile'}
              blushing={current.speaker === 'S_laugh'}
              className="h-[285px] sm:h-[340px] md:h-[385px] w-auto brightness-[1.06] sepia-[0.14] saturate-[1.15] drop-shadow-[0_14px_26px_rgba(67,20,7,0.72)]"
            />
          </div>
        </div>

        <PoloCabinFrontLayer />

        {/* Gift box on A's lap, cleanly visible above the dashboard curve */}
        <div className="absolute left-[4%] sm:left-[12%] md:left-[16%] bottom-[13.5%] sm:bottom-[14.5%] w-[260px] sm:w-[310px] md:w-[330px] flex justify-center z-[35] pointer-events-none">
          <MiniGiftBoxSvg className="w-24 h-24 sm:w-28 sm:h-28" />
        </div>
      </div>

      {/* Bottom-left manual controls */}
      <div className="fixed bottom-5 left-5 z-50 flex items-center gap-2">
        {lineIdx > 0 && (
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              setLineIdx((i) => i - 1);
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
            handleNextLine();
          }}
          className="inline-flex items-center gap-2 px-5 py-2 rounded-full bg-gradient-to-r from-[#EA580C] to-[#F43F5E] border border-white/25 text-xs sm:text-sm font-extrabold text-white shadow-[0_10px_28px_rgba(234,88,12,0.5)] hover:scale-105 cursor-pointer"
        >
          <span>{nextBtnLabel}</span>
        </button>
      </div>

      <DjCornerPlayer {...djProps} />
    </div>
  );
}
