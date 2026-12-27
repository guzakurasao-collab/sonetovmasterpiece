import { useCallback, useEffect, useRef, useState } from 'react';
import { WarningLoadingScreen } from './WarningLoadingScreen';
import { getEffectiveMusicVolume, subscribeGlobalMusicVolume } from '../utils/volumeBus';

const SAO_PAULO_AUDIO_URL =
  '/assets/aistudio/The_Weeknd_-_S_o_Paulo__Official_Music_Video__b081bb91.mp3';
const SAO_PAULO_IMAGE_URL = '/assets/aistudio/image_3069967b.png';

const EYE_WARNING_MS = 4000; // Exactly 4 seconds
const START_SEC = 40; // 0:40
const FLASH_END_SEC = 64; // 1:04 (+3s flashing)
const FLASH_DURATION_SEC = FLASH_END_SEC - START_SEC; // 24s
const LOOP_END_SEC = 110; // 1:50
const FADE_IN_SEC = 4.2; // Smooth ramp up from 0:40
const FADE_OUT_SEC = 4.2; // Smooth ramp down before 1:50

type GatePhase = 'eye_warning' | 'strobe_intro' | 'disclaimer_loading';

function prefersReducedMotion(): boolean {
  if (typeof window === 'undefined' || !window.matchMedia) return false;
  return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
}

/**
 * Removes the solid black background from the user's red SÃO PAULO image
 * so the exact red letters render cleanly over BOTH pure black and pure white backgrounds.
 */
function buildTransparentRedLogo(img: HTMLImageElement): string | null {
  try {
    const w = img.naturalWidth;
    const h = img.naturalHeight;
    if (!w || !h) return null;

    const canvas = document.createElement('canvas');
    canvas.width = w;
    canvas.height = h;
    const ctx = canvas.getContext('2d');
    if (!ctx) return null;

    ctx.drawImage(img, 0, 0, w, h);
    const imageData = ctx.getImageData(0, 0, w, h);
    const d = imageData.data;

    // Sample the dominant letter RGB from the brightest red pixels so edges stay pure red
    let sumR = 0;
    let sumG = 0;
    let sumB = 0;
    let count = 0;
    for (let i = 0; i < d.length; i += 4) {
      const r = d[i];
      const g = d[i + 1];
      const b = d[i + 2];
      if (r > 180 && r - Math.max(g, b) > 120) {
        sumR += r;
        sumG += g;
        sumB += b;
        count += 1;
      }
    }

    const baseR = count > 0 ? Math.round(sumR / count) : 230;
    const baseG = count > 0 ? Math.round(sumG / count) : 26;
    const baseB = count > 0 ? Math.round(sumB / count) : 26;
    const peakRedDiff = Math.max(100, baseR - Math.max(baseG, baseB));

    for (let i = 0; i < d.length; i += 4) {
      const r = d[i];
      const g = d[i + 1];
      const b = d[i + 2];
      const redDiff = r - Math.max(g, b);

      if (redDiff <= 14) {
        d[i + 3] = 0;
        continue;
      }

      const norm = Math.min(1, (redDiff - 14) / (peakRedDiff - 18));
      // Slight contrast curve keeps edges razor-sharp on white without black fringing
      const alpha = Math.pow(norm, 0.85);
      d[i] = baseR;
      d[i + 1] = baseG;
      d[i + 2] = baseB;
      d[i + 3] = Math.round(alpha * 255);
    }

    ctx.putImageData(imageData, 0, 0);
    return canvas.toDataURL('image/png');
  } catch {
    return null;
  }
}

interface SaoPauloIntroGateProps {
  onContinue: () => void;
}

