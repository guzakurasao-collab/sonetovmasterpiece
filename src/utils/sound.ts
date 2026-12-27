import { getEffectiveMusicVolume, subscribeGlobalMusicVolume } from './volumeBus';

let audioCtx: AudioContext | null = null;

function getAudioContext(): AudioContext | null {
  if (typeof window === 'undefined') return null;
  if (!audioCtx) {
    const AudioContextClass = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    if (!AudioContextClass) return null;
    audioCtx = new AudioContextClass();
  }
  if (audioCtx.state === 'suspended') {
    audioCtx.resume().catch(() => {});
  }
  return audioCtx;
}

function playTone(
  frequency: number,
  durationMs: number,
  type: OscillatorType = 'triangle',
  volume = 0.06,
  endFrequency?: number,
) {
  const ctx = getAudioContext();
  if (!ctx) return;

  const now = ctx.currentTime;
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();

  osc.type = type;
  osc.frequency.setValueAtTime(frequency, now);
  if (endFrequency !== undefined) {
    osc.frequency.exponentialRampToValueAtTime(Math.max(20, endFrequency), now + durationMs / 1000);
  }

  gain.gain.setValueAtTime(0.0001, now);
  gain.gain.linearRampToValueAtTime(volume, now + 0.012);
  gain.gain.exponentialRampToValueAtTime(0.0001, now + durationMs / 1000);

  osc.connect(gain);
  gain.connect(ctx.destination);

  osc.start(now);
  osc.stop(now + durationMs / 1000 + 0.02);
}

export function playSelectSound(muted: boolean) {
  if (muted) return;
  playTone(320, 90, 'triangle', 0.055, 520);
}

export function playConfirmSound(muted: boolean) {
  if (muted) return;
  playTone(392, 110, 'triangle', 0.055, 494);
  setTimeout(() => {
    playTone(587.33, 170, 'triangle', 0.05, 659.25);
  }, 75);
}

export function playBackSound(muted: boolean) {
  if (muted) return;
  playTone(280, 80, 'sine', 0.04, 190);
}

export function playLightBeep(muted: boolean, index: number) {
  if (muted) return;
  const baseFreq = 580 + index * 22;
  playTone(baseFreq, 170, 'square', 0.042);
}

export function playLightsOutSound(muted: boolean) {
  if (muted) return;
  playTone(880, 260, 'triangle', 0.065, 1175);
  playTone(110, 320, 'sawtooth', 0.055, 240);
}

export function playLapChime(muted: boolean) {
  if (muted) return;
  playTone(523.25, 110, 'triangle', 0.05);
  setTimeout(() => playTone(659.25, 140, 'triangle', 0.05), 85);
}

export function playFinishFanfare(muted: boolean, won: boolean) {
  if (muted) return;
  const notes = won ? [523.25, 659.25, 783.99, 1046.5] : [392, 440, 349.23];
  notes.forEach((freq, i) => {
    setTimeout(() => playTone(freq, 220, 'triangle', 0.06), i * 110);
  });
}

export function playPickupSound(muted: boolean, driverId: 'kimi' | 'max') {
  if (muted) return;
  if (driverId === 'max') {
    // Crisp energetic Red Bull can pop & power chime
    playTone(520, 75, 'triangle', 0.065, 880);
    setTimeout(() => playTone(784, 130, 'triangle', 0.06, 1175), 55);
  } else {
    // Sleek harmonic Mercedes silver star chime
    playTone(587.33, 95, 'sine', 0.065, 880);
    setTimeout(() => playTone(987.77, 150, 'triangle', 0.055, 1318.5), 60);
  }
}

export function playJumpSound(muted: boolean) {
  if (muted) return;
  playTone(230, 120, 'triangle', 0.055, 510);
}

export function playTrapSound(muted: boolean) {
  if (muted) return;
  playTone(170, 95, 'sawtooth', 0.045, 420);
}

export function playRageDeathSound(muted: boolean) {
  if (muted) return;
  // Classic cheeky descending fail horn (womp-womp)
  playTone(290, 170, 'sawtooth', 0.06, 235);
  setTimeout(() => playTone(225, 190, 'sawtooth', 0.065, 170), 150);
  setTimeout(() => playTone(165, 340, 'sawtooth', 0.075, 88), 310);
}

export function playLevelClearSound(muted: boolean) {
  if (muted) return;
  const notes = [440, 554.37, 659.25, 880];
  notes.forEach((f, i) => {
    setTimeout(() => playTone(f, 160, 'triangle', 0.055), i * 80);
  });
}

