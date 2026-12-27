type VolumeListener = (effectiveVolume: number, volume: number, muted: boolean) => void;

let currentVolume = 0.45;
let currentMuted = false;
const listeners = new Set<VolumeListener>();

export function getEffectiveMusicVolume(): number {
  return currentMuted ? 0 : currentVolume;
}

export function setGlobalMusicVolumeState(volume: number, muted: boolean) {
  currentVolume = Math.max(0, Math.min(1, volume));
  currentMuted = muted;
  const eff = getEffectiveMusicVolume();
  listeners.forEach((fn) => fn(eff, currentVolume, currentMuted));
}

export function subscribeGlobalMusicVolume(fn: VolumeListener): () => void {
  listeners.add(fn);
  fn(getEffectiveMusicVolume(), currentVolume, currentMuted);
  return () => {
    listeners.delete(fn);
  };
}