export function SaoPauloIntroGate({ onContinue }: SaoPauloIntroGateProps) {
  const [phase, setPhase] = useState<GatePhase>('eye_warning');
  const [reducedMotion] = useState<boolean>(() => prefersReducedMotion());
  const [transparentLogoUrl, setTransparentLogoUrl] = useState<string>(SAO_PAULO_IMAGE_URL);

  const audioRef = useRef<HTMLAudioElement | null>(null);
  const phaseRef = useRef<GatePhase>('eye_warning');
  const hasFlashedRef = useRef<boolean>(false);
  const fadeFactorRef = useRef<number>(0);
  const strobeStartedMsRef = useRef<number>(0);
  const strobeRafRef = useRef<number>(0);
  const audioTimerRef = useRef<number | null>(null);
  const audioStartedRef = useRef<boolean>(false);

  // Direct DOM refs for crisp 60fps strobe cuts
  const strobeBgRef = useRef<HTMLDivElement | null>(null);
  const logoImgRef = useRef<HTMLImageElement | null>(null);

  useEffect(() => {
    phaseRef.current = phase;
  }, [phase]);

  // Preload & extract pure transparent red SÃO PAULO letters during the 4s warning screen
  useEffect(() => {
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => {
      const cut = buildTransparentRedLogo(img);
      if (cut) {
        setTransparentLogoUrl(cut);
      }
    };
    img.src = SAO_PAULO_IMAGE_URL;
  }, []);

  // Preload audio element early so it's ready right when the 4 seconds finish
  useEffect(() => {
    const audio = new Audio(SAO_PAULO_AUDIO_URL);
    audio.preload = 'auto';
    audio.loop = false;
    audio.volume = 0;
    audioRef.current = audio;

    return () => {
      audio.pause();
      audio.ontimeupdate = null;
      audio.onended = null;
    };
  }, []);

  const applyVolume = useCallback(() => {
    const audio = audioRef.current;
    if (!audio) return;
    audio.volume = Math.max(0, Math.min(1, getEffectiveMusicVolume() * fadeFactorRef.current));
  }, []);

  const stopStrobeVisuals = useCallback(() => {
    if (strobeRafRef.current) {
      window.cancelAnimationFrame(strobeRafRef.current);
      strobeRafRef.current = 0;
    }
  }, []);

  const enterDisclaimerLoading = useCallback(() => {
    hasFlashedRef.current = true;
    stopStrobeVisuals();
    phaseRef.current = 'disclaimer_loading';
    setPhase('disclaimer_loading');
  }, [stopStrobeVisuals]);

  const stopAndCleanup = useCallback(() => {
    stopStrobeVisuals();
    if (audioTimerRef.current !== null) {
      window.clearInterval(audioTimerRef.current);
      audioTimerRef.current = null;
    }
    const audio = audioRef.current;
    if (audio) {
      audio.pause();
      audio.ontimeupdate = null;
      audio.onended = null;
    }
  }, [stopStrobeVisuals]);

  // Keep live volume synced with BottomVolumeKey (scaled by current fade factor)
  useEffect(() => {
    const unsub = subscribeGlobalMusicVolume(() => {
      applyVolume();
    });
    return () => {
      unsub();
      stopAndCleanup();
    };
  }, [applyVolume, stopAndCleanup]);

  // Compute smooth fade-in (0:40 -> 0:44.2) and smooth fade-out (1:45.8 -> 1:50)
  const computeEnvelope = useCallback((songSec: number): number => {
    if (songSec < START_SEC) return 0;
    const sinceStart = songSec - START_SEC;
    const untilEnd = LOOP_END_SEC - songSec;

    let env = 1;
    if (sinceStart < FADE_IN_SEC) {
      const x = Math.max(0, Math.min(1, sinceStart / FADE_IN_SEC));
      // Smooth ease-in curve so song gently creeps up from silence
      env = x * x * (3 - 2 * x);
    } else if (untilEnd < FADE_OUT_SEC) {
      const x = Math.max(0, Math.min(1, untilEnd / FADE_OUT_SEC));
      // Smooth ease-out curve so looping back to 0:40 feels seamless
      env = x * x * (3 - 2 * x);
    }
    return env;
  }, []);

  const startAudio = useCallback(() => {
    let audio = audioRef.current;
    if (!audio) {
      audio = new Audio(SAO_PAULO_AUDIO_URL);
      audio.preload = 'auto';
      audio.loop = false;
      audioRef.current = audio;
    }
    audioStartedRef.current = true;

    const jumpToStart = () => {
      if (!audio) return;
      try {
        audio.currentTime = START_SEC;
      } catch {
        // Ignore seek error before metadata loads
      }
      fadeFactorRef.current = 0;
      applyVolume();
    };

    const handleTimeProgress = () => {
      if (!audio) return;
      const t = audio.currentTime;

      // Never leak 0:00-0:39 audio while metadata settles
      if (t < START_SEC - 0.5) {
        if (audio.readyState >= 1) {
          jumpToStart();
        }
        return;
      }

      // Smooth fade-in after 0:40 and fade-out before 1:50 on every loop cycle
      fadeFactorRef.current = computeEnvelope(t);
      applyVolume();

      // End strobe flashing once we pass 1:04 (never re-trigger flashing afterward)
      if (phaseRef.current === 'strobe_intro' && !hasFlashedRef.current && t >= FLASH_END_SEC) {
        enterDisclaimerLoading();
      }

      // Loop cleanly back to 0:40 (song only, gentle fade-out -> fade-in transition)
      if (t >= LOOP_END_SEC) {
        jumpToStart();
        if (audio.paused) {
          audio.play().catch(() => {});
        }
      }
    };

    audio.ontimeupdate = handleTimeProgress;
    audio.onended = () => {
      jumpToStart();
      audio?.play().catch(() => {});
    };

    if (audio.readyState >= 1) {
      jumpToStart();
      audio.play().catch(() => {});
    } else {
      audio.addEventListener(
        'loadedmetadata',
        () => {
          jumpToStart();
          audio?.play().catch(() => {});
        },
        { once: true }
      );
      audio.load();
      audio.play().catch(() => {});
    }

    if (audioTimerRef.current !== null) {
      window.clearInterval(audioTimerRef.current);
    }
    audioTimerRef.current = window.setInterval(handleTimeProgress, 50);
  }, [applyVolume, computeEnvelope, enterDisclaimerLoading]);

  // If browser blocks autoplay without a gesture, silently resume on first tap/key
  useEffect(() => {
    const unlockOnGesture = () => {
      const audio = audioRef.current;
      if (!audio || !audioStartedRef.current) return;
      if (audio.paused && phaseRef.current !== 'eye_warning') {
        if (audio.currentTime < START_SEC - 0.5 && audio.readyState >= 1) {
          audio.currentTime = START_SEC;
        }
        audio.play().catch(() => {});
      }
    };

    window.addEventListener('pointerdown', unlockOnGesture);
    window.addEventListener('keydown', unlockOnGesture);
    return () => {
      window.removeEventListener('pointerdown', unlockOnGesture);
      window.removeEventListener('keydown', unlockOnGesture);
    };
  }, []);

  // Phase 1: Pure "UPOZORENJE ZA OČI" screen for exactly 4 seconds, then auto-start strobe + audio
  useEffect(() => {
    if (phase !== 'eye_warning') return;
    const timer = window.setTimeout(() => {
      hasFlashedRef.current = false;
      startAudio();
      phaseRef.current = 'strobe_intro';
      setPhase('strobe_intro');
    }, EYE_WARNING_MS);

    return () => window.clearTimeout(timer);
  }, [phase, startAudio]);

  // Phase 2: Accelerating strobe from 0:40 to 1:04
  // Pattern: 2-3 flashes WITH red SÃO PAULO letters alternating black/white backgrounds,
  // then 2-3 pure black/white flashes ONLY (no text), getting progressively faster!
  useEffect(() => {
    if (phase !== 'strobe_intro' || hasFlashedRef.current) return;

    strobeStartedMsRef.current = performance.now();

    if (reducedMotion) {
      const tickReduced = () => {
        const audio = audioRef.current;
        const elapsedSec = (performance.now() - strobeStartedMsRef.current) / 1000;
        const songSec =
          audio && !audio.paused && audio.currentTime >= START_SEC - 0.5 && audio.currentTime < LOOP_END_SEC
            ? audio.currentTime
            : START_SEC + elapsedSec;
        if (songSec >= FLASH_END_SEC) {
          enterDisclaimerLoading();
          return;
        }
        strobeRafRef.current = window.requestAnimationFrame(tickReduced);
      };
      strobeRafRef.current = window.requestAnimationFrame(tickReduced);
      return stopStrobeVisuals;
    }

    // Track cumulative phase so strobe frequency accelerates smoothly without sudden jumps
    let lastSongSec = START_SEC;
    let pulseAccum = 0;

    const tickStrobe = (now: number) => {
      const audio = audioRef.current;
      const elapsedSec = (now - strobeStartedMsRef.current) / 1000;
      const songSec =
        audio && !audio.paused && audio.currentTime >= START_SEC - 0.5 && audio.currentTime < LOOP_END_SEC
          ? audio.currentTime
          : START_SEC + elapsedSec;

      if (songSec >= FLASH_END_SEC) {
        enterDisclaimerLoading();
        return;
      }

      const rel = Math.max(0, Math.min(FLASH_DURATION_SEC, songSec - START_SEC)); // 0 -> 24s
      const progress = rel / FLASH_DURATION_SEC; // 0 -> 1

      // Delta clamped so tab switches don't explode pulseAccum
      const dt = Math.max(0, Math.min(0.12, songSec - lastSongSec));
      lastSongSec = songSec;

      // Speed ramps smoothly up with the song: ~3.8 flashes/sec at 0:40 -> ~15.5 flashes/sec by 1:04!
      const flashesPerSec = 3.8 + Math.pow(progress, 1.45) * 11.7;
      pulseAccum += dt * flashesPerSec;

      const stepIdx = Math.floor(pulseAccum);
      const isWhite = stepIdx % 2 === 1;

      // Cycle of 6 steps:
      // Steps 0, 1, 2 (3 flashes): Red SÃO PAULO letters over alternating black / white backgrounds
      // Steps 3, 4, 5 (3 flashes): Pure black / white strobe ONLY (no letters)
      // At higher intensity near the end, alternate slightly with 5-step cycles (2-3 pattern)
      const cycleLen = progress > 0.55 ? 5 : 6;
      const posInCycle = stepIdx % cycleLen;
      const logoVisible = posInCycle < (progress > 0.55 ? 2 : 3);

      const bg = strobeBgRef.current;
      const logoImg = logoImgRef.current;

      if (bg && logoImg) {
        // Gentle last-second fade to black before handing off to WarningLoadingScreen at 1:04
        if (rel > FLASH_DURATION_SEC - 0.5) {
          const outFactor = Math.max(0, (FLASH_DURATION_SEC - rel) / 0.5);
          bg.style.backgroundColor = '#000000';
          logoImg.style.opacity = String(outFactor);
          logoImg.style.transform = `scale(${1 + (1 - outFactor) * 0.04})`;
        } else {
          bg.style.backgroundColor = isWhite ? '#FFFFFF' : '#000000';
          logoImg.style.opacity = logoVisible ? '1' : '0';
          // Subtle punchy scale snap on each alternating flash
          const punchScale = logoVisible ? (isWhite ? 1.05 : 1.0) : 1.0;
          logoImg.style.transform = `scale(${punchScale})`;
        }
      }

      strobeRafRef.current = window.requestAnimationFrame(tickStrobe);
    };

    strobeRafRef.current = window.requestAnimationFrame(tickStrobe);
    return stopStrobeVisuals;
  }, [phase, reducedMotion, enterDisclaimerLoading, stopStrobeVisuals]);

  const handleFinishAll = () => {
    stopAndCleanup();
    onContinue();
  };

  if (phase === 'eye_warning') {
    return (
      <div
        className="fixed inset-0 z-[90] w-screen h-screen overflow-hidden bg-black text-white flex items-center justify-center px-6 select-none"
        role="alert"
        aria-live="assertive"
      >
        <h1 className="screen-enter font-display text-4xl sm:text-6xl md:text-7xl font-black tracking-[0.08em] text-white uppercase text-center leading-tight">
          Upozorenje za oči
        </h1>
      </div>
    );
  }

  if (phase === 'strobe_intro') {
    return (
      <div
        ref={strobeBgRef}
        className="fixed inset-0 z-[90] w-screen h-screen overflow-hidden bg-black flex items-center justify-center px-6 sm:px-14 select-none"
        role="region"
        aria-label="São Paulo uvod"
      >
        <img
          ref={logoImgRef}
          src={transparentLogoUrl}
          alt="SÃO PAULO"
          className={`w-full max-w-5xl h-auto object-contain select-none pointer-events-none ${
            reducedMotion ? 'sp-logo-gentle' : ''
          }`}
          style={{ opacity: reducedMotion ? 1 : 0 }}
          draggable={false}
        />
      </div>
    );
  }

  return <WarningLoadingScreen onContinue={handleFinishAll} />;
}