export function playCanTapSound(muted: boolean, step: number) {
  if (muted) return;
  const pitch = 680 + step * 95;
  playTone(pitch, 65, 'square', 0.04, pitch * 1.18);
  playTone(220 + step * 25, 50, 'triangle', 0.045, 160);
}

export function playCanOpenPopSound(muted: boolean) {
  if (muted) return;
  const ctx = getAudioContext();
  if (!ctx) return;

  const now = ctx.currentTime;
  // Crisp metallic tab snap
  playTone(980, 55, 'triangle', 0.08, 1650);
  setTimeout(() => playTone(1420, 75, 'sine', 0.055, 620), 28);

  // Fizzy soda carbonation hiss (bandpass-filtered white noise)
  const duration = 0.72;
  const sampleCount = Math.floor(ctx.sampleRate * duration);
  const buffer = ctx.createBuffer(1, sampleCount, ctx.sampleRate);
  const data = buffer.getChannelData(0);
  for (let i = 0; i < sampleCount; i++) {
    data[i] = Math.random() * 2 - 1;
  }

  const noise = ctx.createBufferSource();
  noise.buffer = buffer;

  const filter = ctx.createBiquadFilter();
  filter.type = 'bandpass';
  filter.frequency.setValueAtTime(4200, now);
  filter.frequency.exponentialRampToValueAtTime(2200, now + duration);
  filter.Q.setValueAtTime(0.9, now);

  const gain = ctx.createGain();
  gain.gain.setValueAtTime(0.001, now);
  gain.gain.linearRampToValueAtTime(0.11, now + 0.03);
  gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);

  noise.connect(filter);
  filter.connect(gain);
  gain.connect(ctx.destination);

  noise.start(now + 0.03);
  noise.stop(now + duration + 0.05);
}

function createSoftSaturationCurve(amount = 2.6): Float32Array<ArrayBuffer> {
  const samples = 512;
  const curve = new Float32Array(new ArrayBuffer(samples * 4));
  const norm = Math.tanh(amount);
  for (let i = 0; i < samples; i++) {
    const x = (i * 2) / samples - 1;
    curve[i] = Math.tanh(x * amount) / norm;
  }
  return curve;
}

function createNoiseBuffer(ctx: AudioContext, seconds = 2): AudioBuffer {
  const length = Math.floor(ctx.sampleRate * seconds);
  const buffer = ctx.createBuffer(1, length, ctx.sampleRate);
  const data = buffer.getChannelData(0);
  let last = 0;
  for (let i = 0; i < length; i++) {
    const white = Math.random() * 2 - 1;
    // Slight pink/warm tilt so exhaust air rush sounds silky, never harsh
    last = (last + 0.045 * white) / 1.045;
    data[i] = white * 0.45 + last * 1.4;
  }
  return buffer;
}

export class RaceEngineAudio {
  private oscMain: OscillatorNode | null = null;
  private oscHarm2: OscillatorNode | null = null;
  private oscFifth: OscillatorNode | null = null;
  private oscSub: OscillatorNode | null = null;
  private oscTurbo: OscillatorNode | null = null;
  private noiseSource: AudioBufferSourceNode | null = null;

  private shaper: WaveShaperNode | null = null;
  private bodyFilter: BiquadFilterNode | null = null;
  private formantFilter: BiquadFilterNode | null = null;
  private noiseFilter: BiquadFilterNode | null = null;

  private harm2Gain: GainNode | null = null;
  private fifthGain: GainNode | null = null;
  private subGain: GainNode | null = null;
  private turboGain: GainNode | null = null;
  private formantGain: GainNode | null = null;
  private noiseGain: GainNode | null = null;
  private masterGain: GainNode | null = null;

  private active = false;
  private lastGear = 1;
  private lastShiftAt = 0;

