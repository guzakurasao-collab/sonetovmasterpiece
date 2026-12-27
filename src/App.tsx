import { useEffect, useRef, useState } from 'react';
import {
  DriverId,
  GameStage,
  RaceDifficulty,
  TrackId,
  WeatherCondition,
  getDriverById,
  getTrackById,
  isTrackId,
} from './data/gameData';
import { TopBar } from './components/TopBar';
import { IntroScreen } from './components/IntroScreen';
import { CharacterCreator } from './components/CharacterCreator';
import { DriverSelect } from './components/DriverSelect';
import {
  CHARACTER_STORAGE_KEY,
  CharacterConfig,
  DEFAULT_CHARACTER,
} from './data/characterData';
import { TrackSelect } from './components/TrackSelect';
import { RaceReady } from './components/RaceReady';
import { RaceView } from './components/RaceView';
import { SantaIntroOverlay } from './components/SantaIntroOverlay';
import { F1PodiumOverlay } from './components/F1PodiumOverlay';
import {
  NextGameScreen,
  RaceSummary,
  RageCreatorCommand,
  RageOutcome,
} from './components/NextGameScreen';
import { ThirdGameScreen } from './components/ThirdGameScreen';
import { HarryPotterGameScreen } from './components/HarryPotterGameScreen';
import { CreatorAction, MusicManagerModal } from './components/MusicManagerModal';
import {
  MusicSlotKey,
  MusicTrackMeta,
  deletePageMusic,
  getMusicSlot,
  loadAllPageMusic,
  probeAudioDuration,
  savePageMusic,
  updatePageMusicStart,
} from './utils/musicStore';
import { playBackSound, playConfirmSound, playSelectSound } from './utils/sound';
import { SaoPauloIntroGate } from './components/SaoPauloIntroGate';
import { BottomVolumeKey } from './components/BottomVolumeKey';
import { setGlobalMusicVolumeState } from './utils/volumeBus';

const STORAGE_KEY = 'duel_na_stazi_setup_v1';

interface BuiltinSlotTrack {
  url: string;
  startSec: number;
  endSec?: number; // undefined = play until natural end of track
  fadeInSec: number;
  fadeOutSec: number;
  preloadDuringIntroGate?: boolean;
}

const BUILTIN_SLOT_TRACKS: Partial<Record<MusicSlotKey, BuiltinSlotTrack>> = {
  INTRO: {
    url: '/assets/aistudio/BakaPrase_ft._Choda_-_PAKETI_I__OFFICIAL_VIDEO___v49MRvUm1w4__842a25e3.mp3',
    startSec: 100, // 1:40
    endSec: 183, // 3:03
    fadeInSec: 3.0, // 3s blend over the end of Jingle Bells
    fadeOutSec: 3.0, // smooth fade-out before 3:03 & fade-in from 1:40
    preloadDuringIntroGate: true,
  },
  CHARACTER_CREATE: {
    url: '/assets/aistudio/MIA_BORISAVLJEVIC_-_SKANDAL__OFFICIAL_VIDEO___3y9O6ge1gR0__5f16c2e7.mp3',
    startSec: 30, // 0:30
    fadeInSec: 3.5, // gentle fade-in from 0:30
    fadeOutSec: 3.5, // gentle fade-out before track ends & loops back to 0:30
  },
  DRIVER_SELECT: {
    url: '/assets/aistudio/Sla_a_Deliba_i____Shwarz_-_Dizel_Power__Official_Video__e4424939.mp3',
    startSec: 11, // 0:11
    endSec: 168, // 2:48
    fadeInSec: 3.0, // smooth fade-in from 0:11
    fadeOutSec: 3.0, // smooth fade-out before 2:48 & loops back to 0:11
  },
  TRACK_SELECT_KIMI: {
    url: '/assets/aistudio/Love_Me_Again___F1_Music_Video__N4PQ-vqNumc__912b9e7b.mp3',
    startSec: 37, // 0:37
    fadeInSec: 3.0,
    fadeOutSec: 3.0,
  },
  TRACK_SELECT_MAX: {
    url: '/assets/aistudio/Love_Me_Again___F1_Music_Video__N4PQ-vqNumc__912b9e7b.mp3',
    startSec: 37, // 0:37
    fadeInSec: 3.0,
    fadeOutSec: 3.0,
  },
  RACE_READY: {
    url: '/assets/aistudio/Love_Me_Again___F1_Music_Video__N4PQ-vqNumc__912b9e7b.mp3',
    startSec: 37, // 0:37 — continues seamlessly from TRACK_SELECT
    fadeInSec: 3.0,
    fadeOutSec: 3.0,
  },
  RACING_KIMI: {
    url: '/assets/aistudio/RELJA_-_TOP_GUN__OFFICIAL_VIDEO__dc0c1c4d.mp3',
    startSec: 85, // 1:25 -> natural end, loop
    fadeInSec: 2.5,
    fadeOutSec: 3.0,
  },
  RACING_MAX: {
    url: '/assets/aistudio/CRNI_CERAK_-_PRVA_KLASA__Official_Video___czKx_5VR8qM__42a17733.mp3',
    startSec: 14, // 0:14 -> natural end, loop
    fadeInSec: 2.5,
    fadeOutSec: 3.0,
  },
  RAGE_GAME_KIMI: {
    url: '/assets/aistudio/Cunami_-_Violet_193da5eb.mp3',
    startSec: 0, // 0:00 -> natural end, loop
    fadeInSec: 0.35,
    fadeOutSec: 2.5,
  },
  RAGE_GAME_MAX: {
    url: '/assets/aistudio/Cunami_-_Violet_193da5eb.mp3',
    startSec: 0, // 0:00 -> natural end, loop
    fadeInSec: 0.35,
    fadeOutSec: 2.5,
  },
};

