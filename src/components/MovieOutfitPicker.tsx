import { useEffect, useRef, useState } from 'react';
import { Check, Sparkles } from 'lucide-react';
import { getEffectiveMusicVolume, subscribeGlobalMusicVolume } from '../utils/volumeBus';
import { popAmbientPause, pushAmbientPause } from '../utils/movieAmbientMusic';
import {
  BAG_COLORS,
  BAG_STYLES,
  BOTTOM_COLORS,
  BOTTOM_STYLES,
  CharacterConfig,
  DRESS_STYLES,
  READY_LOOK_PRESETS,
  SHOE_COLORS,
  SHOE_STYLES,
  TIGHTS_STYLES,
  TOP_COLORS,
  TOP_STYLES,
  isDressTop,
} from '../data/characterData';
import { SimsAvatarSvg } from './SimsAvatarSvg';

const SKANDAL_AUDIO_URL =
  '/assets/aistudio/MIA_BORISAVLJEVIC_-_SKANDAL__OFFICIAL_VIDEO___3y9O6ge1gR0__5f16c2e7.mp3';
const SKANDAL_START_SEC = 30;
const SKANDAL_FADE_IN_SEC = 3.5;
const SKANDAL_FADE_OUT_SEC = 3.5;

interface MovieOutfitPickerProps {
  baseCharacter: CharacterConfig;
  playerName?: string;
  onConfirm: (chosen: CharacterConfig) => void;
  audioDisabled?: boolean;
}

type OutfitTab = 'presets' | 'top' | 'bottom' | 'shoes' | 'bag';