  start(muted: boolean) {
    if (this.active || muted) return;
    const ctx = getAudioContext();
    if (!ctx) return;

    const now = ctx.currentTime;

    // Multi-cylinder harmonic oscillators (modern F1 V6-turbo + classic V10 scream)
    const oscMain = ctx.createOscillator();
    oscMain.type = 'sawtooth';
    oscMain.frequency.setValueAtTime(118, now);

    const oscHarm2 = ctx.createOscillator();
    oscHarm2.type = 'sawtooth';
    oscHarm2.detune.setValueAtTime(4, now);
    oscHarm2.frequency.setValueAtTime(236, now);

    const oscFifth = ctx.createOscillator();
    oscFifth.type = 'triangle';
    oscFifth.detune.setValueAtTime(-5, now);
    oscFifth.frequency.setValueAtTime(177, now);

    const oscSub = ctx.createOscillator();
    oscSub.type = 'triangle';
    oscSub.frequency.setValueAtTime(59, now);

    // Subtle ERS / turbo-hybrid whistle
    const oscTurbo = ctx.createOscillator();
    oscTurbo.type = 'sine';
    oscTurbo.frequency.setValueAtTime(1650, now);

    // Soft analog exhaust saturation
    const shaper = ctx.createWaveShaper();
    shaper.curve = createSoftSaturationCurve(2.4);
    shaper.oversample = '2x';

    // Mixer gains for each harmonic voice
    const mainGain = ctx.createGain();
    mainGain.gain.setValueAtTime(0.46, now);

    const harm2Gain = ctx.createGain();
    harm2Gain.gain.setValueAtTime(0.22, now);

    const fifthGain = ctx.createGain();
    fifthGain.gain.setValueAtTime(0.24, now);

    const subGain = ctx.createGain();
    subGain.gain.setValueAtTime(0.42, now);

    const turboGain = ctx.createGain();
    turboGain.gain.setValueAtTime(0.002, now);

    // Parallel warm body lowpass + resonant exhaust formant bandpass
    const bodyFilter = ctx.createBiquadFilter();
    bodyFilter.type = 'lowpass';
    bodyFilter.frequency.setValueAtTime(880, now);
    bodyFilter.Q.setValueAtTime(1.8, now);

    const formantFilter = ctx.createBiquadFilter();
    formantFilter.type = 'bandpass';
    formantFilter.frequency.setValueAtTime(1100, now);
    formantFilter.Q.setValueAtTime(2.6, now);

    const formantGain = ctx.createGain();
    formantGain.gain.setValueAtTime(0.55, now);

    // Looping warm exhaust/air rush noise
    const noiseSource = ctx.createBufferSource();
    noiseSource.buffer = createNoiseBuffer(ctx, 2.2);
    noiseSource.loop = true;

    const noiseFilter = ctx.createBiquadFilter();
    noiseFilter.type = 'bandpass';
    noiseFilter.frequency.setValueAtTime(900, now);
    noiseFilter.Q.setValueAtTime(0.85, now);

    const noiseGain = ctx.createGain();
    noiseGain.gain.setValueAtTime(0.04, now);

    // Master engine bus kept well-balanced under racing music
    const masterGain = ctx.createGain();
    masterGain.gain.setValueAtTime(0.0001, now);
    masterGain.gain.linearRampToValueAtTime(0.022, now + 0.22);

    // Wire cylinder stack -> soft overdrive -> body & formant filters -> master
    oscMain.connect(mainGain);
    oscHarm2.connect(harm2Gain);
    oscFifth.connect(fifthGain);
    oscSub.connect(subGain);

    mainGain.connect(shaper);
    harm2Gain.connect(shaper);
    fifthGain.connect(shaper);
    subGain.connect(shaper);

    shaper.connect(bodyFilter);
    shaper.connect(formantFilter);

    bodyFilter.connect(masterGain);
    formantFilter.connect(formantGain);
    formantGain.connect(masterGain);

    // Turbo & air rush bypass shaper so they stay silky and crisp
    oscTurbo.connect(turboGain);
    turboGain.connect(masterGain);

    noiseSource.connect(noiseFilter);
    noiseFilter.connect(noiseGain);
    noiseGain.connect(masterGain);

    masterGain.connect(ctx.destination);

    oscMain.start(now);
    oscHarm2.start(now);
    oscFifth.start(now);
    oscSub.start(now);
    oscTurbo.start(now);
    noiseSource.start(now);

    this.oscMain = oscMain;
    this.oscHarm2 = oscHarm2;
    this.oscFifth = oscFifth;
    this.oscSub = oscSub;
    this.oscTurbo = oscTurbo;
    this.noiseSource = noiseSource;
    this.shaper = shaper;
    this.bodyFilter = bodyFilter;
    this.formantFilter = formantFilter;
    this.noiseFilter = noiseFilter;
    this.harm2Gain = harm2Gain;
    this.fifthGain = fifthGain;
    this.subGain = subGain;
    this.turboGain = turboGain;
    this.formantGain = formantGain;
    this.noiseGain = noiseGain;
    this.masterGain = masterGain;
    this.lastGear = 1;
    this.lastShiftAt = now;
    this.active = true;
  }