const BUILTIN_DRIVER_SELECT_TRACKS: Record<DriverId, BuiltinSlotTrack> = {
  kimi: {
    url: '/assets/aistudio/Maxx_Power___Carte_Blanq_-_Kimi_Antonelli_33b7cb2c.mp3',
    startSec: 13, // 0:13 -> end, loop
    fadeInSec: 2.5,
    fadeOutSec: 3.0,
  },
  max: {
    url: '/assets/aistudio/Max_Verstappen_Song_94438c81.mp3',
    startSec: 13, // 0:13 -> end, loop
    fadeInSec: 2.5,
    fadeOutSec: 3.0,
  },
};

function resolveBuiltinTrack(
  slot: MusicSlotKey,
  driverId: DriverId | null,
  stage: GameStage,
): BuiltinSlotTrack | undefined {
  if (slot === 'DRIVER_SELECT' && driverId) {
    return BUILTIN_DRIVER_SELECT_TRACKS[driverId];
  }
  if (slot === 'RACE_READY' && stage !== 'RACE_READY') {
    return undefined;
  }
  return BUILTIN_SLOT_TRACKS[slot];
}

interface SavedSetup {
  driverId: DriverId | null;
  trackId: TrackId | null;
  laps: number;
  weather: WeatherCondition;
  muted: boolean;
  musicVolume: number;
}

function loadSavedSetup(): SavedSetup {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) {
      return {
        driverId: null,
        trackId: null,
        laps: 5,
        weather: 'suvo',
        muted: false,
        musicVolume: 0.45,
      };
    }
    const parsed = JSON.parse(raw) as Partial<SavedSetup>;
    return {
      driverId: null,
      trackId: isTrackId(parsed.trackId) ? parsed.trackId : null,
      laps: typeof parsed.laps === 'number' && [3, 5, 10].includes(parsed.laps) ? parsed.laps : 5,
      weather:
        parsed.weather === 'suvo' || parsed.weather === 'promenljivo' || parsed.weather === 'kisa'
          ? parsed.weather
          : 'suvo',
      muted: Boolean(parsed.muted),
      musicVolume:
        typeof parsed.musicVolume === 'number' && parsed.musicVolume >= 0 && parsed.musicVolume <= 1
          ? parsed.musicVolume
          : 0.45,
    };
  } catch {
    return {
      driverId: null,
      trackId: null,
      laps: 5,
      weather: 'suvo',
      muted: false,
      musicVolume: 0.45,
    };
  }
}

