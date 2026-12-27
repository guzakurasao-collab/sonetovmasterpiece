import { useEffect, useRef, useState } from 'react';
import {
  Eye,
  KeyRound,
  Lock,
  LockOpen,
  Music,
  Play,
  Square,
  Trash2,
  Upload,
  Volume2,
  X,
} from 'lucide-react';
import { MusicSlotKey, MusicTrackMeta, formatBytes, formatSeconds } from '../utils/musicStore';
import { RAGE_LEVELS } from '../data/rageLevels';

const CREATOR_PIN = '1604';

export type CreatorAction =
  | { kind: 'INTRO' }
  | { kind: 'CHARACTER_CREATE' }
  | { kind: 'F1_DRIVERS' }
  | { kind: 'F1_TRACKS' }
  | { kind: 'F1_READY' }
  | { kind: 'F1_RACE' }
  | { kind: 'F1_PODIUM_PREVIEW' }
  | { kind: 'RAGE_CHAR_SELECT' }
  | { kind: 'RAGE_LEVEL'; levelIdx: number }
  | { kind: 'RAGE_DEATH' }
  | { kind: 'RAGE_ULTIMATUM' }
  | { kind: 'RAGE_SONE_SLIDE' }
  | { kind: 'RAGE_VICTORY_GRINDER' }
  | { kind: 'RAGE_VICTORY_CLEAN' }
  | { kind: 'THIRD_GAME' }
  | { kind: 'FOURTH_GAME' }
  | { kind: 'FOURTH_GAME_SHOP' }
  | { kind: 'FOURTH_GAME_MOVIE' };

interface MusicManagerModalProps {
  isOpen: boolean;
  currentSlot: MusicSlotKey;
  tracks: Partial<Record<MusicSlotKey, MusicTrackMeta>>;
  volume: number;
  muted: boolean;
  onChangeVolume: (val: number) => void;
  onUpload: (slot: MusicSlotKey, file: File) => Promise<void>;
  onChangeStart: (slot: MusicSlotKey, startSeconds: number) => void;
  onRemove: (slot: MusicSlotKey) => Promise<void>;
  onCreatorAction: (action: CreatorAction) => void;
  onClose: () => void;
}