  private playShiftPop(ctx: AudioContext) {
    const now = ctx.currentTime;
    // Brief ignition-cut dip on masterGain for authentic F1 seamless-shift crack
    if (this.masterGain) {
      const cur = Math.max(0.008, this.masterGain.gain.value);
      this.masterGain.gain.cancelScheduledValues(now);
      this.masterGain.gain.setValueAtTime(cur, now);
      this.masterGain.gain.linearRampToValueAtTime(cur * 0.42, now + 0.018);
      this.masterGain.gain.linearRampToValueAtTime(cur * 1.12, now + 0.055);
      this.masterGain.gain.setTargetAtTime(cur, now + 0.07, 0.06);
    }

    // Subtle crisp exhaust bark pop
    const popOsc = ctx.createOscillator();
    const popGain = ctx.createGain();
    popOsc.type = 'triangle';
    popOsc.frequency.setValueAtTime(145, now);
    popOsc.frequency.exponentialRampToValueAtTime(52, now + 0.065);
    popGain.gain.setValueAtTime(0.022, now);
    popGain.gain.exponentialRampToValueAtTime(0.0001, now + 0.07);
    popOsc.connect(popGain);
    popGain.connect(ctx.destination);
    popOsc.start(now);
    popOsc.stop(now + 0.08);
  }

  update(speedRatio: number, boosting: boolean, muted: boolean) {
    if (muted) {
      this.stop();
      return;
    }
    if (!this.active) {
      this.start(false);
    }
    const ctx = getAudioContext();
    if (
      !ctx ||
      !this.oscMain ||
      !this.oscHarm2 ||
      !this.oscFifth ||
      !this.oscSub ||
      !this.oscTurbo ||
      !this.bodyFilter ||
      !this.formantFilter ||
      !this.noiseFilter ||
      !this.harm2Gain ||
      !this.fifthGain ||
      !this.subGain ||
      !this.turboGain ||
      !this.formantGain ||
      !this.noiseGain ||
      !this.masterGain
    ) {
      return;
    }

    const now = ctx.currentTime;
    const s = Math.max(0, Math.min(1.28, speedRatio));

    // Realistic 8-speed F1 gear curve with soaring RPM climb in every gear
    const gearThresholds = [0, 0.14, 0.27, 0.4, 0.53, 0.67, 0.81, 0.94, 1.3];
    let gear = 1;
    for (let g = 1; g <= 8; g++) {
      if (s >= gearThresholds[g - 1]) {
        gear = g;
      }
    }

    const lo = gearThresholds[gear - 1];
    const hi = gearThresholds[gear];
    const gearProg = Math.max(0, Math.min(1, (s - lo) / Math.max(0.06, hi - lo)));

    // Fire crisp upshift ignition-cut pop when climbing gears at speed
    if (gear > this.lastGear && s > 0.16 && now - this.lastShiftAt > 0.18) {
      this.playShiftPop(ctx);
      this.lastShiftAt = now;
    }
    this.lastGear = gear;

    // Normalized RPM (0.28 idle -> 1.0 redline) with subtle gear-by-gear pitch progression
    const rpm = Math.min(
      1.18,
      (s < 0.04 ? 0.18 + s * 2.5 : 0.42 + gearProg * 0.54 + (gear - 1) * 0.022) +
        (boosting ? 0.14 : 0),
    );

    // Classic screaming F1 pitch band (low rumble ~115 Hz up to thrilling ~520 Hz fundamental -> 1040 Hz 2nd harmonic)
    const baseFreq = 112 + rpm * 335 + (boosting ? 48 : 0);

    this.oscMain.frequency.setTargetAtTime(baseFreq, now, 0.032);
    this.oscHarm2.frequency.setTargetAtTime(baseFreq * 2.0, now, 0.032);
    this.oscFifth.frequency.setTargetAtTime(baseFreq * 1.5, now, 0.032);
    this.oscSub.frequency.setTargetAtTime(baseFreq * 0.5, now, 0.036);

    // Rising high-tech turbo/ERS whine
    this.oscTurbo.frequency.setTargetAtTime(1550 + rpm * 2400 + (boosting ? 650 : 0), now, 0.05);
    this.turboGain.gain.setTargetAtTime(
      0.004 + rpm * 0.02 + (boosting ? 0.022 : 0),
      now,
      0.05,
    );

    // Open up harmonics at high revs so low speed is warm and top speed screams
    this.harm2Gain.gain.setTargetAtTime(0.18 + rpm * 0.28 + (boosting ? 0.08 : 0), now, 0.045);
    this.fifthGain.gain.setTargetAtTime(0.18 + rpm * 0.18, now, 0.045);
    this.subGain.gain.setTargetAtTime(0.46 - Math.min(0.2, rpm * 0.16), now, 0.045);

    // Sweeping resonant exhaust formant gives the iconic motorsport scream
    this.bodyFilter.frequency.setTargetAtTime(720 + rpm * 2650 + (boosting ? 750 : 0), now, 0.045);
    this.formantFilter.frequency.setTargetAtTime(
      950 + rpm * 1950 + (boosting ? 420 : 0),
      now,
      0.045,
    );
    this.formantGain.gain.setTargetAtTime(0.42 + rpm * 0.42 + (boosting ? 0.16 : 0), now, 0.05);

    // Aerodynamic air rush & exhaust hiss
    this.noiseFilter.frequency.setTargetAtTime(650 + s * 2200 + (boosting ? 900 : 0), now, 0.06);
    this.noiseGain.gain.setTargetAtTime(0.02 + s * 0.13 + (boosting ? 0.06 : 0), now, 0.05);

    // Master level carefully balanced so racing music stays clear and crisp
    if (now - this.lastShiftAt > 0.08) {
      const targetMaster = 0.017 + rpm * 0.028 + (boosting ? 0.01 : 0);
      this.masterGain.gain.setTargetAtTime(targetMaster, now, 0.05);
    }
  }

