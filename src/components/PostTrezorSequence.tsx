import { useEffect, useRef, useState } from 'react';
import { Sparkles } from 'lucide-react';
import { CharacterConfig } from '../data/characterData';
import { SimsAvatarSvg } from './SimsAvatarSvg';
import { MovieOutfitPicker } from './MovieOutfitPicker';
import { NightPoloPickupScene } from './NightPoloPickupScene';
import { getEffectiveMusicVolume, subscribeGlobalMusicVolume } from '../utils/volumeBus';
import { popAmbientPause, pushAmbientPause } from '../utils/movieAmbientMusic';

const IDEMO_AUDIO_URL = '/assets/aistudio/Idemo_Do_Nje__mea6nNauLnE__d25e8759.mp3';
const IDEMO_START_SEC = 62; // 1:02
const IDEMO_FADE_IN_SEC = 2.0;
const IDEMO_FADE_OUT_SEC = 2.5;

type SequenceStage =
  | 'slide1'
  | 'slide2'
  | 'outfit_question'
  | 'outfit_picker'
  | 'impact_reveal'
  | 'polo_pickup';

interface PostTrezorSequenceProps {
  characterConfig: CharacterConfig;
  playerName?: string;
}

export function PostTrezorSequence({ characterConfig, playerName }: PostTrezorSequenceProps) {
  const heroName = playerName?.trim() || 'Tvoj lik';
  const [stage, setStage] = useState<SequenceStage>('slide1');
  const [visibleLines, setVisibleLines] = useState(1);
  const [dateOutfit, setDateOutfit] = useState<CharacterConfig>({
    ...characterConfig,
    catEnabled: false,
  });
  const idemoAudioRef = useRef<HTMLAudioElement | null>(null);
  const effVolRef = useRef<number>(getEffectiveMusicVolume());
  const dateAudioActive = stage === 'outfit_question' || stage === 'outfit_picker';

  useEffect(() => {
    const unsub = subscribeGlobalMusicVolume((eff) => {
      effVolRef.current = eff;
    });
    return unsub;
  }, []);

  // Play "Idemo do nje" from 1:02 to end in a loop throughout outfit_question & outfit_picker
  useEffect(() => {
    if (!dateAudioActive) {
      popAmbientPause('post_trezor_idemo');
      if (idemoAudioRef.current) {
        idemoAudioRef.current.pause();
        idemoAudioRef.current.src = '';
        idemoAudioRef.current = null;
      }
      return;
    }

    pushAmbientPause('post_trezor_idemo');
    const audio = new Audio(IDEMO_AUDIO_URL);
    audio.loop = false;
    audio.preload = 'auto';
    audio.volume = 0;
    idemoAudioRef.current = audio;

    const applyEnv = () => {
      const base = effVolRef.current;
      const t = audio.currentTime;
      const dur = audio.duration;
      if (base <= 0 || t < IDEMO_START_SEC - 0.35) {
        audio.volume = 0;
        return;
      }
      let env = 1;
      const since = Math.max(0, t - IDEMO_START_SEC);
      if (since < IDEMO_FADE_IN_SEC) {
        const x = since / IDEMO_FADE_IN_SEC;
        env = x * x * (3 - 2 * x);
      }
      if (Number.isFinite(dur) && dur > IDEMO_START_SEC + 1) {
        const rem = Math.max(0, dur - t);
        if (rem < IDEMO_FADE_OUT_SEC) {
          const x = rem / IDEMO_FADE_OUT_SEC;
          env = Math.min(env, x * x * (3 - 2 * x));
        }
      }
      audio.volume = Math.max(0, Math.min(1, base * env));
    };

    const seekStart = () => {
      try {
        if (audio.currentTime < IDEMO_START_SEC - 0.25) {
          audio.currentTime = IDEMO_START_SEC;
        }
      } catch {
        // Ignore before metadata
      }
      applyEnv();
    };

    const onEnded = () => {
      try {
        audio.currentTime = IDEMO_START_SEC;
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
      if (audio.readyState >= 1 && audio.currentTime < IDEMO_START_SEC - 0.35) {
        try {
          audio.currentTime = IDEMO_START_SEC;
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
      idemoAudioRef.current = null;
      popAmbientPause('post_trezor_idemo');
    };
  }, [dateAudioActive]);

  const slide1Lines = [
    `Tako je ${heroName} stajala iza kida njenog...`,
    'a on se pravio da ne zna ni kako se zove.',
    'Ah da, Andjelaaa...',
  ];

  const slide2Lines = [
    'Prošlo je dva-tri izlaska u gradu',
    'i oni su izašli...',
    'a ako se ne sećaš kako je to bilo, hmmm...',
  ];

  const activeLines = stage === 'slide1' ? slide1Lines : stage === 'slide2' ? slide2Lines : [];

  // Reveal dramatic sentences one by one
  useEffect(() => {
    if (stage !== 'slide1' && stage !== 'slide2') return;
    if (visibleLines >= activeLines.length) return;
    const t = window.setTimeout(() => {
      setVisibleLines((n) => n + 1);
    }, 3100);
    return () => window.clearTimeout(t);
  }, [stage, visibleLines, activeLines.length]);

  // Auto-advance dramatic full-screen "PA TO JE IZGLEDALO OVAKO" slide into Polo pickup
  useEffect(() => {
    if (stage !== 'impact_reveal') return;
    const t = window.setTimeout(() => {
      setStage('polo_pickup');
    }, 2700);
    return () => window.clearTimeout(t);
  }, [stage]);

  function handleSlideClick() {
    if (stage === 'slide1') {
      if (visibleLines < slide1Lines.length) {
        setVisibleLines((n) => n + 1);
      } else {
        setVisibleLines(1);
        setStage('slide2');
      }
      return;
    }
    if (stage === 'slide2') {
      if (visibleLines < slide2Lines.length) {
        setVisibleLines((n) => n + 1);
      } else {
        setStage('outfit_question');
      }
      return;
    }
    if (stage === 'impact_reveal') {
      setStage('polo_pickup');
    }
  }

  if (stage === 'outfit_picker') {
    return (
      <MovieOutfitPicker
        baseCharacter={dateOutfit}
        playerName={playerName}
        audioDisabled
        onConfirm={(next) => {
          setDateOutfit({ ...next, catEnabled: false });
          setStage('impact_reveal');
        }}
      />
    );
  }

  if (stage === 'polo_pickup') {
    return <NightPoloPickupScene characterConfig={dateOutfit} playerName={playerName} />;
  }

  if (stage === 'impact_reveal') {
    return (
      <div
        onClick={handleSlideClick}
        className="fixed inset-0 z-50 bg-gradient-to-br from-[#07020F] via-[#2A0826] to-[#04091A] text-white flex flex-col items-center justify-center p-6 text-center select-none cursor-pointer overflow-hidden"
      >
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_50%_50%,rgba(250,204,21,0.22)_0%,rgba(244,114,182,0.16)_36%,transparent_72%)]"
        />
        <h1 className="relative font-display text-5xl sm:text-7xl md:text-8xl lg:text-9xl font-black uppercase tracking-tight leading-[0.95] text-[#FDE047] drop-shadow-[0_10px_48px_rgba(250,204,21,0.55)] movie-msg-in max-w-5xl">
          PA TO JE IZGLEDALO OVAKO!
        </h1>
      </div>
    );
  }

  if (stage === 'outfit_question') {
    return (
      <div className="fixed inset-0 z-50 bg-gradient-to-br from-[#120624] via-[#250E36] to-[#090F22] text-white flex flex-col items-center justify-center p-6 text-center gap-5 select-none screen-enter">
        <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-[#831843]/75 border border-[#FDE047]/55 text-xs font-black uppercase tracking-[0.2em] text-[#FEF08A]">
          <Sparkles className="w-4 h-4" />
          Pre dejta
        </div>

        <h2 className="max-w-2xl font-display text-2xl sm:text-4xl font-black text-white leading-tight drop-shadow-[0_4px_20px_rgba(0,0,0,0.65)]">
          Da li želiš da se presvučeš pre dejta ili tako želiš da odeš?
        </h2>

        <div className="relative flex items-end justify-center my-1">
          <div
            aria-hidden="true"
            className="absolute inset-x-0 bottom-0 h-16 rounded-full bg-[radial-gradient(ellipse,rgba(244,114,182,0.4)_0%,transparent_72%)] blur-xl"
          />
          <SimsAvatarSvg
            config={dateOutfit}
            mood="happy"
            hidePlumbob
            className="h-56 sm:h-64 w-auto drop-shadow-[0_14px_28px_rgba(0,0,0,0.75)]"
          />
        </div>

        <div className="flex flex-col sm:flex-row items-center gap-3 w-full max-w-md justify-center">
          <button
            type="button"
            onClick={() => setStage('outfit_picker')}
            className="w-full sm:w-auto px-6 py-3 rounded-2xl bg-gradient-to-r from-[#EC4899] via-[#F472B6] to-[#A855F7] text-white text-sm sm:text-base font-black tracking-wide shadow-[0_10px_28px_rgba(244,114,182,0.45)] hover:brightness-110 active:scale-95 transition cursor-pointer"
          >
            Presvuci se za dejt
          </button>
          <button
            type="button"
            onClick={() => setStage('impact_reveal')}
            className="w-full sm:w-auto px-6 py-3 rounded-2xl bg-white/10 hover:bg-white/20 border border-white/25 text-white text-sm sm:text-base font-extrabold tracking-wide active:scale-95 transition cursor-pointer"
          >
            Tako želim da odem
          </button>
        </div>
      </div>
    );
  }

  return (
    <div
      onClick={handleSlideClick}
      className="fixed inset-0 z-50 bg-gradient-to-br from-[#06030D] via-[#1A0826] to-[#050B1C] text-white flex flex-col items-center justify-center p-6 sm:p-10 text-center select-none cursor-pointer overflow-hidden"
    >
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_50%_45%,rgba(244,114,182,0.16)_0%,rgba(56,189,248,0.08)_40%,transparent_72%)]"
      />

      <div className="relative max-w-3xl space-y-6 sm:space-y-8">
        {activeLines.slice(0, visibleLines).map((line, idx) => {
          const isLastDramatic = idx === activeLines.length - 1;
          return (
            <p
              key={`${stage}-${idx}`}
              className={`movie-msg-in font-display leading-tight tracking-tight ${
                isLastDramatic
                  ? 'text-4xl sm:text-6xl font-black text-[#FDE047] drop-shadow-[0_6px_30px_rgba(250,204,21,0.45)]'
                  : 'text-2xl sm:text-4xl md:text-5xl font-extrabold text-white/95 drop-shadow-[0_4px_20px_rgba(0,0,0,0.8)]'
              }`}
            >
              {line}
            </p>
          );
        })}
      </div>

      <div className="relative mt-10">
        {visibleLines >= activeLines.length ? (
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              handleSlideClick();
            }}
            className="px-7 py-3 rounded-2xl bg-gradient-to-r from-[#FACC15] via-[#FDE047] to-[#F59E0B] text-[#111827] text-sm sm:text-base font-black tracking-wide shadow-[0_12px_32px_rgba(250,204,21,0.4)] hover:brightness-105 active:scale-95 transition cursor-pointer movie-msg-in"
          >
            Dalje →
          </button>
        ) : (
          <span className="text-xs font-semibold text-white/55 tracking-wide">
            Klikni za sledeću rečenicu
          </span>
        )}
      </div>
    </div>
  );
}
