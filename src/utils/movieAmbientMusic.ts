import { getEffectiveMusicVolume, subscribeGlobalMusicVolume } from './volumeBus';

const MARINA_AMBIENT_URL =
  '/assets/aistudio/Svako_ima_svoju_Marinu__instrumental___gVEF_uxyFsY__48c6ff54.mp3';

/** Subtle background level relative to the user's global music volume */
const AMBIENT_GAIN_SCALE = 0.42;

let audioEl: HTMLAudioElement | null = null;
let enabled = false;
let currentEffVol = getEffectiveMusicVolume();
let unsubVolume: (() => void) | null = null;
let gestureAttached = false;
let fadeTimer: number | null = null;

const pauseReasons = new Set<string>();

function getAudio(): HTMLAudioElement {
  if (!audioEl) {
    audioEl = new Audio(MARINA_AMBIENT_URL);
    audioEl.loop = true;
    audioEl.preload = 'auto';
    audioEl.volume = 0;
  }
  return audioEl;
}

function targetVolume(): number {
  return Math.max(0, Math.min(1, currentEffVol * AMBIENT_GAIN_SCALE));
}

function clearFade() {
  if (fadeTimer !== null) {
    window.clearInterval(fadeTimer);
    fadeTimer = null;
  }
}

function fadeTo(dest: number, durationMs: number, onDone?: () => void) {
  const a = getAudio();
  clearFade();
  const startVol = a.volume;
  const diff = dest - startVol;
  if (Math.abs(diff) < 0.004 || durationMs <= 0) {
    a.volume = Math.max(0, Math.min(1, dest));
    onDone?.();
    return;
  }
  const stepMs = 40;
  const steps = Math.max(1, Math.round(durationMs / stepMs));
  let step = 0;
  fadeTimer = window.setInterval(() => {
    step += 1;
    const t = Math.min(1, step / steps);
    const smooth = t * t * (3 - 2 * t);
    a.volume = Math.max(0, Math.min(1, startVol + diff * smooth));
    if (step >= steps) {
      clearFade();
      onDone?.();
    }
  }, stepMs);
}

function syncPlayback() {
  if (!enabled) {
    if (audioEl && !audioEl.paused) {
      fadeTo(0, 260, () => {
        if (!enabled && audioEl) audioEl.pause();
      });
    }
    return;
  }

  const shouldPlay = pauseReasons.size === 0;
  const a = getAudio();

  if (shouldPlay) {
    clearFade();
    const dest = targetVolume();
    if (a.paused) {
      a.volume = 0;
      a.play()
        .then(() => {
          if (enabled && pauseReasons.size === 0) {
            fadeTo(targetVolume(), 550);
          } else {
            a.pause();
          }
        })
        .catch(() => {
          attachGestureRetry();
        });
    } else {
      fadeTo(dest, 350);
    }
  } else if (!a.paused) {
    // Pause in place WITHOUT resetting currentTime so it resumes right where it left off
    fadeTo(0, 280, () => {
      if (pauseReasons.size > 0 || !enabled) {
        a.pause();
      }
    });
  }
}

function onFirstGesture() {
  gestureAttached = false;
  if (enabled && pauseReasons.size === 0) {
    syncPlayback();
  }
}

function attachGestureRetry() {
  if (gestureAttached) return;
  gestureAttached = true;
  window.addEventListener('pointerdown', onFirstGesture, { once: true });
  window.addEventListener('keydown', onFirstGesture, { once: true });
}

export function enableMovieAmbient(): void {
  enabled = true;
  currentEffVol = getEffectiveMusicVolume();
  if (!unsubVolume) {
    unsubVolume = subscribeGlobalMusicVolume((eff) => {
      currentEffVol = eff;
      if (enabled && pauseReasons.size === 0 && audioEl && !audioEl.paused) {
        clearFade();
        audioEl.volume = targetVolume();
      }
    });
  }
  attachGestureRetry();
  syncPlayback();
}

export function disableMovieAmbient(): void {
  enabled = false;
  pauseReasons.clear();
  clearFade();
  if (audioEl) {
    audioEl.pause();
    audioEl.currentTime = 0;
    audioEl.volume = 0;
  }
  if (unsubVolume) {
    unsubVolume();
    unsubVolume = null;
  }
  if (gestureAttached) {
    window.removeEventListener('pointerdown', onFirstGesture);
    window.removeEventListener('keydown', onFirstGesture);
    gestureAttached = false;
  }
}

export function pushAmbientPause(reason: string): void {
  if (!reason) return;
  pauseReasons.add(reason);
  syncPlayback();
}

export function popAmbientPause(reason: string): void {
  if (!reason) return;
  pauseReasons.delete(reason);
  syncPlayback();
}