  stop() {
    if (!this.active) return;
    const nodes: (OscillatorNode | AudioBufferSourceNode | null)[] = [
      this.oscMain,
      this.oscHarm2,
      this.oscFifth,
      this.oscSub,
      this.oscTurbo,
      this.noiseSource,
    ];
    for (const node of nodes) {
      try {
        node?.stop();
      } catch {
        // Ignore already stopped nodes
      }
      node?.disconnect();
    }
    this.shaper?.disconnect();
    this.bodyFilter?.disconnect();
    this.formantFilter?.disconnect();
    this.noiseFilter?.disconnect();
    this.harm2Gain?.disconnect();
    this.fifthGain?.disconnect();
    this.subGain?.disconnect();
    this.turboGain?.disconnect();
    this.formantGain?.disconnect();
    this.noiseGain?.disconnect();
    this.masterGain?.disconnect();

    this.oscMain = null;
    this.oscHarm2 = null;
    this.oscFifth = null;
    this.oscSub = null;
    this.oscTurbo = null;
    this.noiseSource = null;
    this.shaper = null;
    this.bodyFilter = null;
    this.formantFilter = null;
    this.noiseFilter = null;
    this.harm2Gain = null;
    this.fifthGain = null;
    this.subGain = null;
    this.turboGain = null;
    this.formantGain = null;
    this.noiseGain = null;
    this.masterGain = null;
    this.active = false;
  }
}

/**
 * Crisp modern chat / messenger notification sound scaled by the global volume bus.
 * Pass outgoing=true for a softer "sent" pop, outgoing=false for a brighter "received" ping.
 */
export function playMessagePopSound(outgoing = false) {
  const effVol = getEffectiveMusicVolume();
  if (effVol <= 0.001) return;
  const ctx = getAudioContext();
  if (!ctx) return;

  const scale = Math.min(1.15, Math.max(0.25, effVol / 0.45));
  const now = ctx.currentTime;

  if (outgoing) {
    // Soft tactile sent "bloop"
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(520, now);
    osc.frequency.exponentialRampToValueAtTime(980, now + 0.068);
    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.linearRampToValueAtTime(0.075 * scale, now + 0.01);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.095);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + 0.11);
  } else {
    // Classic bright two-note incoming message chime
    const o1 = ctx.createOscillator();
    const g1 = ctx.createGain();
    o1.type = 'sine';
    o1.frequency.setValueAtTime(784, now);
    o1.frequency.exponentialRampToValueAtTime(1046.5, now + 0.045);
    g1.gain.setValueAtTime(0.0001, now);
    g1.gain.linearRampToValueAtTime(0.08 * scale, now + 0.008);
    g1.gain.exponentialRampToValueAtTime(0.0001, now + 0.12);
    o1.connect(g1);
    g1.connect(ctx.destination);
    o1.start(now);
    o1.stop(now + 0.13);

    const o2 = ctx.createOscillator();
    const g2 = ctx.createGain();
    o2.type = 'triangle';
    o2.frequency.setValueAtTime(1318.5, now + 0.055);
    g2.gain.setValueAtTime(0.0001, now + 0.055);
    g2.gain.linearRampToValueAtTime(0.065 * scale, now + 0.065);
    g2.gain.exponentialRampToValueAtTime(0.0001, now + 0.24);
    o2.connect(g2);
    g2.connect(ctx.destination);
    o2.start(now + 0.055);
    o2.stop(now + 0.26);
  }
}