export default function App() {
  const initial = loadSavedSetup();
  const [playerName, setPlayerName] = useState<string>('');
  const [playerNumber, setPlayerNumber] = useState<string>('');
  const [driverId, setDriverId] = useState<DriverId | null>(initial.driverId);
  const [trackId, setTrackId] = useState<TrackId | null>(initial.trackId);
  const [laps, setLaps] = useState<number>(initial.laps);
  const [weather, setWeather] = useState<WeatherCondition>(initial.weather);
  const [muted, setMuted] = useState<boolean>(initial.muted);
  const [musicVolume, setMusicVolume] = useState<number>(initial.musicVolume);
  const [stage, setStage] = useState<GameStage>('INTRO');
  // In-memory only: resets to DEFAULT_CHARACTER on every fresh page load,
  // and keeps the look only when explicitly saved via "Sačuvaj izgled"
  const [savedCharacter, setSavedCharacter] = useState<CharacterConfig>(DEFAULT_CHARACTER);
  const [lastRaceSummary, setLastRaceSummary] = useState<RaceSummary | null>(null);
  const [thirdGameOutcome, setThirdGameOutcome] = useState<RageOutcome | null>(null);
  const [hpInitialView, setHpInitialView] = useState<'QUIZ' | 'SHOP' | 'MOVIE'>('QUIZ');
  const [hpKey, setHpKey] = useState(0);
  const [tournamentTracks, setTournamentTracks] = useState<TrackId[]>([]);
  const [tournamentIdx, setTournamentIdx] = useState<number>(0);
  const [tournamentName, setTournamentName] = useState<string>('FIA Formula 1 World Championship');
  const [tournamentGridPos, setTournamentGridPos] = useState<number>(10);
  const [difficulty, setDifficulty] = useState<RaceDifficulty>('hard');
  const [warningAccepted, setWarningAccepted] = useState<boolean>(false);
  const [santaIntroDone, setSantaIntroDone] = useState<boolean>(false);
  const [loginMixActive, setLoginMixActive] = useState<boolean>(false);
  const [podiumPreviewOpen, setPodiumPreviewOpen] = useState<boolean>(false);
  const [podiumPreviewKey, setPodiumPreviewKey] = useState<number>(0);
  const [rageCreatorCommand, setRageCreatorCommand] = useState<RageCreatorCommand | null>(null);
  const creatorSeqRef = useRef(0);
  const [musicModalOpen, setMusicModalOpen] = useState(false);
  const [musicTracks, setMusicTracks] = useState<Partial<Record<MusicSlotKey, MusicTrackMeta>>>({});
  const [musicRestartSeq, setMusicRestartSeq] = useState(0);

  const audioElRef = useRef<HTMLAudioElement | null>(null);
  const urlsRef = useRef<Partial<Record<MusicSlotKey, string>>>({});
  const currentPlayingUrlRef = useRef<string | null>(null);
  const builtinIntroIntervalRef = useRef<number | null>(null);
  const lastMusicRestartSeqRef = useRef(0);
  const activeMusicSlot: MusicSlotKey = podiumPreviewOpen
    ? driverId === 'max'
      ? 'RACING_MAX'
      : 'RACING_KIMI'
    : getMusicSlot(stage, driverId);
  const introGateActive =
    !warningAccepted || (stage === 'INTRO' && !santaIntroDone && !loginMixActive);

  // Load saved custom music tracks from IndexedDB on boot
  useEffect(() => {
    let cancelled = false;
    loadAllPageMusic()
      .then((records) => {
        if (cancelled) return;
        const nextMap: Partial<Record<MusicSlotKey, MusicTrackMeta>> = {};
        (Object.keys(records) as MusicSlotKey[]).forEach((key) => {
          const item = records[key];
          if (item) {
            const url = URL.createObjectURL(item.blob);
            urlsRef.current[key] = url;
            nextMap[key] = {
              stage: item.stage,
              fileName: item.fileName,
              sizeBytes: item.sizeBytes,
              url,
              startSeconds: item.startSeconds ?? 0,
              durationSeconds: item.durationSeconds,
            };
          }
        });
        setMusicTracks(nextMap);
      })
      .catch(() => {
        // Ignore IndexedDB unavailable environments
      });

    return () => {
      cancelled = true;
      Object.values(urlsRef.current).forEach((url) => {
        if (url) URL.revokeObjectURL(url);
      });
      urlsRef.current = {};
    };
  }, []);

  // Clear any legacy saved character key on boot so every visit starts fresh
  useEffect(() => {
    try {
      localStorage.removeItem(CHARACTER_STORAGE_KEY);
    } catch {
      // Ignore storage errors
    }
  }, []);

  // Persist audio/race preferences in localStorage (name, number, character & driver reset on every visit)
  useEffect(() => {
    try {
      const payload: SavedSetup = {
        driverId: null,
        trackId,
        laps,
        weather,
        muted,
        musicVolume,
      };
      localStorage.setItem(STORAGE_KEY, JSON.stringify(payload));
    } catch {
      // Ignore storage quota errors
    }
  }, [trackId, laps, weather, muted, musicVolume]);

  // Keep scene-level audio players (Trezor, DJ phone, duet, IG stories) synced with volume key
  useEffect(() => {
    setGlobalMusicVolumeState(musicVolume, muted);
  }, [musicVolume, muted]);

  // Manage looping audio playback for the active page/driver slot (with built-in bundled tracks & smooth fades)
  useEffect(() => {
    if (!audioElRef.current) {
      const el = new Audio();
      el.loop = false;
      el.preload = 'auto';
      audioElRef.current = el;
    }
    const audio = audioElRef.current;

    if (builtinIntroIntervalRef.current !== null) {
      window.clearInterval(builtinIntroIntervalRef.current);
      builtinIntroIntervalRef.current = null;
    }

    const customTrack = musicTracks[activeMusicSlot];
    const builtinTrack = !customTrack
      ? resolveBuiltinTrack(activeMusicSlot, driverId, stage)
      : undefined;
    const targetUrl = builtinTrack ? builtinTrack.url : customTrack?.url ?? null;
    const startOffset = builtinTrack ? builtinTrack.startSec : customTrack?.startSeconds ?? 0;

    const getBuiltinEnvelope = (t: number): number => {
      if (!builtinTrack) return 1;
      if (t < builtinTrack.startSec - 0.1) return 0;
      const sinceStart = Math.max(0, t - builtinTrack.startSec);
      const effectiveEnd =
        builtinTrack.endSec ??
        (Number.isFinite(audio.duration) && audio.duration > 1 ? audio.duration : undefined);
      let env = 1;
      if (sinceStart < builtinTrack.fadeInSec) {
        const x = Math.max(0, Math.min(1, sinceStart / builtinTrack.fadeInSec));
        env = Math.sin(x * Math.PI * 0.5);
      } else if (effectiveEnd !== undefined) {
        const untilEnd = effectiveEnd - t;
        if (untilEnd < builtinTrack.fadeOutSec) {
          const x = Math.max(0, Math.min(1, untilEnd / builtinTrack.fadeOutSec));
          env = Math.sin(x * Math.PI * 0.5);
        }
      }
      return env;
    };

    const syncVolume = () => {
      const base = muted ? 0 : musicVolume;
      const env = builtinTrack ? getBuiltinEnvelope(audio.currentTime) : 1;
      audio.volume = Math.max(0, Math.min(1, base * env));
    };

    syncVolume();

    // Custom end-loop handler so looping jumps straight back to startOffset instead of 0:00
    audio.onended = () => {
      if (introGateActive || !targetUrl || muted || musicModalOpen) return;
      const maxSeek =
        Number.isFinite(audio.duration) && audio.duration > 1 ? audio.duration - 0.5 : Infinity;
      audio.currentTime = Math.min(startOffset, maxSeek);
      syncVolume();
      audio.play().catch(() => {});
    };

    if (introGateActive || !targetUrl || muted || musicModalOpen) {
      if (!targetUrl) {
        audio.pause();
        currentPlayingUrlRef.current = null;
      } else {
        audio.pause();
        // Preload built-in Paketići silently during the Santa intro so the 3s crossfade starts instantaneously at 1:40
        if (
          builtinTrack?.preloadDuringIntroGate &&
          introGateActive &&
          currentPlayingUrlRef.current !== targetUrl
        ) {
          audio.src = targetUrl;
          currentPlayingUrlRef.current = targetUrl;
          audio.load();
        }
      }
      return;
    }

    const seekAndPlay = () => {
      const maxSeek =
        Number.isFinite(audio.duration) && audio.duration > 1 ? audio.duration - 0.5 : Infinity;
      audio.currentTime = Math.min(startOffset, maxSeek);
      syncVolume();
      audio.play().catch(() => {
        // Autoplay blocked until next user gesture — retry listener below handles it
      });
    };

    if (builtinTrack) {
      const handleBuiltinTick = () => {
        const t = audio.currentTime;
        if (t < builtinTrack.startSec - 0.5) {
          if (audio.readyState >= 1) {
            audio.currentTime = builtinTrack.startSec;
          }
          audio.volume = 0;
          return;
        }
        syncVolume();
        if (builtinTrack.endSec !== undefined && t >= builtinTrack.endSec) {
          audio.currentTime = builtinTrack.startSec;
          audio.volume = 0;
          if (audio.paused) {
            audio.play().catch(() => {});
          }
        }
      };
      audio.ontimeupdate = handleBuiltinTick;
      builtinIntroIntervalRef.current = window.setInterval(handleBuiltinTick, 60);
    } else {
      audio.ontimeupdate = null;
    }

    const shouldForceRestart = lastMusicRestartSeqRef.current !== musicRestartSeq;
    lastMusicRestartSeqRef.current = musicRestartSeq;

    if (currentPlayingUrlRef.current !== targetUrl) {
      audio.src = targetUrl;
      currentPlayingUrlRef.current = targetUrl;
      audio.onloadedmetadata = () => {
        seekAndPlay();
      };
      audio.load();
      return () => {
        if (builtinIntroIntervalRef.current !== null) {
          window.clearInterval(builtinIntroIntervalRef.current);
          builtinIntroIntervalRef.current = null;
        }
      };
    }

    if (shouldForceRestart || (builtinTrack && audio.currentTime < builtinTrack.startSec - 0.5)) {
      if (audio.readyState >= 1) {
        seekAndPlay();
      } else {
        audio.onloadedmetadata = () => {
          seekAndPlay();
        };
      }
    } else {
      syncVolume();
      audio.play().catch(() => {});
    }

    return () => {
      if (builtinIntroIntervalRef.current !== null) {
        window.clearInterval(builtinIntroIntervalRef.current);
        builtinIntroIntervalRef.current = null;
      }
    };
  }, [
    introGateActive,
    activeMusicSlot,
    driverId,
    stage,
    musicTracks,
    muted,
    musicVolume,
    musicModalOpen,
    musicRestartSeq,
  ]);

  // Unlock music seamlessly on first user interaction if browser paused autoplay
  useEffect(() => {
    function tryResume() {
      const audio = audioElRef.current;
      const customTrack = musicTracks[activeMusicSlot];
      const builtinTrack = !customTrack
        ? resolveBuiltinTrack(activeMusicSlot, driverId, stage)
        : undefined;
      const targetUrl = builtinTrack ? builtinTrack.url : customTrack?.url ?? null;
      const startOffset = builtinTrack ? builtinTrack.startSec : customTrack?.startSeconds ?? 0;

      if (introGateActive || !audio || !targetUrl || muted || musicModalOpen) return;
      if (currentPlayingUrlRef.current !== targetUrl) {
        audio.src = targetUrl;
        currentPlayingUrlRef.current = targetUrl;
        audio.onloadedmetadata = () => {
          const maxSeek =
            Number.isFinite(audio.duration) && audio.duration > 1 ? audio.duration - 0.5 : Infinity;
          audio.currentTime = Math.min(startOffset, maxSeek);
          audio.play().catch(() => {});
        };
      }
      if (!builtinTrack) {
        audio.volume = musicVolume;
      }
      if (audio.paused) {
        audio.play().catch(() => {});
      }
    }

    window.addEventListener('pointerdown', tryResume);
    window.addEventListener('keydown', tryResume);
    return () => {
      window.removeEventListener('pointerdown', tryResume);
      window.removeEventListener('keydown', tryResume);
    };
  }, [
    introGateActive,
    activeMusicSlot,
    driverId,
    stage,
    musicTracks,
    muted,
    musicVolume,
    musicModalOpen,
  ]);

  useEffect(() => {
    return () => {
      audioElRef.current?.pause();
    };
  }, []);

  async function handleUploadMusic(targetSlot: MusicSlotKey, file: File) {
    const durationSeconds = await probeAudioDuration(file);
    const saved = await savePageMusic(targetSlot, file, 0, durationSeconds);
    const oldUrl = urlsRef.current[targetSlot];
    if (oldUrl) URL.revokeObjectURL(oldUrl);
    const nextUrl = URL.createObjectURL(saved.blob);
    urlsRef.current[targetSlot] = nextUrl;

    setMusicTracks((prev) => ({
      ...prev,
      [targetSlot]: {
        stage: saved.stage,
        fileName: saved.fileName,
        sizeBytes: saved.sizeBytes,
        url: nextUrl,
        startSeconds: 0,
        durationSeconds,
      },
    }));
  }

  function handleChangeStartSeconds(targetSlot: MusicSlotKey, startSeconds: number) {
    setMusicTracks((prev) => {
      const existing = prev[targetSlot];
      if (!existing) return prev;
      return {
        ...prev,
        [targetSlot]: {
          ...existing,
          startSeconds,
        },
      };
    });

    updatePageMusicStart(targetSlot, startSeconds).catch(() => {});

    // If changing the currently playing slot track, keep the live audio reference synced smoothly
    if (
      targetSlot === activeMusicSlot &&
      audioElRef.current &&
      currentPlayingUrlRef.current === musicTracks[targetSlot]?.url
    ) {
      const audio = audioElRef.current;
      const maxSeek =
        Number.isFinite(audio.duration) && audio.duration > 1 ? audio.duration - 0.5 : Infinity;
      audio.currentTime = Math.min(startSeconds, maxSeek);
    }
  }

  async function handleRemoveMusic(targetSlot: MusicSlotKey) {
    await deletePageMusic(targetSlot);
    const oldUrl = urlsRef.current[targetSlot];
    if (oldUrl) {
      if (currentPlayingUrlRef.current === oldUrl && audioElRef.current) {
        audioElRef.current.pause();
        currentPlayingUrlRef.current = null;
      }
      URL.revokeObjectURL(oldUrl);
      delete urlsRef.current[targetSlot];
    }
    setMusicTracks((prev) => {
      const copy = { ...prev };
      delete copy[targetSlot];
      return copy;
    });
  }

  const selectedDriver = getDriverById(driverId);
  const selectedTrack = getTrackById(trackId);

  function handleSelectDriver(id: DriverId) {
    setDriverId(id);
    playSelectSound(muted);
  }

  function handleGoToTracks() {
    if (!driverId) return;
    playConfirmSound(muted);
    setStage('TRACK_SELECT');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  function handleSelectTrack(id: TrackId) {
    setTrackId(id);
    const chosen = getTrackById(id);
    if (chosen) {
      setWeather(chosen.defaultWeather);
    }
    playSelectSound(muted);
  }

  function handleConfirmTrack() {
    if (!driverId || !trackId) return;
    setTournamentTracks([]);
    setTournamentIdx(0);
    setTournamentGridPos(10);
    playConfirmSound(muted);
    setStage('RACE_READY');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  function handleStartTournament(trackIds: TrackId[], name: string) {
    if (!driverId || trackIds.length < 2) return;
    const firstId = trackIds[0];
    setTournamentTracks(trackIds);
    setTournamentIdx(0);
    setTournamentGridPos(10);
    setTournamentName(name.trim() || 'FIA Formula 1 World Championship');
    setTrackId(firstId);
    const chosen = getTrackById(firstId);
    if (chosen) {
      setWeather(chosen.defaultWeather);
    }
    playConfirmSound(muted);
    setStage('RACING');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  function handleTournamentNext(startFromPole = false) {
    const nextIdx = tournamentIdx + 1;
    if (nextIdx >= tournamentTracks.length) return;
    const nextTrackId = tournamentTracks[nextIdx];
    setTournamentIdx(nextIdx);
    setTournamentGridPos(startFromPole ? 1 : 10);
    setTrackId(nextTrackId);
    const chosen = getTrackById(nextTrackId);
    if (chosen) {
      setWeather(chosen.defaultWeather);
    }
    playConfirmSound(muted);
    setStage('RACING');
  }

  function handleStartRace() {
    if (!driverId || !trackId) return;
    setTournamentGridPos(10);
    playConfirmSound(muted);
    setStage('RACING');
  }

  function handleNextGame(summary: RaceSummary) {
    playConfirmSound(muted);
    setLastRaceSummary(summary);
    setStage('NEXT_GAME');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  function handleGoToThirdGame(outcome: RageOutcome) {
    playConfirmSound(muted);
    setThirdGameOutcome(outcome);
    setStage('THIRD_GAME');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  function handleGoToFourthGame(view: 'QUIZ' | 'SHOP' = 'QUIZ') {
    playConfirmSound(muted);
    setHpInitialView(view);
    setHpKey((k) => k + 1);
    setStage('FOURTH_GAME');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  function ensureSelections(): { nextDriver: DriverId; nextTrack: TrackId } {
    const nextDriver: DriverId = driverId ?? 'kimi';
    const nextTrack: TrackId = trackId ?? 'melbourne';
    if (!driverId) setDriverId(nextDriver);
    if (!trackId) setTrackId(nextTrack);
    return { nextDriver, nextTrack };
  }

  function handleEnterFromIntro(name: string, number: string) {
    setPlayerName(name);
    setPlayerNumber(number);
    playConfirmSound(muted);
    setStage('CHARACTER_CREATE');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  function handleSaveCharacterLook(cfg: CharacterConfig) {
    setSavedCharacter(cfg);
    playConfirmSound(muted);
  }

  function handleContinueFromCharacter() {
    playConfirmSound(muted);
    setDriverId(null);
    setStage('DRIVER_SELECT');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  function handleCreatorAction(action: CreatorAction) {
    if (action.kind === 'INTRO') {
      setStage('INTRO');
      window.scrollTo({ top: 0, behavior: 'smooth' });
      return;
    }
    if (action.kind === 'CHARACTER_CREATE') {
      setStage('CHARACTER_CREATE');
      window.scrollTo({ top: 0, behavior: 'smooth' });
      return;
    }
    if (action.kind === 'F1_DRIVERS') {
      setDriverId(null);
      setStage('DRIVER_SELECT');
      window.scrollTo({ top: 0, behavior: 'smooth' });
      return;
    }
    if (action.kind === 'F1_TRACKS') {
      ensureSelections();
      setStage('TRACK_SELECT');
      window.scrollTo({ top: 0, behavior: 'smooth' });
      return;
    }
    if (action.kind === 'F1_READY') {
      ensureSelections();
      setStage('RACE_READY');
      window.scrollTo({ top: 0, behavior: 'smooth' });
      return;
    }
    if (action.kind === 'F1_RACE') {
      ensureSelections();
      setStage('RACING');
      return;
    }
    if (action.kind === 'F1_PODIUM_PREVIEW') {
      ensureSelections();
      setPodiumPreviewKey((k) => k + 1);
      setMusicRestartSeq((n) => n + 1);
      setPodiumPreviewOpen(true);
      return;
    }
    if (action.kind === 'THIRD_GAME') {
      ensureSelections();
      setStage('THIRD_GAME');
      window.scrollTo({ top: 0, behavior: 'smooth' });
      return;
    }
    if (action.kind === 'FOURTH_GAME') {
      ensureSelections();
      setHpInitialView('QUIZ');
      setHpKey((k) => k + 1);
      setStage('FOURTH_GAME');
      window.scrollTo({ top: 0, behavior: 'smooth' });
      return;
    }
    if (action.kind === 'FOURTH_GAME_SHOP') {
      ensureSelections();
      setHpInitialView('SHOP');
      setHpKey((k) => k + 1);
      setStage('FOURTH_GAME');
      window.scrollTo({ top: 0, behavior: 'smooth' });
      return;
    }
    if (action.kind === 'FOURTH_GAME_MOVIE') {
      ensureSelections();
      setHpInitialView('MOVIE');
      setHpKey((k) => k + 1);
      setStage('FOURTH_GAME');
      window.scrollTo({ top: 0, behavior: 'smooth' });
      return;
    }

    // Any Ragebait game preview action
    ensureSelections();
    creatorSeqRef.current += 1;
    const seq = creatorSeqRef.current;

    if (action.kind === 'RAGE_CHAR_SELECT') {
      setRageCreatorCommand({ seq, kind: 'CHAR_SELECT' });
    } else if (action.kind === 'RAGE_LEVEL') {
      setRageCreatorCommand({ seq, kind: 'LEVEL', levelIdx: action.levelIdx });
    } else if (action.kind === 'RAGE_DEATH') {
      setRageCreatorCommand({ seq, kind: 'DEATH' });
    } else if (action.kind === 'RAGE_ULTIMATUM') {
      setRageCreatorCommand({ seq, kind: 'ULTIMATUM' });
    } else if (action.kind === 'RAGE_SONE_SLIDE') {
      setRageCreatorCommand({ seq, kind: 'SONE_SLIDE' });
    } else if (action.kind === 'RAGE_VICTORY_GRINDER') {
      setRageCreatorCommand({ seq, kind: 'VICTORY_GRINDER' });
    } else if (action.kind === 'RAGE_VICTORY_CLEAN') {
      setRageCreatorCommand({ seq, kind: 'VICTORY_CLEAN' });
    }
    setStage('NEXT_GAME');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  function handleNavigate(nextStage: GameStage) {
    if (nextStage === 'TRACK_SELECT' && !driverId) return;
    if (
      (nextStage === 'RACE_READY' ||
        nextStage === 'RACING' ||
        nextStage === 'NEXT_GAME' ||
        nextStage === 'THIRD_GAME') &&
      (!driverId || !trackId)
    )
      return;
    if (nextStage !== stage) {
      playBackSound(muted);
      if (nextStage === 'DRIVER_SELECT') {
        setDriverId(null);
      }
      setStage(nextStage);
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  }

  function handleResetAll() {
    playBackSound(muted);
    setDriverId(null);
    setTrackId(null);
    setLaps(5);
    setWeather('suvo');
    setStage('DRIVER_SELECT');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  return (
    <div className="min-h-screen flex flex-col bg-[#0E1014] text-[#F4F5F7]">
      {stage !== 'INTRO' &&
        stage !== 'CHARACTER_CREATE' &&
        stage !== 'RACING' &&
        stage !== 'NEXT_GAME' &&
        stage !== 'THIRD_GAME' &&
        stage !== 'FOURTH_GAME' && (
          <TopBar
            muted={muted}
            playerName={playerName}
            playerNumber={playerNumber}
            onNavigate={handleNavigate}
            onToggleMute={() => setMuted((prev) => !prev)}
            onOpenCreator={() => setMusicModalOpen(true)}
          />
        )}

      <main className="flex-1">
        {stage === 'INTRO' && (
          <>
            <IntroScreen
              muted={muted}
              onEnter={handleEnterFromIntro}
              onToggleMute={() => setMuted((prev) => !prev)}
              onOpenCreator={() => setMusicModalOpen(true)}
            />
            {warningAccepted && !santaIntroDone && (
              <SantaIntroOverlay
                onStartLoginCrossfade={() => setLoginMixActive(true)}
                onFinished={() => setSantaIntroDone(true)}
              />
            )}
          </>
        )}

        {stage === 'CHARACTER_CREATE' && (
          <CharacterCreator
            savedConfig={savedCharacter}
            playerName={playerName}
            playerNumber={playerNumber}
            muted={muted}
            onSaveLook={handleSaveCharacterLook}
            onBack={() => handleNavigate('INTRO')}
            onContinue={handleContinueFromCharacter}
            onToggleMute={() => setMuted((prev) => !prev)}
            onOpenCreator={() => setMusicModalOpen(true)}
          />
        )}

        {stage === 'DRIVER_SELECT' && (
          <DriverSelect
            selectedDriverId={driverId}
            onSelectDriver={handleSelectDriver}
            onContinue={handleGoToTracks}
          />
        )}

        {stage === 'TRACK_SELECT' && selectedDriver && (
          <TrackSelect
            selectedDriver={selectedDriver}
            selectedTrackId={trackId}
            onSelectTrack={handleSelectTrack}
            onStartTournament={handleStartTournament}
            onBack={() => handleNavigate('DRIVER_SELECT')}
            onConfirm={handleConfirmTrack}
          />
        )}

        {stage === 'RACE_READY' && selectedDriver && selectedTrack && (
          <RaceReady
            selectedDriver={selectedDriver}
            selectedTrack={selectedTrack}
            laps={laps}
            weather={weather}
            difficulty={difficulty}
            onChangeLaps={(nextLaps) => {
              setLaps(nextLaps);
              playSelectSound(muted);
            }}
            onChangeWeather={(nextWeather) => {
              setWeather(nextWeather);
              playSelectSound(muted);
            }}
            onChangeDifficulty={(nextDiff) => {
              setDifficulty(nextDiff);
              playSelectSound(muted);
            }}
            onEditDriver={() => handleNavigate('DRIVER_SELECT')}
            onEditTrack={() => handleNavigate('TRACK_SELECT')}
            onResetAll={handleResetAll}
            onStartRace={handleStartRace}
          />
        )}

        {stage === 'RACING' && selectedDriver && selectedTrack && (
          <RaceView
            playerDriver={selectedDriver}
            track={selectedTrack}
            totalLaps={laps}
            weather={weather}
            difficulty={difficulty}
            characterConfig={savedCharacter}
            playerName={playerName}
            isTournament={tournamentTracks.length >= 2}
            tournamentName={tournamentName}
            tournamentRound={tournamentIdx + 1}
            tournamentTotal={Math.max(1, tournamentTracks.length)}
            startGridPosition={tournamentGridPos}
            muted={muted}
            onToggleMute={() => setMuted((prev) => !prev)}
            onOpenCreator={() => setMusicModalOpen(true)}
            onExitToTrack={() => handleNavigate('TRACK_SELECT')}
            onExitToDriver={() => handleNavigate('DRIVER_SELECT')}
            onTournamentNext={handleTournamentNext}
            onPodiumStart={() => setMusicRestartSeq((n) => n + 1)}
            onNextGame={handleNextGame}
          />
        )}

        {stage === 'NEXT_GAME' && selectedDriver && selectedTrack && (
          <NextGameScreen
            selectedDriver={selectedDriver}
            selectedTrack={selectedTrack}
            characterConfig={savedCharacter}
            playerName={playerName}
            summary={lastRaceSummary}
            muted={muted}
            musicModalOpen={musicModalOpen}
            creatorCommand={rageCreatorCommand}
            onChangeCharacter={(nextId) => setDriverId(nextId)}
            onToggleMute={() => setMuted((prev) => !prev)}
            onOpenCreator={() => setMusicModalOpen(true)}
            onReplayRace={handleStartRace}
            onBackToTracks={() => handleNavigate('TRACK_SELECT')}
            onBackToDrivers={() => handleNavigate('DRIVER_SELECT')}
            onGoToThirdGame={handleGoToThirdGame}
          />
        )}

        {stage === 'THIRD_GAME' && selectedDriver && (
          <ThirdGameScreen
            selectedDriver={selectedDriver}
            playerName={playerName}
            characterConfig={savedCharacter}
            muted={muted}
            outcome={thirdGameOutcome}
            onBackToRageGame={() => handleNavigate('NEXT_GAME')}
            onBackToRace={handleStartRace}
            onNextGame={() => handleGoToFourthGame('QUIZ')}
            onOpenCreator={() => setMusicModalOpen(true)}
            onToggleMute={() => setMuted((prev) => !prev)}
          />
        )}

        {stage === 'FOURTH_GAME' && (
          <HarryPotterGameScreen
            key={hpKey}
            playerName={playerName}
            characterConfig={savedCharacter}
            muted={muted}
            initialView={hpInitialView}
            onBackToSlagalica={() => {
              ensureSelections();
              setStage('THIRD_GAME');
              window.scrollTo({ top: 0, behavior: 'smooth' });
            }}
            onBackToStart={() => {
              setStage('INTRO');
              window.scrollTo({ top: 0, behavior: 'smooth' });
            }}
            onOpenCreator={() => setMusicModalOpen(true)}
            onToggleMute={() => setMuted((prev) => !prev)}
          />
        )}
      </main>

      <MusicManagerModal
        isOpen={musicModalOpen}
        currentSlot={activeMusicSlot}
        tracks={musicTracks}
        volume={musicVolume}
        muted={muted}
        onChangeVolume={setMusicVolume}
        onUpload={handleUploadMusic}
        onChangeStart={handleChangeStartSeconds}
        onRemove={handleRemoveMusic}
        onCreatorAction={handleCreatorAction}
        onClose={() => setMusicModalOpen(false)}
      />

      {podiumPreviewOpen && selectedDriver && (
        <F1PodiumOverlay
          key={`${podiumPreviewKey}_${selectedDriver.id}`}
          winnerDriver={selectedDriver}
          characterConfig={savedCharacter}
          playerName={playerName || 'Šampionka'}
          trackName={selectedTrack?.name || 'Monza'}
          isTournament={true}
          isTournamentChampion={true}
          tournamentName={tournamentName}
          tournamentRound={3}
          tournamentTotal={3}
          finishTimeText="01:12.345"
          onPreviewSelectDriver={(id) => {
            setDriverId(id);
            setPodiumPreviewKey((k) => k + 1);
            setMusicRestartSeq((n) => n + 1);
          }}
          onReplay={() => {
            setPodiumPreviewKey((k) => k + 1);
            setMusicRestartSeq((n) => n + 1);
          }}
          onContinue={() => setPodiumPreviewOpen(false)}
        />
      )}
      {!warningAccepted && (
        <SaoPauloIntroGate onContinue={() => setWarningAccepted(true)} />
      )}

      <BottomVolumeKey
        volume={musicVolume}
        muted={muted}
        onChangeVolume={setMusicVolume}
        onToggleMute={() => setMuted((prev) => !prev)}
      />
    </div>
  );
}