const STAGE_SLOTS: { id: MusicSlotKey; title: string; subtitle: string; accentHex?: string }[] = [
  {
    id: 'INTRO',
    title: 'Početni ekran (Prijava)',
    subtitle: 'Pesma dok igrač upisuje ime i čita uvod',
  },
  {
    id: 'CHARACTER_CREATE',
    title: 'Kreator karaktera (soba i orman)',
    subtitle: 'Pesma dok pravi svoj lik, bira odeću, tetovaže i mačku',
  },
  {
    id: 'DRIVER_SELECT',
    title: 'Izbor vozača',
    subtitle: 'Pesma dok biraš Kimija ili Maxa',
  },
  {
    id: 'TRACK_SELECT_KIMI',
    title: 'Izbor staze · Kimi Antonelli',
    subtitle: 'Posebna pesma kada biraš stazu za Kimija (#12)',
    accentHex: '#00C4B4',
  },
  {
    id: 'TRACK_SELECT_MAX',
    title: 'Izbor staze · Max Verstappen',
    subtitle: 'Posebna pesma kada biraš stazu za Maxa (#3)',
    accentHex: '#E1262D',
  },
  {
    id: 'RACE_READY',
    title: 'Startna lista',
    subtitle: 'Pesma pred start duela i izbor krugova',
  },
  {
    id: 'RACING_KIMI',
    title: 'Trka · Kimi Antonelli',
    subtitle: 'Pozadinska muzika dok voziš Kimija (#12)',
    accentHex: '#00C4B4',
  },
  {
    id: 'RACING_MAX',
    title: 'Trka · Max Verstappen',
    subtitle: 'Pozadinska muzika dok voziš Maxa (#3)',
    accentHex: '#E1262D',
  },
  {
    id: 'RAGE_GAME_KIMI',
    title: 'Druga igra · Kimi Antonelli',
    subtitle: 'Muzika za ragebait igru sa čovečuljkom Kimijem (#12)',
    accentHex: '#00C4B4',
  },
  {
    id: 'RAGE_GAME_MAX',
    title: 'Druga igra · Max Verstappen',
    subtitle: 'Muzika za ragebait igru sa čovečuljkom Maxom (#3)',
    accentHex: '#E1262D',
  },
  {
    id: 'STORY_1',
    title: 'Instagram stori 1 · ❤️‍🔥',
    subtitle: 'Zvuk koji se pušta kada se otvori istaknuti stori ❤️‍🔥',
    accentHex: '#F472B6',
  },
  {
    id: 'STORY_2',
    title: 'Instagram stori 2 · 🦈',
    subtitle: 'Zvuk koji se pušta kada se otvori istaknuti stori 🦈',
    accentHex: '#38BDF8',
  },
  {
    id: 'STORY_3',
    title: 'Instagram stori 3 · 💋',
    subtitle: 'Zvuk koji se pušta kada se otvori istaknuti stori 💋',
    accentHex: '#FB7185',
  },
  {
    id: 'STORY_4',
    title: 'Instagram stori 4 · 🤧',
    subtitle: 'Zvuk koji se pušta kada se otvori istaknuti stori 🤧',
    accentHex: '#FACC15',
  },
  {
    id: 'DJ_1',
    title: 'AJDE DJ MEŠAJ · Pesma 1',
    subtitle: 'MP3 pesma za crni iPhone SE u kolima na mostu',
    accentHex: '#38BDF8',
  },
  {
    id: 'DJ_2',
    title: 'AJDE DJ MEŠAJ · Pesma 2',
    subtitle: 'MP3 pesma za crni iPhone SE u kolima na mostu',
    accentHex: '#A78BFA',
  },
  {
    id: 'DJ_3',
    title: 'AJDE DJ MEŠAJ · Pesma 3',
    subtitle: 'MP3 pesma za crni iPhone SE u kolima na mostu',
    accentHex: '#F472B6',
  },
  {
    id: 'DJ_4',
    title: 'AJDE DJ MEŠAJ · Pesma 4',
    subtitle: 'MP3 pesma za crni iPhone SE u kolima na mostu',
    accentHex: '#34D399',
  },
  {
    id: 'DJ_5',
    title: 'AJDE DJ MEŠAJ · Pesma 5',
    subtitle: 'MP3 pesma za crni iPhone SE u kolima na mostu',
    accentHex: '#FB923C',
  },
  {
    id: 'DJ_6',
    title: 'AJDE DJ MEŠAJ · Pesma 6',
    subtitle: 'MP3 pesma za crni iPhone SE u kolima na mostu',
    accentHex: '#FACC15',
  },
  {
    id: 'DJ_7',
    title: 'AJDE DJ MEŠAJ · Pesma 7',
    subtitle: 'MP3 pesma za crni iPhone SE u kolima',
    accentHex: '#38BDF8',
  },
  {
    id: 'DJ_8',
    title: 'AJDE DJ MEŠAJ · Pesma 8',
    subtitle: 'MP3 pesma za crni iPhone SE u kolima',
    accentHex: '#A78BFA',
  },
  {
    id: 'DJ_9',
    title: 'AJDE DJ MEŠAJ · Pesma 9',
    subtitle: 'MP3 pesma za crni iPhone SE u kolima',
    accentHex: '#F472B6',
  },
  {
    id: 'DJ_10',
    title: 'AJDE DJ MEŠAJ · Pesma 10',
    subtitle: 'MP3 pesma za crni iPhone SE u kolima',
    accentHex: '#34D399',
  },
  {
    id: 'DJ_11',
    title: 'AJDE DJ MEŠAJ · Pesma 11',
    subtitle: 'MP3 pesma za crni iPhone SE u kolima',
    accentHex: '#FB923C',
  },
  {
    id: 'DJ_12',
    title: 'AJDE DJ MEŠAJ · Pesma 12',
    subtitle: 'MP3 pesma za crni iPhone SE u kolima',
    accentHex: '#FACC15',
  },
  {
    id: 'NEBOJSA_SONG',
    title: 'Nebojšina pesma (zaključan duet u kolima)',
    subtitle: 'MP3 koji Nebojša pušta — zaključan dok se ne završi cela pesma',
    accentHex: '#FB7185',
  },
  {
    id: 'TREZOR_CLIMB',
    title: 'Klub Trezor · Pesma dok se penju (15s)',
    subtitle: 'Pesma koja ide u Trezoru dok se penju uz stepenice (15 sekundi)',
    accentHex: '#22D3EE',
  },
];