/**
 * Vintage film projector / celluloid tape loading sound loop.
 * Returns a stop() function to clean up timers, listeners, and audio nodes.
 */
export function startFilmReelAudio(): () => void {
  const ctx = getAudioContext();
  if (!ctx) return () => {};

  const now = ctx.currentTime;
  const master = ctx.createGain();
  master.gain.setValueAtTime(0.0001, now);
  master.connect(ctx.destination);

  const computeGain = (eff: number) => Math.max(0.0001, Math.min(0.42, eff * 0.48));
  master.gain.linearRampToValueAtTime(computeGain(getEffectiveMusicVolume()), now + 0.25);

  const unsub = subscribeGlobalMusicVolume((eff) => {
    try {
      const t = ctx.currentTime;
      master.gain.cancelScheduledValues(t);
      master.gain.setTargetAtTime(computeGain(eff), t, 0.05);
    } catch {
      // Ignore if context closed
    }
  });

  // 1) Warm projector motor hum
  const motorOsc = ctx.createOscillator();
  motorOsc.type = 'triangle';
  motorOsc.frequency.setValueAtTime(52, now);
  motorOsc.frequency.linearRampToValueAtTime(64, now + 1.2);
  const motorGain = ctx.createGain();
  motorGain.gain.setValueAtTime(0.22, now);
  motorOsc.connect(motorGain);
  motorGain.connect(master);
  motorOsc.start(now);

  // 2) Subtle celluloid tape hiss / running friction
  const noiseSrc = ctx.createBufferSource();
  noiseSrc.buffer = createNoiseBuffer(ctx, 2.0);
  noiseSrc.loop = true;
  const tapeFilter = ctx.createBiquadFilter();
  tapeFilter.type = 'bandpass';
  tapeFilter.frequency.setValueAtTime(2100, now);
  tapeFilter.Q.setValueAtTime(1.1, now);
  const tapeGain = ctx.createGain();
  tapeGain.gain.setValueAtTime(0.26, now);
  noiseSrc.connect(tapeFilter);
  tapeFilter.connect(tapeGain);
  tapeGain.connect(master);
  noiseSrc.start(now);

  // 3) Crisp mechanical sprocket clicks (classic projector rattle ~18-22 fps)
  let stopped = false;
  let tickTimer: number | null = null;
  const startedMs = performance.now();

  const triggerSprocketClick = () => {
    if (stopped) return;
    const t = ctx.currentTime;
    const clickOsc = ctx.createOscillator();
    const clickGain = ctx.createGain();
    clickOsc.type = 'square';
    const base = 950 + Math.random() * 480;
    clickOsc.frequency.setValueAtTime(base, t);
    clickOsc.frequency.exponentialRampToValueAtTime(240, t + 0.014);
    clickGain.gain.setValueAtTime(0.0001, t);
    clickGain.gain.linearRampToValueAtTime(0.16, t + 0.002);
    clickGain.gain.exponentialRampToValueAtTime(0.0001, t + 0.016);

    const clickFilter = ctx.createBiquadFilter();
    clickFilter.type = 'bandpass';
    clickFilter.frequency.setValueAtTime(1850, t);
    clickFilter.Q.setValueAtTime(1.5, t);

    clickOsc.connect(clickFilter);
    clickFilter.connect(clickGain);
    clickGain.connect(master);
    clickOsc.start(t);
    clickOsc.stop(t + 0.02);

    // Subtle reel speed-up during the first 1.2s, steady afterward
    const elapsedSec = (performance.now() - startedMs) / 1000;
    const nextDelayMs =
      elapsedSec < 1.2 ? Math.max(46, 86 - elapsedSec * 33) : 45 + Math.random() * 8;
    tickTimer = window.setTimeout(triggerSprocketClick, nextDelayMs);
  };
  triggerSprocketClick();

  return () => {
    if (stopped) return;
    stopped = true;
    unsub();
    if (tickTimer !== null) window.clearTimeout(tickTimer);
    try {
      const t = ctx.currentTime;
      master.gain.cancelScheduledValues(t);
      master.gain.setTargetAtTime(0.0001, t, 0.08);
      window.setTimeout(() => {
        try {
          motorOsc.stop();
          noiseSrc.stop();
        } catch {
          // Ignore already stopped
        }
        motorOsc.disconnect();
        motorGain.disconnect();
        noiseSrc.disconnect();
        tapeFilter.disconnect();
        tapeGain.disconnect();
        master.disconnect();
      }, 320);
    } catch {
      // Ignore cleanup errors
    }
  };
}