export function MovieOutfitPicker({
  baseCharacter,
  playerName,
  onConfirm,
  audioDisabled = false,
}: MovieOutfitPickerProps) {
  const [draft, setDraft] = useState<CharacterConfig>(baseCharacter);
  const [tab, setTab] = useState<OutfitTab>('presets');
  const [activePresetId, setActivePresetId] = useState<string | null>(null);
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const effVolRef = useRef<number>(getEffectiveMusicVolume());

  useEffect(() => {
    const unsub = subscribeGlobalMusicVolume((eff) => {
      effVolRef.current = eff;
    });
    return unsub;
  }, []);

  useEffect(() => {
    if (audioDisabled) return;
    pushAmbientPause('skandal_picker');
    const audio = new Audio(SKANDAL_AUDIO_URL);
    audio.loop = false;
    audio.preload = 'auto';
    audio.volume = 0;
    audioRef.current = audio;

    const applyEnv = () => {
      const base = effVolRef.current;
      const t = audio.currentTime;
      const dur = audio.duration;
      if (base <= 0 || t < SKANDAL_START_SEC - 0.35) {
        audio.volume = 0;
        return;
      }
      let env = 1;
      const since = Math.max(0, t - SKANDAL_START_SEC);
      if (since < SKANDAL_FADE_IN_SEC) {
        const x = since / SKANDAL_FADE_IN_SEC;
        env = x * x * (3 - 2 * x);
      }
      if (Number.isFinite(dur) && dur > SKANDAL_START_SEC + 1) {
        const rem = Math.max(0, dur - t);
        if (rem < SKANDAL_FADE_OUT_SEC) {
          const x = rem / SKANDAL_FADE_OUT_SEC;
          env = Math.min(env, x * x * (3 - 2 * x));
        }
      }
      audio.volume = Math.max(0, Math.min(1, base * env));
    };

    const seekStart = () => {
      try {
        if (audio.currentTime < SKANDAL_START_SEC - 0.25) {
          audio.currentTime = SKANDAL_START_SEC;
        }
      } catch {
        // Ignore until metadata loads
      }
      applyEnv();
    };

    const onEnded = () => {
      try {
        audio.currentTime = SKANDAL_START_SEC;
      } catch {
        // Ignore
      }
      audio.play().catch(() => {});
    };

    audio.addEventListener('loadedmetadata', seekStart);
    audio.addEventListener('ended', onEnded);
    seekStart();
    audio.play().catch(() => {});

    const id = window.setInterval(() => {
      if (audio.readyState >= 1 && audio.currentTime < SKANDAL_START_SEC - 0.35) {
        try {
          audio.currentTime = SKANDAL_START_SEC;
        } catch {
          // Ignore
        }
      }
      applyEnv();
    }, 80);

    const onGesture = () => {
      if (audio.paused) {
        seekStart();
        audio.play().catch(() => {});
      }
    };
    window.addEventListener('pointerdown', onGesture, { once: true });
    window.addEventListener('keydown', onGesture, { once: true });

    return () => {
      window.clearInterval(id);
      window.removeEventListener('pointerdown', onGesture);
      window.removeEventListener('keydown', onGesture);
      audio.removeEventListener('loadedmetadata', seekStart);
      audio.removeEventListener('ended', onEnded);
      audio.pause();
      audio.src = '';
      audioRef.current = null;
      popAmbientPause('skandal_picker');
    };
  }, [audioDisabled]);

  const isDress = isDressTop(draft.topStyle);
  const allTops = [...TOP_STYLES, ...DRESS_STYLES];

  return (
    <div className="fixed inset-0 z-50 bg-gradient-to-br from-[#0B091D] via-[#1C1034] to-[#2B0C29] text-white overflow-y-auto flex items-center justify-center p-4 sm:p-6">
      <div className="w-full max-w-5xl rounded-3xl border border-[#F472B6]/45 bg-[#0F1126]/88 backdrop-blur-xl shadow-[0_28px_80px_rgba(0,0,0,0.75)] overflow-hidden grid grid-cols-1 lg:grid-cols-[340px_1fr]">
        {/* Left live avatar preview */}
        <div className="relative bg-gradient-to-b from-[#1E143B] via-[#18122E] to-[#0B0D1D] p-5 sm:p-6 flex flex-col items-center justify-between border-b lg:border-b-0 lg:border-r border-white/10">
          <div className="text-center space-y-1">
            <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#831843]/70 border border-[#F472B6]/50 text-[10px] font-black uppercase tracking-[0.18em] text-[#FBCFE8]">
              <Sparkles className="w-3 h-3" />
              Petak uveče · Trezor
            </div>
            <h2 className="font-display text-3xl sm:text-4xl font-black text-[#FDE047] leading-none pt-1">
              Izaberi autfit
            </h2>
            {playerName?.trim() && (
              <p className="text-xs text-[#CBD5E1] font-semibold">za {playerName.trim()}</p>
            )}
          </div>

          <div className="my-2 flex items-center justify-center">
            <SimsAvatarSvg
              config={draft}
              mood="happy"
              hidePlumbob
              className="h-[310px] sm:h-[360px] w-auto drop-shadow-[0_14px_30px_rgba(244,114,182,0.35)]"
            />
          </div>

          <button
            type="button"
            onClick={() => onConfirm(draft)}
            className="w-full inline-flex items-center justify-center gap-2 py-3.5 px-6 rounded-2xl bg-gradient-to-r from-[#EC4899] via-[#F43F5E] to-[#F59E0B] text-white font-display text-2xl font-black tracking-wide shadow-[0_10px_28px_rgba(244,63,94,0.45)] hover:brightness-110 transition-all cursor-pointer"
          >
            <Check className="w-5 h-5 stroke-[3]" />
            Spremna za grad!
          </button>
        </div>

        {/* Right outfit selector (exact options from character creator!) */}
        <div className="p-5 sm:p-6 flex flex-col gap-4 max-h-[82vh] lg:max-h-[640px]">
          <div className="flex flex-wrap gap-2 pb-2 border-b border-white/10">
            {(
              [
                { id: 'presets', label: 'Gotovi autfiti' },
                { id: 'top', label: 'Gornji / Haljine' },
                { id: 'bottom', label: 'Donji deo' },
                { id: 'shoes', label: 'Obuća' },
                { id: 'bag', label: 'Torbica' },
              ] as const
            ).map((t) => (
              <button
                key={t.id}
                type="button"
                onClick={() => setTab(t.id)}
                className={`px-3.5 py-2 rounded-xl text-xs font-extrabold transition-colors cursor-pointer ${
                  tab === t.id
                    ? 'bg-[#F472B6] text-[#111827] shadow-md'
                    : 'bg-white/8 text-[#E2E8F0] hover:bg-white/15'
                }`}
              >
                {t.label}
              </button>
            ))}
          </div>

          <div className="flex-1 overflow-y-auto pr-1 space-y-4">
            {tab === 'presets' && (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                {READY_LOOK_PRESETS.map((preset) => {
                  const active = activePresetId === preset.id;
                  return (
                    <button
                      key={preset.id}
                      type="button"
                      onClick={() => {
                        setActivePresetId(preset.id);
                        setDraft((prev) => ({
                          ...prev,
                          ...preset.outfit,
                        }));
                      }}
                      className={`text-left rounded-2xl border p-3.5 transition-all cursor-pointer ${
                        active
                          ? 'bg-[#831843]/55 border-[#FDE047] shadow-[0_0_20px_rgba(253,224,71,0.22)]'
                          : 'bg-white/5 border-white/12 hover:border-[#F472B6]/60'
                      }`}
                    >
                      <div className="flex items-center gap-1.5 mb-2">
                        {preset.swatches.map((hex, i) => (
                          <span
                            key={i}
                            className="w-4 h-4 rounded-full border border-white/40"
                            style={{ backgroundColor: hex }}
                          />
                        ))}
                      </div>
                      <div className="text-sm font-bold text-white leading-snug">
                        {preset.label}
                      </div>
                      <div className="text-[11px] text-[#CBD5E1] mt-0.5 leading-snug">
                        {preset.description}
                      </div>
                    </button>
                  );
                })}
              </div>
            )}

            {tab === 'top' && (
              <div className="space-y-4">
                <div>
                  <div className="text-xs font-bold uppercase tracking-wider text-[#FDE68A] mb-2">
                    Model
                  </div>
                  <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                    {allTops.map((item) => (
                      <button
                        key={item.id}
                        type="button"
                        onClick={() => {
                          setActivePresetId(null);
                          setDraft((p) => ({ ...p, topStyle: item.id }));
                        }}
                        className={`px-3 py-2 rounded-xl border text-xs font-bold text-left cursor-pointer ${
                          draft.topStyle === item.id
                            ? 'bg-[#F472B6] border-[#FBCFE8] text-[#111827]'
                            : 'bg-white/6 border-white/12 text-[#E2E8F0] hover:border-white/35'
                        }`}
                      >
                        {item.label}
                      </button>
                    ))}
                  </div>
                </div>

                <div>
                  <div className="text-xs font-bold uppercase tracking-wider text-[#FDE68A] mb-2">
                    Boja
                  </div>
                  <div className="flex flex-wrap gap-2">
                    {TOP_COLORS.map((c) => (
                      <button
                        key={c.id}
                        type="button"
                        aria-label={c.label}
                        onClick={() => setDraft((p) => ({ ...p, topColor: c.hex }))}
                        className={`w-8 h-8 rounded-full border-2 cursor-pointer transition-transform ${
                          draft.topColor.toLowerCase() === c.hex.toLowerCase()
                            ? 'border-[#FDE047] scale-115 shadow-lg'
                            : 'border-white/30'
                        }`}
                        style={{ backgroundColor: c.hex }}
                      />
                    ))}
                  </div>
                </div>
              </div>
            )}

            {tab === 'bottom' && (
              <div className="space-y-4">
                {isDress && (
                  <p className="text-xs text-[#FDE68A] bg-[#451A03]/60 border border-[#FACC15]/30 rounded-xl px-3 py-2">
                    Trenutno je izabrana haljina — donji deo se vidi kada izabereš top umesto haljine.
                  </p>
                )}
                <div>
                  <div className="text-xs font-bold uppercase tracking-wider text-[#FDE68A] mb-2">
                    Model
                  </div>
                  <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                    {BOTTOM_STYLES.map((item) => (
                      <button
                        key={item.id}
                        type="button"
                        onClick={() => {
                          setActivePresetId(null);
                          setDraft((p) => ({ ...p, bottomStyle: item.id }));
                        }}
                        className={`px-3 py-2 rounded-xl border text-xs font-bold text-left cursor-pointer ${
                          draft.bottomStyle === item.id
                            ? 'bg-[#F472B6] border-[#FBCFE8] text-[#111827]'
                            : 'bg-white/6 border-white/12 text-[#E2E8F0] hover:border-white/35'
                        }`}
                      >
                        {item.label}
                      </button>
                    ))}
                  </div>
                </div>

                <div>
                  <div className="text-xs font-bold uppercase tracking-wider text-[#FDE68A] mb-2">
                    Hulahopke
                  </div>
                  <div className="grid grid-cols-2 gap-2">
                    {TIGHTS_STYLES.map((item) => (
                      <button
                        key={item.id}
                        type="button"
                        onClick={() => setDraft((p) => ({ ...p, tightsStyle: item.id }))}
                        className={`px-3 py-2 rounded-xl border text-xs font-bold text-left cursor-pointer ${
                          draft.tightsStyle === item.id
                            ? 'bg-[#F472B6] border-[#FBCFE8] text-[#111827]'
                            : 'bg-white/6 border-white/12 text-[#E2E8F0] hover:border-white/35'
                        }`}
                      >
                        {item.label}
                      </button>
                    ))}
                  </div>
                </div>

                <div>
                  <div className="text-xs font-bold uppercase tracking-wider text-[#FDE68A] mb-2">
                    Boja
                  </div>
                  <div className="flex flex-wrap gap-2">
                    {BOTTOM_COLORS.map((c) => (
                      <button
                        key={c.id}
                        type="button"
                        aria-label={c.label}
                        onClick={() => setDraft((p) => ({ ...p, bottomColor: c.hex }))}
                        className={`w-8 h-8 rounded-full border-2 cursor-pointer transition-transform ${
                          draft.bottomColor.toLowerCase() === c.hex.toLowerCase()
                            ? 'border-[#FDE047] scale-115 shadow-lg'
                            : 'border-white/30'
                        }`}
                        style={{ backgroundColor: c.hex }}
                      />
                    ))}
                  </div>
                </div>
              </div>
            )}

            {tab === 'shoes' && (
              <div className="space-y-4">
                <div>
                  <div className="text-xs font-bold uppercase tracking-wider text-[#FDE68A] mb-2">
                    Obuća
                  </div>
                  <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                    {SHOE_STYLES.map((item) => (
                      <button
                        key={item.id}
                        type="button"
                        onClick={() => {
                          setActivePresetId(null);
                          setDraft((p) => ({ ...p, shoeStyle: item.id }));
                        }}
                        className={`px-3 py-2 rounded-xl border text-xs font-bold text-left cursor-pointer ${
                          draft.shoeStyle === item.id
                            ? 'bg-[#F472B6] border-[#FBCFE8] text-[#111827]'
                            : 'bg-white/6 border-white/12 text-[#E2E8F0] hover:border-white/35'
                        }`}
                      >
                        {item.label}
                      </button>
                    ))}
                  </div>
                </div>
                <div>
                  <div className="text-xs font-bold uppercase tracking-wider text-[#FDE68A] mb-2">
                    Boja
                  </div>
                  <div className="flex flex-wrap gap-2">
                    {SHOE_COLORS.map((c) => (
                      <button
                        key={c.id}
                        type="button"
                        aria-label={c.label}
                        onClick={() => setDraft((p) => ({ ...p, shoeColor: c.hex }))}
                        className={`w-8 h-8 rounded-full border-2 cursor-pointer transition-transform ${
                          draft.shoeColor.toLowerCase() === c.hex.toLowerCase()
                            ? 'border-[#FDE047] scale-115 shadow-lg'
                            : 'border-white/30'
                        }`}
                        style={{ backgroundColor: c.hex }}
                      />
                    ))}
                  </div>
                </div>
              </div>
            )}

            {tab === 'bag' && (
              <div className="space-y-4">
                <div>
                  <div className="text-xs font-bold uppercase tracking-wider text-[#FDE68A] mb-2">
                    Torbica
                  </div>
                  <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                    {BAG_STYLES.map((item) => (
                      <button
                        key={item.id}
                        type="button"
                        onClick={() => {
                          setActivePresetId(null);
                          setDraft((p) => ({ ...p, bagStyle: item.id }));
                        }}
                        className={`px-3 py-2 rounded-xl border text-xs font-bold text-left cursor-pointer ${
                          draft.bagStyle === item.id
                            ? 'bg-[#F472B6] border-[#FBCFE8] text-[#111827]'
                            : 'bg-white/6 border-white/12 text-[#E2E8F0] hover:border-white/35'
                        }`}
                      >
                        {item.label}
                      </button>
                    ))}
                  </div>
                </div>
                <div>
                  <div className="text-xs font-bold uppercase tracking-wider text-[#FDE68A] mb-2">
                    Boja
                  </div>
                  <div className="flex flex-wrap gap-2">
                    {BAG_COLORS.map((c) => (
                      <button
                        key={c.id}
                        type="button"
                        aria-label={c.label}
                        onClick={() => setDraft((p) => ({ ...p, bagColor: c.hex }))}
                        className={`w-8 h-8 rounded-full border-2 cursor-pointer transition-transform ${
                          draft.bagColor.toLowerCase() === c.hex.toLowerCase()
                            ? 'border-[#FDE047] scale-115 shadow-lg'
                            : 'border-white/30'
                        }`}
                        style={{ backgroundColor: c.hex }}
                      />
                    ))}
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