export function MusicManagerModal({
  isOpen,
  currentSlot,
  tracks,
  volume,
  muted,
  onChangeVolume,
  onUpload,
  onChangeStart,
  onRemove,
  onCreatorAction,
  onClose,
}: MusicManagerModalProps) {
  const inputRefs = useRef<Partial<Record<MusicSlotKey, HTMLInputElement | null>>>({});
  const pinInputRef = useRef<HTMLInputElement | null>(null);
  const previewAudioRef = useRef<HTMLAudioElement | null>(null);
  const [previewStage, setPreviewStage] = useState<MusicSlotKey | null>(null);
  const [unlocked, setUnlocked] = useState(false);
  const [activeTab, setActiveTab] = useState<'PREVIEW' | 'MUSIC'>('PREVIEW');
  const [pinValue, setPinValue] = useState('');
  const [pinError, setPinError] = useState<string | null>(null);
  const [uploadingStage, setUploadingStage] = useState<MusicSlotKey | null>(null);
  const [errorText, setErrorText] = useState<string | null>(null);

  const uploadedCount = Object.keys(tracks).length;

  function stopPreview() {
    if (previewAudioRef.current) {
      previewAudioRef.current.pause();
      previewAudioRef.current.currentTime = 0;
    }
    setPreviewStage(null);
  }

  // Automatically re-lock and stop preview every time the modal closes
  useEffect(() => {
    if (!isOpen) {
      stopPreview();
      setUnlocked(false);
      setPinValue('');
      setPinError(null);
      setErrorText(null);
      setActiveTab('PREVIEW');
    } else if (!unlocked) {
      window.setTimeout(() => {
        pinInputRef.current?.focus();
      }, 60);
    }
  }, [isOpen, unlocked]);

  useEffect(() => {
    if (previewAudioRef.current) {
      previewAudioRef.current.volume = muted ? 0 : volume;
    }
  }, [volume, muted]);

  useEffect(() => {
    return () => {
      previewAudioRef.current?.pause();
    };
  }, []);

  if (!isOpen) return null;

  function handleUnlockSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (pinValue.trim() === CREATOR_PIN) {
      setUnlocked(true);
      setPinValue('');
      setPinError(null);
    } else {
      setPinError('Pogrešna šifra. Pokušaj ponovo.');
      setPinValue('');
      pinInputRef.current?.focus();
    }
  }

  function handleLockNow() {
    stopPreview();
    setUnlocked(false);
    setPinValue('');
    setPinError(null);
  }

  function triggerJump(action: CreatorAction) {
    stopPreview();
    onCreatorAction(action);
    onClose();
  }

  function handleTogglePreview(slot: MusicSlotKey, track: MusicTrackMeta) {
    if (previewStage === slot) {
      stopPreview();
      return;
    }
    stopPreview();
    if (!previewAudioRef.current) {
      previewAudioRef.current = new Audio();
      previewAudioRef.current.onended = () => setPreviewStage(null);
    }
    const audio = previewAudioRef.current;
    audio.src = track.url;
    audio.volume = muted ? 0 : Math.max(0.1, volume);

    const applyAndPlay = () => {
      const maxSeek =
        Number.isFinite(audio.duration) && audio.duration > 1 ? audio.duration - 0.5 : Infinity;
      audio.currentTime = Math.min(track.startSeconds, maxSeek);
      audio.play().catch(() => {
        setPreviewStage(null);
      });
    };

    if (audio.readyState >= 1) {
      applyAndPlay();
    } else {
      audio.onloadedmetadata = () => {
        applyAndPlay();
      };
      audio.load();
    }
    setPreviewStage(slot);
  }

  async function handleFileChange(slot: MusicSlotKey, file: File | undefined) {
    if (!file) return;
    setErrorText(null);
    if (!file.type.startsWith('audio/') && !/\.(mp3|wav|ogg|m4a|flac|aac)$/i.test(file.name)) {
      setErrorText('Izaberi audio fajl (MP3, WAV, OGG, M4A).');
      return;
    }
    if (previewStage === slot) {
      stopPreview();
    }
    setUploadingStage(slot);
    try {
      await onUpload(slot, file);
    } catch {
      setErrorText('Nije moguće sačuvati audio fajl u pregledaču.');
    } finally {
      setUploadingStage(null);
      const el = inputRefs.current[slot];
      if (el) el.value = '';
    }
  }

  return (
    <div
      className="fixed inset-0 z-[70] bg-[#0B0D12]/85 backdrop-blur-sm flex items-center justify-center p-4 sm:p-6"
      role="dialog"
      aria-modal="true"
      aria-label="Kreatorski meni"
      onClick={onClose}
    >
      <div
        className="w-full max-w-2xl rounded-xl bg-[#161920] border border-[#272C38] shadow-[0_24px_64px_-12px_rgba(0,0,0,0.9)] overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="px-6 py-5 border-b border-[#232834] flex items-start justify-between gap-4">
          <div>
            <div className="flex items-center gap-2">
              <KeyRound className="w-5 h-5 text-[#F5B400]" />
              <h2 className="font-display text-3xl font-bold text-[#F4F5F7] leading-none">
                Kreatorski meni
              </h2>
              {unlocked ? (
                <LockOpen className="w-4 h-4 text-[#33D9CB]" aria-label="Otključano" />
              ) : (
                <Lock className="w-4 h-4 text-[#F5B400]" aria-label="Zaključano" />
              )}
            </div>
            <p className="text-xs sm:text-sm text-[#A3AAB7] mt-1.5">
              {unlocked
                ? 'Brzi pregled svih nivoa, ekrana i upravljanje muzikom.'
                : 'Pristup samo za kreatora. Unesi šifru da otključaš meni i muziku.'}
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Zatvori"
            className="p-2 rounded-md text-[#9BA3B0] hover:text-[#F4F5F7] hover:bg-[#1D212B] cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Locked PIN Screen */}
        {!unlocked ? (
          <form onSubmit={handleUnlockSubmit} className="p-6 sm:p-8 space-y-5">
            <div className="flex flex-col items-center text-center gap-3">
              <div className="w-12 h-12 rounded-full bg-[#1D212B] border border-[#2C3342] flex items-center justify-center">
                <KeyRound className="w-5 h-5 text-[#F5B400]" />
              </div>
              <div>
                <label
                  htmlFor="creator-pin-input"
                  className="block text-sm font-semibold text-[#F4F5F7]"
                >
                  Unesi šifru ključića
                </label>
                <p className="text-xs text-[#9BA3B0] mt-1">
                  Četvorocifreni kod otvara pregled svih ekrana i podešavanja muzike.
                </p>
              </div>
            </div>

            <div className="max-w-[220px] mx-auto">
              <input
                ref={pinInputRef}
                id="creator-pin-input"
                type="password"
                inputMode="numeric"
                maxLength={4}
                autoComplete="off"
                value={pinValue}
                onChange={(e) => {
                  const digits = e.target.value.replace(/\D/g, '').slice(0, 4);
                  setPinValue(digits);
                  if (pinError) setPinError(null);
                }}
                placeholder="••••"
                className="w-full py-3 px-4 text-center font-mono text-2xl tracking-[0.4em] bg-[#101319] border border-[#2E3545] focus:border-[#F5B400] rounded-lg text-[#F4F5F7] placeholder:text-[#555E70] focus:outline-none"
              />
              {pinError && (
                <p className="text-xs font-medium text-[#FF5A60] text-center mt-2.5">
                  {pinError}
                </p>
              )}
            </div>

            <div className="flex items-center justify-center gap-2.5 pt-2">
              <button
                type="button"
                onClick={onClose}
                className="px-4 py-2.5 text-sm font-medium text-[#C3C9D4] bg-[#1D212B] hover:bg-[#252B38] border border-[#2C3342] rounded-md cursor-pointer"
              >
                Otkaži
              </button>
              <button
                type="submit"
                disabled={pinValue.length !== 4}
                className="px-6 py-2.5 text-sm font-semibold text-[#0E1014] bg-[#F5B400] hover:bg-[#FACC15] rounded-md cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed"
              >
                Otključaj
              </button>
            </div>
          </form>
        ) : (
          <>
            {/* Tabs: Pregled (Kreator) & Muzika */}
            <div className="px-6 border-b border-[#232834] flex items-center gap-6 bg-[#12151C]">
              <button
                type="button"
                onClick={() => {
                  stopPreview();
                  setActiveTab('PREVIEW');
                }}
                className={`relative py-3 text-xs sm:text-sm font-semibold inline-flex items-center gap-2 cursor-pointer transition-colors ${
                  activeTab === 'PREVIEW'
                    ? 'text-[#F4F5F7]'
                    : 'text-[#8D96A6] hover:text-[#D5DAE2]'
                }`}
              >
                <Eye className="w-4 h-4 text-[#F5B400]" />
                Pregled svih ekrana
                {activeTab === 'PREVIEW' && (
                  <span className="absolute left-0 right-0 bottom-0 h-[2px] bg-[#F5B400]" />
                )}
              </button>

              <button
                type="button"
                onClick={() => setActiveTab('MUSIC')}
                className={`relative py-3 text-xs sm:text-sm font-semibold inline-flex items-center gap-2 cursor-pointer transition-colors ${
                  activeTab === 'MUSIC'
                    ? 'text-[#F4F5F7]'
                    : 'text-[#8D96A6] hover:text-[#D5DAE2]'
                }`}
              >
                <Music className="w-4 h-4 text-[#33D9CB]" />
                Muzika po stranicama
                {uploadedCount > 0 && (
                  <span className="font-mono tabular-nums text-[11px] text-[#9BA3B0]">
                    ({uploadedCount})
                  </span>
                )}
                {activeTab === 'MUSIC' && (
                  <span className="absolute left-0 right-0 bottom-0 h-[2px] bg-[#33D9CB]" />
                )}
              </button>
            </div>

            {activeTab === 'PREVIEW' ? (
              <div className="p-6 space-y-6 max-h-[62vh] overflow-y-auto">
                {/* Intro / Entry Screen */}
                <div className="space-y-2.5">
                  <h3 className="text-xs font-semibold uppercase tracking-[0.14em] text-[#9BA3B0]">
                    Početak i karakter
                  </h3>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                    <button
                      type="button"
                      onClick={() => triggerJump({ kind: 'INTRO' })}
                      className="w-full py-2.5 px-3 rounded-lg bg-[#12151C] hover:bg-[#1D222E] border border-[#272D3B] text-xs font-medium text-[#E6E9EF] cursor-pointer text-left"
                    >
                      Prijava igrača (Nova godina)
                    </button>
                    <button
                      type="button"
                      onClick={() => triggerJump({ kind: 'CHARACTER_CREATE' })}
                      className="w-full py-2.5 px-3 rounded-lg bg-[#12151C] hover:bg-[#1D222E] border border-[#F5B400]/40 text-xs font-semibold text-[#FACC15] cursor-pointer text-left"
                    >
                      Kreator karaktera (soba i mačka)
                    </button>
                  </div>
                </div>

                {/* F1 Section */}
                <div className="space-y-2.5">
                  <h3 className="text-xs font-semibold uppercase tracking-[0.14em] text-[#9BA3B0]">
                    Prva igra · Formula 1
                  </h3>
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                    <button
                      type="button"
                      onClick={() => triggerJump({ kind: 'F1_DRIVERS' })}
                      className="py-2.5 px-3 rounded-lg bg-[#12151C] hover:bg-[#1D222E] border border-[#272D3B] text-xs font-medium text-[#E6E9EF] cursor-pointer"
                    >
                      Vozači
                    </button>
                    <button
                      type="button"
                      onClick={() => triggerJump({ kind: 'F1_TRACKS' })}
                      className="py-2.5 px-3 rounded-lg bg-[#12151C] hover:bg-[#1D222E] border border-[#272D3B] text-xs font-medium text-[#E6E9EF] cursor-pointer"
                    >
                      Staze (24)
                    </button>
                    <button
                      type="button"
                      onClick={() => triggerJump({ kind: 'F1_READY' })}
                      className="py-2.5 px-3 rounded-lg bg-[#12151C] hover:bg-[#1D222E] border border-[#272D3B] text-xs font-medium text-[#E6E9EF] cursor-pointer"
                    >
                      Startna lista
                    </button>
                    <button
                      type="button"
                      onClick={() => triggerJump({ kind: 'F1_RACE' })}
                      className="py-2.5 px-3 rounded-lg bg-[#12151C] hover:bg-[#1D222E] border border-[#00C4B4]/40 text-xs font-semibold text-[#33D9CB] cursor-pointer"
                    >
                      Pokreni F1 trku
                    </button>
                  </div>
                  <button
                    type="button"
                    onClick={() => triggerJump({ kind: 'F1_PODIUM_PREVIEW' })}
                    className="w-full py-2.5 px-3 rounded-lg bg-[#271F0E] hover:bg-[#3A2E14] border border-[#FACC15]/50 text-xs font-bold text-[#FDE047] cursor-pointer"
                  >
                    Slikanje sa pobednikom (Postolje i blicevi)
                  </button>
                </div>

                {/* Ragebait Levels 1..10 */}
                <div className="space-y-2.5">
                  <div className="flex items-center justify-between gap-2">
                    <h3 className="text-xs font-semibold uppercase tracking-[0.14em] text-[#9BA3B0]">
                      Druga igra · Skok na bilo koji nivo (1–10)
                    </h3>
                    <button
                      type="button"
                      onClick={() => triggerJump({ kind: 'RAGE_CHAR_SELECT' })}
                      className="text-xs font-medium text-[#33D9CB] hover:text-[#66F0E4] cursor-pointer"
                    >
                      Izbor čovečuljka
                    </button>
                  </div>
                  <div className="grid grid-cols-5 gap-2">
                    {RAGE_LEVELS.map((lvl, idx) => (
                      <button
                        key={lvl.id}
                        type="button"
                        onClick={() => triggerJump({ kind: 'RAGE_LEVEL', levelIdx: idx })}
                        className="py-2.5 px-2 rounded-lg bg-[#12151C] hover:bg-[#1E2432] border border-[#272D3B] text-center cursor-pointer transition-colors"
                      >
                        <div className="font-mono text-sm font-bold text-[#F4F5F7]">
                          {lvl.id}
                        </div>
                        <div className="text-[10px] text-[#8D96A6] truncate mt-0.5">
                          {lvl.title}
                        </div>
                      </button>
                    ))}
                  </div>
                </div>

                {/* Ragebait Special Screens & Endings */}
                <div className="space-y-2.5">
                  <h3 className="text-xs font-semibold uppercase tracking-[0.14em] text-[#9BA3B0]">
                    Druga igra · Posebni ekrani i završeci
                  </h3>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                    <button
                      type="button"
                      onClick={() => triggerJump({ kind: 'RAGE_DEATH' })}
                      className="p-3 rounded-lg bg-[#231518] hover:bg-[#311A1E] border border-[#4E232A] text-left cursor-pointer"
                    >
                      <div className="text-xs font-bold text-[#FF7B82]">
                        Ekran smrti
                      </div>
                      <div className="text-[11px] text-[#E8B8BC] mt-0.5">
                        „KAKO SI OCAJNAAAA”
                      </div>
                    </button>

                    <button
                      type="button"
                      onClick={() => triggerJump({ kind: 'RAGE_ULTIMATUM' })}
                      className="p-3 rounded-lg bg-[#211E14] hover:bg-[#2F2A19] border border-[#524620] text-left cursor-pointer"
                    >
                      <div className="text-xs font-bold text-[#FACC15]">
                        Ultimatum (Nivo 10 · 20 smrti)
                      </div>
                      <div className="text-[11px] text-[#E6D9A8] mt-0.5">
                        „PRIZNAJ DA JE SONE BOLJI ILI POČNI OPET”
                      </div>
                    </button>

                    <button
                      type="button"
                      onClick={() => triggerJump({ kind: 'RAGE_SONE_SLIDE' })}
                      className="p-3 rounded-lg bg-[#142024] hover:bg-[#1A2D33] border border-[#244650] text-left cursor-pointer"
                    >
                      <div className="text-xs font-bold text-[#33D9CB]">
                        Slajd: Priznanje za Soneta
                      </div>
                      <div className="text-[11px] text-[#B8D7DC] mt-0.5">
                        „To smo znali svi, ali ajde da te vidim u sledećoj igri”
                      </div>
                    </button>

                    <button
                      type="button"
                      onClick={() => triggerJump({ kind: 'RAGE_VICTORY_GRINDER' })}
                      className="p-3 rounded-lg bg-[#1D1826] hover:bg-[#292136] border border-[#423557] text-left cursor-pointer"
                    >
                      <div className="text-xs font-bold text-[#D8B4FE]">
                        Pobeda posle „Počni opet”
                      </div>
                      <div className="text-[11px] text-[#D8CEE8] mt-0.5">
                        „AHHH KOLIKO TI TREBALO MAJKO MOJAA...”
                      </div>
                    </button>

                    <button
                      type="button"
                      onClick={() => triggerJump({ kind: 'RAGE_VICTORY_CLEAN' })}
                      className="p-3 rounded-lg bg-[#12151C] hover:bg-[#1D222E] border border-[#2A303E] text-left cursor-pointer"
                    >
                      <div className="text-xs font-bold text-[#F4F5F7]">
                        Obična pobeda (10/10)
                      </div>
                      <div className="text-[11px] text-[#9BA3B0] mt-0.5">
                        Završni ekran bez 20 smrti
                      </div>
                    </button>

                    <button
                      type="button"
                      onClick={() => triggerJump({ kind: 'THIRD_GAME' })}
                      className="p-3 rounded-lg bg-[#12151C] hover:bg-[#1D222E] border border-[#2A303E] text-left cursor-pointer"
                    >
                      <div className="text-xs font-bold text-[#F4F5F7]">
                        Slagalica (3. igra)
                      </div>
                      <div className="text-[11px] text-[#9BA3B0] mt-0.5">
                        Otvori mobilnu Slagalicu
                      </div>
                    </button>

                    <button
                      type="button"
                      onClick={() => triggerJump({ kind: 'FOURTH_GAME' })}
                      className="p-3 rounded-lg bg-[#12151C] hover:bg-[#1D222E] border border-[#2A303E] text-left cursor-pointer"
                    >
                      <div className="text-xs font-bold text-[#FDE047]">
                        Hari Poter kviz (4. igra)
                      </div>
                      <div className="text-[11px] text-[#9BA3B0] mt-0.5">
                        10 pitanja kao u Milioneru
                      </div>
                    </button>

                    <button
                      type="button"
                      onClick={() => triggerJump({ kind: 'FOURTH_GAME_SHOP' })}
                      className="p-3 rounded-lg bg-[#12151C] hover:bg-[#1D222E] border border-[#2A303E] text-left cursor-pointer"
                    >
                      <div className="text-xs font-bold text-[#FDE047]">
                        Prodavnica (posle kviza)
                      </div>
                      <div className="text-[11px] text-[#9BA3B0] mt-0.5">
                        Pregled slajda Prodavnica
                      </div>
                    </button>

                    <button
                      type="button"
                      onClick={() => triggerJump({ kind: 'FOURTH_GAME_MOVIE' })}
                      className="p-3 rounded-lg bg-[#2A1024] hover:bg-[#3A1632] border border-[#F472B6]/60 text-left cursor-pointer"
                    >
                      <div className="text-xs font-bold text-[#FBCFE8]">
                        Film (Pogledaj me)
                      </div>
                      <div className="text-[11px] text-[#F9A8D4] mt-0.5">
                        Direktan pregled animiranog filma
                      </div>
                    </button>
                  </div>
                </div>
              </div>
            ) : (
              <div className="p-6 space-y-5 max-h-[62vh] overflow-y-auto">
                {/* Volume control */}
                <div className="flex items-center gap-3 pb-4 border-b border-[#232834]">
                  <Volume2 className="w-4 h-4 text-[#C7CDD8] shrink-0" />
                  <span className="text-xs font-medium text-[#C7CDD8] whitespace-nowrap">
                    Jačina muzike
                  </span>
                  <input
                    type="range"
                    min={0}
                    max={100}
                    value={Math.round(volume * 100)}
                    onChange={(e) => onChangeVolume(Number(e.target.value) / 100)}
                    className="flex-1 accent-[#00C4B4] cursor-pointer"
                  />
                  <span className="font-mono tabular-nums text-xs text-[#E6E9EF] w-9 text-right">
                    {muted ? '0%' : `${Math.round(volume * 100)}%`}
                  </span>
                </div>

                {errorText && (
                  <p className="text-xs font-medium text-[#FF5A60]">{errorText}</p>
                )}

                <div className="space-y-3">
                  {STAGE_SLOTS.map((slot) => {
                    const saved = tracks[slot.id];
                    const isCurrent = currentSlot === slot.id;
                    const isBusy = uploadingStage === slot.id;
                    const isPreviewing = previewStage === slot.id;
                    const maxSec = saved?.durationSeconds
                      ? Math.max(1, Math.floor(saved.durationSeconds - 1))
                      : 300;

                    return (
                      <div
                        key={slot.id}
                        className="p-4 rounded-lg bg-[#12151C] border border-[#252B37] space-y-3"
                      >
                        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                          <div className="min-w-0 flex-1">
                            <div className="flex items-center gap-2">
                              <span
                                className="text-sm font-semibold"
                                style={{ color: slot.accentHex ?? '#F4F5F7' }}
                              >
                                {slot.title}
                              </span>
                              {isCurrent && (
                                <span className="text-[11px] font-medium text-[#33D9CB]">
                                  · aktivno
                                </span>
                              )}
                            </div>
                            {saved ? (
                              <div className="flex items-center gap-1.5 text-xs text-[#C3C9D4] mt-1 min-w-0">
                                <Music className="w-3.5 h-3.5 text-[#00C4B4] shrink-0" />
                                <span className="truncate">{saved.fileName}</span>
                                <span className="text-[#778091] shrink-0 font-mono tabular-nums">
                                  · {formatBytes(saved.sizeBytes)}
                                </span>
                              </div>
                            ) : (
                              <p className="text-xs text-[#8D96A6] mt-1">{slot.subtitle}</p>
                            )}
                          </div>

                          <div className="flex items-center gap-2 shrink-0">
                            <input
                              ref={(el) => {
                                inputRefs.current[slot.id] = el;
                              }}
                              type="file"
                              accept="audio/*,.mp3,.wav,.ogg,.m4a,.aac,.flac"
                              className="hidden"
                              onChange={(e) => handleFileChange(slot.id, e.target.files?.[0])}
                            />
                            <button
                              type="button"
                              disabled={isBusy}
                              onClick={() => inputRefs.current[slot.id]?.click()}
                              className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-medium text-[#F4F5F7] bg-[#1D212B] hover:bg-[#272D3B] border border-[#2F3647] rounded-md transition-colors whitespace-nowrap cursor-pointer disabled:opacity-50"
                            >
                              <Upload className="w-3.5 h-3.5" />
                              {isBusy ? 'Čuvam...' : saved ? 'Zameni' : 'Ubaci pesmu'}
                            </button>

                            {saved && (
                              <button
                                type="button"
                                onClick={() => {
                                  if (previewStage === slot.id) stopPreview();
                                  onRemove(slot.id);
                                }}
                                aria-label={`Ukloni pesmu za ${slot.title}`}
                                className="p-2 text-[#9BA3B0] hover:text-[#FF5A60] hover:bg-[#241A1D] border border-transparent hover:border-[#49292E] rounded-md transition-colors cursor-pointer"
                              >
                                <Trash2 className="w-4 h-4" />
                              </button>
                            )}
                          </div>
                        </div>

                        {/* Start time selector for uploaded song */}
                        {saved && (
                          <div className="pt-3 border-t border-[#202530] flex flex-col gap-2">
                            <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                              <span className="text-[#A3AAB7]">
                                Početak pesme:{' '}
                                <span className="font-mono tabular-nums font-semibold text-[#F4F5F7]">
                                  {formatSeconds(saved.startSeconds)}
                                </span>
                                {saved.durationSeconds ? (
                                  <span className="font-mono tabular-nums text-[#778091]">
                                    {' '}
                                    / {formatSeconds(saved.durationSeconds)}
                                  </span>
                                ) : null}
                              </span>

                              <button
                                type="button"
                                onClick={() => handleTogglePreview(slot.id, saved)}
                                className="inline-flex items-center gap-1.5 text-xs font-medium text-[#33D9CB] hover:text-[#5EF2E5] cursor-pointer"
                              >
                                {isPreviewing ? (
                                  <>
                                    <Square className="w-3 h-3 fill-current" />
                                    Zaustavi probu
                                  </>
                                ) : (
                                  <>
                                    <Play className="w-3 h-3 fill-current" />
                                    Preslušaj odavde
                                  </>
                                )}
                              </button>
                            </div>

                            <div className="flex items-center gap-3">
                              <input
                                type="range"
                                min={0}
                                max={maxSec}
                                step={1}
                                value={Math.min(saved.startSeconds, maxSec)}
                                onChange={(e) => {
                                  const sec = Number(e.target.value);
                                  onChangeStart(slot.id, sec);
                                  if (previewStage === slot.id && previewAudioRef.current) {
                                    previewAudioRef.current.currentTime = sec;
                                  }
                                }}
                                aria-label={`Početak pesme u sekundama za ${slot.title}`}
                                className="flex-1 accent-[#00C4B4] cursor-pointer"
                              />
                              <div className="flex items-center gap-1 shrink-0">
                                <input
                                  type="number"
                                  min={0}
                                  max={maxSec}
                                  step={1}
                                  value={saved.startSeconds}
                                  onChange={(e) => {
                                    const raw = Number(e.target.value);
                                    const clamped = Number.isFinite(raw)
                                      ? Math.max(0, Math.min(maxSec, Math.floor(raw)))
                                      : 0;
                                    onChangeStart(slot.id, clamped);
                                    if (previewStage === slot.id && previewAudioRef.current) {
                                      previewAudioRef.current.currentTime = clamped;
                                    }
                                  }}
                                  className="w-16 px-2 py-1 text-right font-mono tabular-nums text-xs bg-[#0E1117] border border-[#2C3342] focus:border-[#00C4B4] rounded text-[#F4F5F7] focus:outline-none"
                                />
                                <span className="text-[11px] text-[#778091]">sek</span>
                              </div>
                            </div>
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>

                {muted && (
                  <p className="text-xs text-[#F5B400]">
                    Zvuk je trenutno isključen u gornjem meniju — uključi ga da čuješ svoju muziku.
                  </p>
                )}
              </div>
            )}

            <div className="px-6 py-4 border-t border-[#232834] flex items-center justify-between gap-3">
              <button
                type="button"
                onClick={handleLockNow}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-medium text-[#F5B400] hover:text-[#FCD34D] cursor-pointer"
              >
                <Lock className="w-3.5 h-3.5" />
                Zaključaj
              </button>
              <button
                type="button"
                onClick={onClose}
                className="px-5 py-2 text-sm font-semibold text-[#0E1014] bg-[#F4F5F7] hover:bg-white rounded-md cursor-pointer"
              >
                Gotovo i zaključaj
              </button>
            </div>
          </>
        )}
      </div>
    </div>
  );
}