/**
 * Synthesized New Year fireworks soundscape (launch whoosh + deep boom + sparkling crackle).
 * Synced live to the global volume bus and returns a stop() cleanup function.
 */
export function startFireworksAudio(): () => void {
  const ctx = getAudioContext();
  if (!ctx) return () => {};

  const now = ctx.currentTime;
  const master = ctx.createGain();
  master.gain.setValueAtTime(0.0001, now);
  master.connect(ctx.destination);

  const computeGain = (eff: number) => Math.max(0.0001, Math.min(0.88, eff * 0.98));
  master.gain.linearRampToValueAtTime(computeGain(getEffectiveMusicVolume()), now + 0.25);

  const unsub = subscribeGlobalMusicVolume((eff) => {
    try {
      const t = ctx.currentTime;
      master.gain.cancelScheduledValues(t);
      master.gain.setTargetAtTime(computeGain(eff), t, 0.06);
    } catch {
      // Ignore if context closed
    }
  });

  const noiseBuf = createNoiseBuffer(ctx, 1.5);
  let stopped = false;
  const timers: number[] = [];

  const schedule = (fn: () => void, ms: number) => {
    const id = window.setTimeout(() => {
      if (!stopped) fn();
    }, ms);
    timers.push(id);
  };

  const triggerBurst = (big = false) => {
    if (stopped) return;
    const t = ctx.currentTime;

    // 1) Low muffled sky boom
    const boomOsc = ctx.createOscillator();
    const boomGain = ctx.createGain();
    boomOsc.type = 'sine';
    const startFreq = big ? 115 + Math.random() * 25 : 135 + Math.random() * 35;
    boomOsc.frequency.setValueAtTime(startFreq, t);
    boomOsc.frequency.exponentialRampToValueAtTime(34, t + (big ? 0.48 : 0.32));
    boomGain.gain.setValueAtTime(0.0001, t);
    boomGain.gain.linearRampToValueAtTime(big ? 0.78 : 0.54, t + 0.012);
    boomGain.gain.exponentialRampToValueAtTime(0.0001, t + (big ? 0.58 : 0.4));
    boomOsc.connect(boomGain);
    boomGain.connect(master);
    boomOsc.start(t);
    boomOsc.stop(t + 0.62);

    // 2) Crisp burst pop (filtered noise)
    const burst = ctx.createBufferSource();
    burst.buffer = noiseBuf;
    const bp = ctx.createBiquadFilter();
    bp.type = 'bandpass';
    bp.frequency.setValueAtTime(big ? 920 : 1250, t);
    bp.Q.setValueAtTime(0.75, t);
    const bGain = ctx.createGain();
    bGain.gain.setValueAtTime(0.0001, t);
    bGain.gain.linearRampToValueAtTime(big ? 0.62 : 0.44, t + 0.008);
    bGain.gain.exponentialRampToValueAtTime(0.0001, t + (big ? 0.62 : 0.42));
    burst.connect(bp);
    bp.connect(bGain);
    bGain.connect(master);
    burst.start(t);
    burst.stop(t + 0.65);

    // 3) Shimmering crackle pops
    const crackleCount = big ? 9 : 5;
    for (let i = 0; i < crackleCount; i++) {
      const delay = 0.08 + Math.random() * 0.46;
      const cSrc = ctx.createBufferSource();
      cSrc.buffer = noiseBuf;
      const hp = ctx.createBiquadFilter();
      hp.type = 'highpass';
      hp.frequency.setValueAtTime(2600 + Math.random() * 1800, t + delay);
      const cGain = ctx.createGain();
      cGain.gain.setValueAtTime(0.0001, t + delay);
      cGain.gain.linearRampToValueAtTime(0.15 + Math.random() * 0.11, t + delay + 0.005);
      cGain.gain.exponentialRampToValueAtTime(0.0001, t + delay + 0.08);
      cSrc.connect(hp);
      hp.connect(cGain);
      cGain.connect(master);
      cSrc.start(t + delay);
      cSrc.stop(t + delay + 0.095);
    }
  };

  const launchLoop = () => {
    if (stopped) return;
    const t = ctx.currentTime;

    // Rising whistle / whoosh
    const whoosh = ctx.createBufferSource();
    whoosh.buffer = noiseBuf;
    const wf = ctx.createBiquadFilter();
    wf.type = 'bandpass';
    wf.frequency.setValueAtTime(480, t);
    wf.frequency.exponentialRampToValueAtTime(2400, t + 0.36);
    wf.Q.setValueAtTime(2.4, t);
    const wg = ctx.createGain();
    wg.gain.setValueAtTime(0.0001, t);
    wg.gain.linearRampToValueAtTime(0.2, t + 0.08);
    wg.gain.exponentialRampToValueAtTime(0.0001, t + 0.38);
    whoosh.connect(wf);
    wf.connect(wg);
    wg.connect(master);
    whoosh.start(t);
    whoosh.stop(t + 0.4);

    const big = Math.random() > 0.3;
    schedule(() => triggerBurst(big), 340 + Math.random() * 140);
    if (Math.random() > 0.42) {
      schedule(() => triggerBurst(false), 620 + Math.random() * 240);
    }

    schedule(launchLoop, 850 + Math.random() * 800);
  };

  // Immediate dramatic opening bursts so finale pops loudly right away
  triggerBurst(true);
  schedule(() => triggerBurst(false), 260);
  schedule(launchLoop, 580);

  return () => {
    if (stopped) return;
    stopped = true;
    unsub();
    for (const id of timers) window.clearTimeout(id);
    try {
      const t = ctx.currentTime;
      master.gain.cancelScheduledValues(t);
      master.gain.setTargetAtTime(0.0001, t, 0.12);
      window.setTimeout(() => {
        master.disconnect();
      }, 420);
    } catch {
      // Ignore cleanup errors
    }
  };
}

/**
 * Soft realistic kiss ("mwah") sound effect synced to the global volume bus.
 */
export function playKissSound() {
  const effVol = getEffectiveMusicVolume();
  if (effVol <= 0.001) return;
  const ctx = getAudioContext();
  if (!ctx) return;

  const scale = Math.min(1.4, Math.max(0.35, effVol / 0.45));
  const now = ctx.currentTime;
  const noiseBuf = createNoiseBuffer(ctx, 0.35);

  // 1) Initial soft lip-smack pop (short crisp bandpass noise burst)
  const smack = ctx.createBufferSource();
  smack.buffer = noiseBuf;
  const smackFilter = ctx.createBiquadFilter();
  smackFilter.type = 'bandpass';
  smackFilter.frequency.setValueAtTime(2200, now);
  smackFilter.frequency.exponentialRampToValueAtTime(3400, now + 0.045);
  smackFilter.Q.setValueAtTime(3.2, now);
  const smackGain = ctx.createGain();
  smackGain.gain.setValueAtTime(0.0001, now);
  smackGain.gain.linearRampToValueAtTime(0.18 * scale, now + 0.008);
  smackGain.gain.exponentialRampToValueAtTime(0.0001, now + 0.055);
  smack.connect(smackFilter);
  smackFilter.connect(smackGain);
  smackGain.connect(ctx.destination);
  smack.start(now);
  smack.stop(now + 0.065);

  // 2) Warm "mwah" lip-release tonal chirp
  const mwahOsc = ctx.createOscillator();
  const mwahGain = ctx.createGain();
  mwahOsc.type = 'sine';
  mwahOsc.frequency.setValueAtTime(260, now + 0.025);
  mwahOsc.frequency.exponentialRampToValueAtTime(590, now + 0.095);
  mwahOsc.frequency.exponentialRampToValueAtTime(295, now + 0.21);
  mwahGain.gain.setValueAtTime(0.0001, now + 0.025);
  mwahGain.gain.linearRampToValueAtTime(0.09 * scale, now + 0.055);
  mwahGain.gain.exponentialRampToValueAtTime(0.0001, now + 0.22);
  mwahOsc.connect(mwahGain);
  mwahGain.connect(ctx.destination);
  mwahOsc.start(now + 0.025);
  mwahOsc.stop(now + 0.24);

  // 3) Soft airy exhale trailing off after the smack
  const breath = ctx.createBufferSource();
  breath.buffer = noiseBuf;
  const breathFilter = ctx.createBiquadFilter();
  breathFilter.type = 'bandpass';
  breathFilter.frequency.setValueAtTime(1450, now + 0.05);
  breathFilter.frequency.exponentialRampToValueAtTime(720, now + 0.24);
  breathFilter.Q.setValueAtTime(1.4, now + 0.05);
  const breathGain = ctx.createGain();
  breathGain.gain.setValueAtTime(0.0001, now + 0.05);
  breathGain.gain.linearRampToValueAtTime(0.085 * scale, now + 0.09);
  breathGain.gain.exponentialRampToValueAtTime(0.0001, now + 0.25);
  breath.connect(breathFilter);
  breathFilter.connect(breathGain);
  breathGain.connect(ctx.destination);
  breath.start(now + 0.05);
  breath.stop(now + 0.27);
}
