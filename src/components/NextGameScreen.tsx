import { useEffect, useRef, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  KeyRound,
  Play,
  RotateCcw,
  Skull,
  Trophy,
  Volume2,
  VolumeX,
} from 'lucide-react';
import { DRIVERS, Driver, DriverId, Track } from '../data/gameData';
import { CharacterConfig } from '../data/characterData';
import { SimsAvatarSvg, SimsCatSvg } from './SimsAvatarSvg';
import { RAGE_LEVELS, RageLevelDef, WORLD_HEIGHT, WORLD_WIDTH } from '../data/rageLevels';
import {
  playConfirmSound,
  playJumpSound,
  playLevelClearSound,
  playRageDeathSound,
  playSelectSound,
  playTrapSound,
} from '../utils/sound';

export interface RaceSummary {
  position: 1 | 2;
  finishTimeMs: number;
  bestLapMs: number | null;
  totalLaps: number;
}

export type RageOutcome = 'sone' | 'grinder' | 'clean';

export interface RageCreatorCommand {
  seq: number;
  kind:
    | 'CHAR_SELECT'
    | 'LEVEL'
    | 'DEATH'
    | 'ULTIMATUM'
    | 'SONE_SLIDE'
    | 'VICTORY_GRINDER'
    | 'VICTORY_CLEAN';
  levelIdx?: number;
}

interface NextGameScreenProps {
  selectedDriver: Driver;
  selectedTrack: Track;
  characterConfig: CharacterConfig;
  playerName: string;
  summary: RaceSummary | null;
  muted: boolean;
  musicModalOpen: boolean;
  creatorCommand: RageCreatorCommand | null;
  onChangeCharacter: (id: DriverId) => void;
  onToggleMute: () => void;
  onOpenCreator: () => void;
  onReplayRace: () => void;
  onBackToTracks: () => void;
  onBackToDrivers: () => void;
  onGoToThirdGame: (outcome: RageOutcome) => void;
}

type RagePhase =
  | 'CHARACTER_SELECT'
  | 'PLAYING'
  | 'DEAD'
  | 'ULTIMATUM'
  | 'SONE_SLIDE'
  | 'LEVEL_CLEAR'
  | 'VICTORY';

interface RuntimePlatform {
  id: string;
  x: number;
  y: number;
  w: number;
  h: number;
  kind: 'solid' | 'collapse_on_trigger' | 'crumble_on_step';
  triggerX?: number;
  crumbleDelaySec: number;
  tone: 'stone' | 'warn';
  triggered: boolean;
  stepped: boolean;
  stepTimer: number;
  falling: boolean;
  vy: number;
  shakeTimer: number;
}

interface RuntimeSpike {
  id: string;
  x: number;
  y: number;
  baseY: number;
  w: number;
  h: number;
  direction: 'up' | 'down';
  hiddenUntilTrigger: boolean;
  triggerX?: number;
  slidesDown: boolean;
  active: boolean;
  extendProgress: number; // 0..1
  vy: number;
}

interface RuntimeSaw {
  id: string;
  x: number;
  y: number;
  radius: number;
  minX: number;
  maxX: number;
  speed: number;
  dir: number;
  angle: number;
  trollReverseX?: number;
  trolled: boolean;
}

interface RuntimeCrusher {
  id: string;
  x: number;
  y: number;
  w: number;
  h: number;
  triggerX: number;
  floorY: number;
  fallSpeed: number;
  triggered: boolean;
  landed: boolean;
  shakeTimer: number;
}

interface RuntimeDoor {
  x: number;
  y: number;
  w: number;
  h: number;
  trollSlideTriggerX?: number;
  trollTargetX?: number;
  trollSpeed: number;
  sliding: boolean;
  slidDone: boolean;
}

interface Particle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  life: number;
  maxLife: number;
  size: number;
  color: string;
}

interface PlayerState {
  x: number;
  y: number;
  w: number;
  h: number;
  vx: number;
  vy: number;
  facing: 1 | -1;
  onGround: boolean;
  coyoteTimer: number;
  jumpBufferTimer: number;
  runCycle: number;
  alive: boolean;
}

const GRAVITY = 1950;
const RUN_SPEED = 290;
const JUMP_VELOCITY = -685;
const MAX_FALL_SPEED = 980;
const DEATH_LOCKOUT_MS = 450;

function formatMs(ms: number): string {
  const totalSeconds = Math.max(0, ms / 1000);
  const minutes = Math.floor(totalSeconds / 60);
  const seconds = Math.floor(totalSeconds % 60);
  const hundredths = Math.floor((totalSeconds - Math.floor(totalSeconds)) * 100);
  return `${minutes}:${String(seconds).padStart(2, '0')}.${String(hundredths).padStart(2, '0')}`;
}

function rectsOverlap(
  ax: number,
  ay: number,
  aw: number,
  ah: number,
  bx: number,
  by: number,
  bw: number,
  bh: number,
): boolean {
  return ax < bx + bw && ax + aw > bx && ay < by + bh && ay + ah > by;
}

function StickmanPreview({ driver }: { driver: Driver }) {
  const isMax = driver.id === 'max';
  const stripe = isMax ? '#FACC15' : '#A8B5C7';
  const bodyColor = '#F4F5F7';

  return (
    <svg
      viewBox="0 0 120 140"
      className="w-28 h-32 mx-auto select-none"
      aria-hidden="true"
    >
      {/* Subtle ground shadow */}
      <ellipse cx="60" cy="126" rx="28" ry="6" fill="rgba(0,0,0,0.45)" />

      {/* Scarf / racing ribbon */}
      <path
        d="M54 62 Q34 58 24 72 Q36 68 54 68 Z"
        fill={driver.accentHex}
        opacity="0.92"
      />

      {/* Stick body */}
      <line
        x1="60"
        y1="62"
        x2="60"
        y2="98"
        stroke={bodyColor}
        strokeWidth="6"
        strokeLinecap="round"
      />

      {/* Arms in cheeky ready pose */}
      <path
        d="M60 72 L40 84 M60 72 L82 64"
        stroke={bodyColor}
        strokeWidth="5.5"
        strokeLinecap="round"
      />

      {/* Legs */}
      <path
        d="M60 98 L44 123 M60 98 L77 123"
        stroke={bodyColor}
        strokeWidth="6"
        strokeLinecap="round"
      />

      {/* Racing shoes */}
      <ellipse cx="41" cy="124" rx="7" ry="4" fill={driver.accentHex} />
      <ellipse cx="80" cy="124" rx="7" ry="4" fill={driver.accentHex} />

      {/* Helmet head */}
      <circle
        cx="60"
        cy="39"
        r="23"
        fill={driver.accentHex}
        stroke="#0E1014"
        strokeWidth="3"
      />
      {/* Helmet racing stripe */}
      <path d="M40 31 Q60 14 80 31" fill="none" stroke={stripe} strokeWidth="4.5" strokeLinecap="round" />
      {/* Visor */}
      <rect x="52" y="33" width="25" height="12" rx="5" fill="#101521" />
      <rect x="56" y="35" width="9" height="3" rx="1.5" fill="rgba(255,255,255,0.5)" />
      {/* Driver number badge on chest */}
      <rect x="49" y="72" width="22" height="15" rx="4" fill="#101319" stroke={driver.accentHex} strokeWidth="1.5" />
      <text
        x="60"
        y="83"
        textAnchor="middle"
        fill="#F4F5F7"
        fontSize="10"
        fontFamily="IBM Plex Mono, monospace"
        fontWeight="700"
      >
        #{driver.number}
      </text>
    </svg>
  );
}

function drawStickman(
  ctx: CanvasRenderingContext2D,
  player: PlayerState,
  driver: Driver,
) {
  const cx = player.x + player.w / 2;
  const footY = player.y + player.h;
  const isMax = driver.id === 'max';
  const stripeColor = isMax ? '#FACC15' : '#D2DBE8';
  const moving = Math.abs(player.vx) > 20 && player.onGround;
  const swing = moving ? Math.sin(player.runCycle * 15) * 9 : 0;
  const armSwing = moving ? Math.cos(player.runCycle * 15) * 8 : player.onGround ? 0 : -11;
  const bob = moving ? Math.abs(Math.sin(player.runCycle * 15)) * -2.5 : 0;

  ctx.save();
  ctx.translate(cx, footY + bob);
  ctx.scale(player.facing, 1);

  // Subtle fluttering racing ribbon behind helmet
  ctx.fillStyle = driver.accentHex;
  ctx.beginPath();
  ctx.moveTo(-4, -27);
  ctx.quadraticCurveTo(-17, -28 + swing * 0.35, -24, -22 + swing * 0.55);
  ctx.quadraticCurveTo(-15, -22 + swing * 0.35, -4, -22);
  ctx.closePath();
  ctx.fill();

  // Back leg
  ctx.strokeStyle = '#DCE2EC';
  ctx.lineWidth = 4.5;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(0, -14);
  ctx.lineTo(-swing - (player.onGround ? 0 : 4), -2);
  ctx.stroke();

  // Front leg
  ctx.strokeStyle = '#FFFFFF';
  ctx.beginPath();
  ctx.moveTo(0, -14);
  ctx.lineTo(swing + (player.onGround ? 0 : 6), -2);
  ctx.stroke();

  // Shoes
  ctx.fillStyle = driver.accentHex;
  ctx.beginPath();
  ctx.ellipse(-swing + 1 - (player.onGround ? 0 : 4), -1.5, 4.5, 2.5, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.beginPath();
  ctx.ellipse(swing + 2 + (player.onGround ? 0 : 6), -1.5, 4.5, 2.5, 0, 0, Math.PI * 2);
  ctx.fill();

  // Torso
  ctx.strokeStyle = '#FFFFFF';
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.moveTo(0, -28);
  ctx.lineTo(0, -13);
  ctx.stroke();

  // Chest team accent stripe
  ctx.fillStyle = driver.accentHex;
  ctx.fillRect(-3.5, -24, 7, 6);

  // Arms
  ctx.strokeStyle = '#FFFFFF';
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(0, -25);
  ctx.lineTo(-7 - armSwing * 0.65, -16 + (player.onGround ? 0 : -6));
  ctx.moveTo(0, -25);
  ctx.lineTo(8 + armSwing * 0.65, -17 + (player.onGround ? 0 : -8));
  ctx.stroke();

  // Racing helmet
  ctx.fillStyle = driver.accentHex;
  ctx.strokeStyle = '#0D1016';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.arc(0, -35, 11.5, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  // Helmet top racing stripe
  ctx.strokeStyle = stripeColor;
  ctx.lineWidth = 2.6;
  ctx.beginPath();
  ctx.arc(0, -35, 8.8, Math.PI * 1.15, Math.PI * 1.85);
  ctx.stroke();

  // Helmet visor
  ctx.fillStyle = '#0E131D';
  ctx.beginPath();
  ctx.roundRect(1.5, -39, 10.5, 6.5, 2.5);
  ctx.fill();

  // Wide panicked eyes inside visor while falling fast!
  if (player.vy > 340) {
    ctx.fillStyle = '#FFFFFF';
    ctx.beginPath();
    ctx.arc(5.5, -35.8, 2, 0, Math.PI * 2);
    ctx.arc(9.5, -35.8, 2, 0, Math.PI * 2);
    ctx.fill();
  } else {
    ctx.fillStyle = 'rgba(255,255,255,0.55)';
    ctx.fillRect(3.2, -37.8, 4, 1.8);
  }

  ctx.restore();
}

export function NextGameScreen({
  selectedDriver,
  selectedTrack,
  characterConfig,
  playerName,
  summary,
  muted,
  musicModalOpen,
  creatorCommand,
  onChangeCharacter,
  onToggleMute,
  onOpenCreator,
  onReplayRace,
  onBackToTracks,
  onBackToDrivers,
  onGoToThirdGame,
}: NextGameScreenProps) {
  const displayPlayerName = playerName.trim() || 'Tvoj lik';
  const [phase, setPhase] = useState<RagePhase>('CHARACTER_SELECT');
  const [levelIdx, setLevelIdx] = useState(0);
  const [totalDeaths, setTotalDeaths] = useState(0);
  const [levelDeaths, setLevelDeaths] = useState(0);
  const [retriedFromUltimatum, setRetriedFromUltimatum] = useState(false);
  const [deathCause, setDeathCause] = useState('Upao si u rupu!');
  const [canRetry, setCanRetry] = useState(false);

  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const avatarOverlayRef = useRef<HTMLDivElement | null>(null);
  const avatarSpriteRef = useRef<HTMLDivElement | null>(null);
  const catOverlayRef = useRef<HTMLDivElement | null>(null);
  const catSpriteRef = useRef<HTMLDivElement | null>(null);
  const catFollowRef = useRef({ x: 80, y: 400, facing: 1 as 1 | -1 });
  const phaseRef = useRef<RagePhase>('CHARACTER_SELECT');
  const driverRef = useRef<Driver>(selectedDriver);
  const mutedRef = useRef(muted);
  const musicOpenRef = useRef(musicModalOpen);
  const levelIdxRef = useRef(0);
  const levelDeathsRef = useRef(0);
  const retriedFromUltimatumRef = useRef(false);
  const retryUnlockTimerRef = useRef<number | null>(null);

  const keysRef = useRef({ left: false, right: false, jump: false });
  const playerRef = useRef<PlayerState | null>(null);
  const platformsRef = useRef<RuntimePlatform[]>([]);
  const spikesRef = useRef<RuntimeSpike[]>([]);
  const sawsRef = useRef<RuntimeSaw[]>([]);
  const crushersRef = useRef<RuntimeCrusher[]>([]);
  const doorRef = useRef<RuntimeDoor | null>(null);
  const particlesRef = useRef<Particle[]>([]);
  const screenShakeRef = useRef(0);
  const deathAtRef = useRef(0);

  const lastCreatorSeqRef = useRef<number>(-1);

  useEffect(() => {
    phaseRef.current = phase;
  }, [phase]);

  useEffect(() => {
    driverRef.current = selectedDriver;
  }, [selectedDriver]);

  useEffect(() => {
    mutedRef.current = muted;
  }, [muted]);

  useEffect(() => {
    musicOpenRef.current = musicModalOpen;
  }, [musicModalOpen]);

  useEffect(() => {
    levelIdxRef.current = levelIdx;
  }, [levelIdx]);

  function loadLevel(idx: number) {
    const def: RageLevelDef = RAGE_LEVELS[idx] ?? RAGE_LEVELS[0];
    playerRef.current = {
      x: def.spawnX,
      y: def.spawnY,
      w: 24,
      h: 42,
      vx: 0,
      vy: 0,
      facing: 1,
      onGround: false,
      coyoteTimer: 0,
      jumpBufferTimer: 0,
      runCycle: 0,
      alive: true,
    };
    catFollowRef.current = {
      x: def.spawnX - 28,
      y: def.spawnY + 42,
      facing: 1,
    };

    platformsRef.current = def.platforms.map((p) => ({
      ...p,
      crumbleDelaySec: p.crumbleDelaySec ?? 0.28,
      tone: p.tone ?? 'stone',
      triggered: false,
      stepped: false,
      stepTimer: 0,
      falling: false,
      vy: 0,
      shakeTimer: 0,
    }));

    spikesRef.current = def.spikes.map((s) => ({
      ...s,
      baseY: s.y,
      hiddenUntilTrigger: Boolean(s.hiddenUntilTrigger),
      slidesDown: Boolean(s.slidesDown),
      active: !s.hiddenUntilTrigger,
      extendProgress: s.hiddenUntilTrigger ? 0 : 1,
      vy: 0,
    }));

    sawsRef.current = def.saws.map((s) => ({
      ...s,
      dir: -1,
      angle: 0,
      trolled: false,
    }));

    crushersRef.current = def.crushers.map((c) => ({
      ...c,
      triggered: false,
      landed: false,
      shakeTimer: 0,
    }));

    doorRef.current = {
      ...def.door,
      trollSpeed: def.door.trollSpeed ?? 420,
      sliding: false,
      slidDone: false,
    };

    particlesRef.current = [];
    screenShakeRef.current = 0;
    keysRef.current = { left: false, right: false, jump: false };
  }

  function startPlaying(targetLevelIdx: number) {
    setLevelIdx(targetLevelIdx);
    levelIdxRef.current = targetLevelIdx;
    loadLevel(targetLevelIdx);
    setCanRetry(false);
    setPhase('PLAYING');
    phaseRef.current = 'PLAYING';
  }

  function triggerDeath(cause: string) {
    const p = playerRef.current;
    if (!p || !p.alive || phaseRef.current !== 'PLAYING') return;
    p.alive = false;
    screenShakeRef.current = 18;
    deathAtRef.current = performance.now();
    playRageDeathSound(mutedRef.current);

    // Dramatic burst particles
    const burstColors = [driverRef.current.accentHex, '#FF3B47', '#FACC15', '#FFFFFF'];
    for (let i = 0; i < 26; i++) {
      const ang = (i / 26) * Math.PI * 2 + Math.random() * 0.25;
      const spd = 110 + Math.random() * 260;
      particlesRef.current.push({
        x: p.x + p.w / 2,
        y: Math.min(WORLD_HEIGHT - 16, p.y + p.h / 2),
        vx: Math.cos(ang) * spd,
        vy: Math.sin(ang) * spd - 90,
        life: 0,
        maxLife: 0.55 + Math.random() * 0.35,
        size: 3.5 + Math.random() * 4.5,
        color: burstColors[i % burstColors.length],
      });
    }

    const nextLevelDeaths = levelDeathsRef.current + 1;
    levelDeathsRef.current = nextLevelDeaths;
    setDeathCause(cause);
    setTotalDeaths((prev) => prev + 1);
    setLevelDeaths(nextLevelDeaths);

    // Level 10 special ultimatum right after 20 deaths!
    const isLastLevel = levelIdxRef.current === RAGE_LEVELS.length - 1;
    if (isLastLevel && nextLevelDeaths === 20) {
      phaseRef.current = 'ULTIMATUM';
      setPhase('ULTIMATUM');
      return;
    }

    phaseRef.current = 'DEAD';
    setCanRetry(false);
    setPhase('DEAD');

    if (retryUnlockTimerRef.current !== null) {
      window.clearTimeout(retryUnlockTimerRef.current);
    }
    retryUnlockTimerRef.current = window.setTimeout(() => {
      setCanRetry(true);
      retryUnlockTimerRef.current = null;
    }, DEATH_LOCKOUT_MS);
  }

  function handleAdmitSone() {
    playConfirmSound(mutedRef.current);
    phaseRef.current = 'SONE_SLIDE';
    setPhase('SONE_SLIDE');
  }

  function handleRetryFromUltimatum() {
    playSelectSound(mutedRef.current);
    levelDeathsRef.current = 0;
    setLevelDeaths(0);
    retriedFromUltimatumRef.current = true;
    setRetriedFromUltimatum(true);
    startPlaying(RAGE_LEVELS.length - 1);
  }

  function handleRetryLevel() {
    if (performance.now() - deathAtRef.current < DEATH_LOCKOUT_MS) return;
    playSelectSound(mutedRef.current);
    startPlaying(levelIdxRef.current);
  }

  function handleNextLevel() {
    playConfirmSound(mutedRef.current);
    levelDeathsRef.current = 0;
    setLevelDeaths(0);
    if (levelIdxRef.current + 1 >= RAGE_LEVELS.length) {
      setPhase('VICTORY');
      phaseRef.current = 'VICTORY';
    } else {
      startPlaying(levelIdxRef.current + 1);
    }
  }

  function handleRestartAll() {
    playConfirmSound(mutedRef.current);
    levelDeathsRef.current = 0;
    retriedFromUltimatumRef.current = false;
    setRetriedFromUltimatum(false);
    setTotalDeaths(0);
    setLevelDeaths(0);
    startPlaying(0);
  }

  // Handle creator quick-jump commands from the PIN-1604 Creator Menu
  useEffect(() => {
    if (!creatorCommand || creatorCommand.seq === lastCreatorSeqRef.current) return;
    lastCreatorSeqRef.current = creatorCommand.seq;

    if (creatorCommand.kind === 'CHAR_SELECT') {
      phaseRef.current = 'CHARACTER_SELECT';
      setPhase('CHARACTER_SELECT');
      return;
    }

    if (creatorCommand.kind === 'LEVEL') {
      const target = Math.max(
        0,
        Math.min(RAGE_LEVELS.length - 1, creatorCommand.levelIdx ?? 0),
      );
      levelDeathsRef.current = 0;
      setLevelDeaths(0);
      startPlaying(target);
      return;
    }

    if (creatorCommand.kind === 'DEATH') {
      loadLevel(levelIdxRef.current);
      setDeathCause('Pregled ekrana smrti');
      setCanRetry(true);
      deathAtRef.current = 0;
      phaseRef.current = 'DEAD';
      setPhase('DEAD');
      return;
    }

    if (creatorCommand.kind === 'ULTIMATUM') {
      const last = RAGE_LEVELS.length - 1;
      setLevelIdx(last);
      levelIdxRef.current = last;
      loadLevel(last);
      levelDeathsRef.current = 20;
      setLevelDeaths(20);
      setTotalDeaths((prev) => Math.max(prev, 20));
      phaseRef.current = 'ULTIMATUM';
      setPhase('ULTIMATUM');
      return;
    }

    if (creatorCommand.kind === 'SONE_SLIDE') {
      const last = RAGE_LEVELS.length - 1;
      setLevelIdx(last);
      levelIdxRef.current = last;
      loadLevel(last);
      phaseRef.current = 'SONE_SLIDE';
      setPhase('SONE_SLIDE');
      return;
    }

    if (creatorCommand.kind === 'VICTORY_GRINDER') {
      const last = RAGE_LEVELS.length - 1;
      setLevelIdx(last);
      levelIdxRef.current = last;
      loadLevel(last);
      retriedFromUltimatumRef.current = true;
      setRetriedFromUltimatum(true);
      setTotalDeaths((prev) => Math.max(prev, 24));
      phaseRef.current = 'VICTORY';
      setPhase('VICTORY');
      return;
    }

    if (creatorCommand.kind === 'VICTORY_CLEAN') {
      const last = RAGE_LEVELS.length - 1;
      setLevelIdx(last);
      levelIdxRef.current = last;
      loadLevel(last);
      retriedFromUltimatumRef.current = false;
      setRetriedFromUltimatum(false);
      phaseRef.current = 'VICTORY';
      setPhase('VICTORY');
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [creatorCommand]);

  useEffect(() => {
    return () => {
      if (retryUnlockTimerRef.current !== null) {
        window.clearTimeout(retryUnlockTimerRef.current);
      }
    };
  }, []);

  // Keyboard handling
  useEffect(() => {
    function onKeyDown(e: KeyboardEvent) {
      if (musicOpenRef.current) return;
      const code = e.code;

      if (phaseRef.current === 'DEAD') {
        if (code === 'Space' || code === 'Enter' || code === 'KeyR') {
          e.preventDefault();
          handleRetryLevel();
        }
        return;
      }

      if (phaseRef.current === 'LEVEL_CLEAR') {
        if (code === 'Space' || code === 'Enter') {
          e.preventDefault();
          handleNextLevel();
        }
        return;
      }

      if (phaseRef.current !== 'PLAYING') return;

      if (
        code === 'ArrowLeft' ||
        code === 'ArrowRight' ||
        code === 'ArrowUp' ||
        code === 'Space'
      ) {
        e.preventDefault();
      }
      if (code === 'ArrowLeft' || code === 'KeyA') keysRef.current.left = true;
      if (code === 'ArrowRight' || code === 'KeyD') keysRef.current.right = true;
      if (code === 'ArrowUp' || code === 'KeyW' || code === 'Space') {
        if (!keysRef.current.jump && playerRef.current) {
          playerRef.current.jumpBufferTimer = 0.13;
        }
        keysRef.current.jump = true;
      }
      if (code === 'KeyR') {
        startPlaying(levelIdxRef.current);
      }
    }

    function onKeyUp(e: KeyboardEvent) {
      const code = e.code;
      if (code === 'ArrowLeft' || code === 'KeyA') keysRef.current.left = false;
      if (code === 'ArrowRight' || code === 'KeyD') keysRef.current.right = false;
      if (code === 'ArrowUp' || code === 'KeyW' || code === 'Space') {
        keysRef.current.jump = false;
      }
    }

    window.addEventListener('keydown', onKeyDown);
    window.addEventListener('keyup', onKeyUp);
    return () => {
      window.removeEventListener('keydown', onKeyDown);
      window.removeEventListener('keyup', onKeyUp);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Main canvas simulation & rendering loop
  useEffect(() => {
    let rafId = 0;
    let lastTime = performance.now();

    function step(dt: number) {
      if (screenShakeRef.current > 0) {
        screenShakeRef.current = Math.max(0, screenShakeRef.current - dt * 52);
      }

      // Particles keep animating even during death flash
      particlesRef.current = particlesRef.current.filter((pt) => {
        pt.life += dt;
        pt.x += pt.vx * dt;
        pt.y += pt.vy * dt;
        pt.vy += 680 * dt;
        return pt.life < pt.maxLife;
      });

      if (phaseRef.current !== 'PLAYING' || musicOpenRef.current) return;

      const p = playerRef.current;
      const door = doorRef.current;
      if (!p || !p.alive || !door) return;

      const keys = keysRef.current;
      const moveDir = (keys.right ? 1 : 0) - (keys.left ? 1 : 0);
      p.vx = moveDir * RUN_SPEED;
      if (moveDir !== 0) {
        p.facing = moveDir > 0 ? 1 : -1;
        p.runCycle += dt;
      }

      p.coyoteTimer = Math.max(0, p.coyoteTimer - dt);
      p.jumpBufferTimer = Math.max(0, p.jumpBufferTimer - dt);

      if (p.jumpBufferTimer > 0 && p.coyoteTimer > 0) {
        p.vy = JUMP_VELOCITY;
        p.onGround = false;
        p.coyoteTimer = 0;
        p.jumpBufferTimer = 0;
        playJumpSound(mutedRef.current);

        // Little jump dust puff
        for (let i = 0; i < 5; i++) {
          particlesRef.current.push({
            x: p.x + p.w / 2 + (Math.random() - 0.5) * 14,
            y: p.y + p.h,
            vx: (Math.random() - 0.5) * 70,
            vy: -20 - Math.random() * 45,
            life: 0,
            maxLife: 0.25 + Math.random() * 0.12,
            size: 2.5 + Math.random() * 2,
            color: '#9BA3B0',
          });
        }
      }

      // Variable jump height cut when releasing jump early
      if (!keys.jump && p.vy < -240) {
        p.vy += GRAVITY * 0.65 * dt;
      }

      p.vy = Math.min(MAX_FALL_SPEED, p.vy + GRAVITY * dt);

      const playerCenterX = p.x + p.w / 2;

      // Update trap platforms
      for (const plat of platformsRef.current) {
        if (
          plat.kind === 'collapse_on_trigger' &&
          !plat.triggered &&
          plat.triggerX !== undefined &&
          playerCenterX >= plat.triggerX
        ) {
          plat.triggered = true;
          plat.falling = true;
          plat.vy = 210;
          plat.shakeTimer = 0.25;
          playTrapSound(mutedRef.current);
        }
        if (plat.kind === 'crumble_on_step' && plat.stepped && !plat.falling) {
          plat.stepTimer += dt;
          plat.shakeTimer = 0.1;
          if (plat.stepTimer >= plat.crumbleDelaySec) {
            plat.falling = true;
            plat.vy = 140;
            playTrapSound(mutedRef.current);
          }
        }
        if (plat.shakeTimer > 0) {
          plat.shakeTimer = Math.max(0, plat.shakeTimer - dt);
        }
        if (plat.falling) {
          plat.vy += 1250 * dt;
          plat.y += plat.vy * dt;
        }
      }

      // Update crushers (solid once landed)
      for (const cr of crushersRef.current) {
        if (!cr.triggered && playerCenterX >= cr.triggerX) {
          cr.triggered = true;
          cr.shakeTimer = 0.16;
          playTrapSound(mutedRef.current);
        }
        if (cr.shakeTimer > 0) {
          cr.shakeTimer = Math.max(0, cr.shakeTimer - dt);
        }
        if (cr.triggered && !cr.landed && cr.shakeTimer <= 0) {
          cr.y += cr.fallSpeed * dt;
          if (cr.y + cr.h >= cr.floorY) {
            cr.y = cr.floorY - cr.h;
            cr.landed = true;
            screenShakeRef.current = 11;
          }
        }
      }

      // Solid colliders (non-fallen platforms + landed crushers)
      const solids: { x: number; y: number; w: number; h: number; plat?: RuntimePlatform }[] = [];
      for (const plat of platformsRef.current) {
        if (plat.falling && plat.kind === 'collapse_on_trigger') continue;
        if (plat.falling && plat.y > WORLD_HEIGHT) continue;
        solids.push({ x: plat.x, y: plat.y, w: plat.w, h: plat.h, plat });
      }
      for (const cr of crushersRef.current) {
        if (cr.landed) {
          solids.push({ x: cr.x, y: cr.y, w: cr.w, h: cr.h });
        }
      }

      // Move X & resolve collisions
      p.x += p.vx * dt;
      for (const s of solids) {
        if (rectsOverlap(p.x, p.y, p.w, p.h, s.x, s.y, s.w, s.h)) {
          if (p.vx > 0) {
            p.x = s.x - p.w;
          } else if (p.vx < 0) {
            p.x = s.x + s.w;
          }
          p.vx = 0;
        }
      }

      // Move Y & resolve collisions
      const prevBottom = p.y + p.h;
      p.y += p.vy * dt;
      p.onGround = false;

      for (const s of solids) {
        if (rectsOverlap(p.x, p.y, p.w, p.h, s.x, s.y, s.w, s.h)) {
          if (p.vy >= 0 && prevBottom <= s.y + 18) {
            p.y = s.y - p.h;
            p.vy = 0;
            p.onGround = true;
            p.coyoteTimer = 0.11;
            if (s.plat && s.plat.kind === 'crumble_on_step' && !s.plat.stepped) {
              s.plat.stepped = true;
              playTrapSound(mutedRef.current);
            }
          } else if (p.vy < 0) {
            p.y = s.y + s.h;
            p.vy = 0;
          }
        }
      }

      // Check active falling crusher hit
      for (const cr of crushersRef.current) {
        if (cr.triggered && !cr.landed && cr.shakeTimer <= 0) {
          if (rectsOverlap(p.x + 2, p.y + 2, p.w - 4, p.h - 4, cr.x, cr.y, cr.w, cr.h)) {
            triggerDeath('Zgazio te kameni blok!');
            return;
          }
        }
      }

      // Update spikes
      const isBossLevel = levelIdxRef.current === RAGE_LEVELS.length - 1;
      for (const sp of spikesRef.current) {
        if (sp.triggerX !== undefined && playerCenterX >= sp.triggerX && !sp.active) {
          sp.active = true;
          playTrapSound(mutedRef.current);
        }
        if (sp.active && sp.hiddenUntilTrigger && sp.extendProgress < 1) {
          const popSpeed = isBossLevel ? 14.5 : 9.5;
          sp.extendProgress = Math.min(1, sp.extendProgress + dt * popSpeed);
        }
        if (sp.slidesDown && sp.triggerX !== undefined && playerCenterX >= sp.triggerX) {
          const maxFall = isBossLevel ? 790 : 620;
          const accel = isBossLevel ? 1950 : 1450;
          sp.vy = Math.min(maxFall, sp.vy + accel * dt);
          sp.y = Math.min(430 - sp.h, sp.y + sp.vy * dt);
        }

        if (sp.active && sp.extendProgress > 0.35) {
          const hitboxShrinkX = 5;
          const curH = sp.h * sp.extendProgress;
          const spikeTop = sp.direction === 'up' ? sp.y + (sp.h - curH) : sp.y;
          if (
            rectsOverlap(
              p.x + 3,
              p.y + 4,
              p.w - 6,
              p.h - 6,
              sp.x + hitboxShrinkX,
              spikeTop + 4,
              sp.w - hitboxShrinkX * 2,
              curH - 4,
            )
          ) {
            triggerDeath('Naboden na šiljke!');
            return;
          }
        }
      }

      // Update saws
      for (const saw of sawsRef.current) {
        if (
          saw.trollReverseX !== undefined &&
          !saw.trolled &&
          playerCenterX >= saw.trollReverseX
        ) {
          saw.trolled = true;
          saw.dir *= -1;
          saw.speed *= 1.32;
          playTrapSound(mutedRef.current);
        }
        saw.x += saw.dir * saw.speed * dt;
        if (saw.x <= saw.minX) {
          saw.x = saw.minX;
          saw.dir = 1;
        } else if (saw.x >= saw.maxX) {
          saw.x = saw.maxX;
          saw.dir = -1;
        }
        saw.angle += dt * saw.dir * 8.5;

        const dx = p.x + p.w / 2 - saw.x;
        const dy = p.y + p.h / 2 - saw.y;
        const hitR = saw.radius + 8;
        if (dx * dx + dy * dy < hitR * hitR) {
          triggerDeath('Samlela te testera!');
          return;
        }
      }

      // Update troll sliding door
      if (
        door.trollSlideTriggerX !== undefined &&
        door.trollTargetX !== undefined &&
        !door.slidDone
      ) {
        if (!door.sliding && playerCenterX >= door.trollSlideTriggerX) {
          door.sliding = true;
          playTrapSound(mutedRef.current);
        }
        if (door.sliding) {
          const dir = Math.sign(door.trollTargetX - door.x);
          door.x += dir * door.trollSpeed * dt;
          if (
            (dir > 0 && door.x >= door.trollTargetX) ||
            (dir < 0 && door.x <= door.trollTargetX)
          ) {
            door.x = door.trollTargetX;
            door.sliding = false;
            door.slidDone = true;
          }
        }
      }

      // Fall into pit death
      if (p.y > WORLD_HEIGHT + 24) {
        triggerDeath('Upao si pravo u rupu!');
        return;
      }

      // Reached the exit door!
      if (rectsOverlap(p.x, p.y, p.w, p.h, door.x + 8, door.y + 8, door.w - 16, door.h - 8)) {
        playLevelClearSound(mutedRef.current);
        if (levelIdxRef.current + 1 >= RAGE_LEVELS.length) {
          phaseRef.current = 'VICTORY';
          setPhase('VICTORY');
        } else {
          phaseRef.current = 'LEVEL_CLEAR';
          setPhase('LEVEL_CLEAR');
        }
      }
    }

    function render() {
      const canvas = canvasRef.current;
      if (!canvas) return;
      const ctx = canvas.getContext('2d');
      if (!ctx) return;

      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const targetW = WORLD_WIDTH * dpr;
      const targetH = WORLD_HEIGHT * dpr;
      if (canvas.width !== targetW || canvas.height !== targetH) {
        canvas.width = targetW;
        canvas.height = targetH;
      }

      ctx.save();
      ctx.scale(dpr, dpr);

      // Subtle screen shake
      if (screenShakeRef.current > 0) {
        const mag = screenShakeRef.current;
        ctx.translate((Math.random() - 0.5) * mag, (Math.random() - 0.5) * mag);
      }

      // Background — clean high-contrast arcade slate
      const bgGrad = ctx.createLinearGradient(0, 0, 0, WORLD_HEIGHT);
      bgGrad.addColorStop(0, '#181C26');
      bgGrad.addColorStop(1, '#10131A');
      ctx.fillStyle = bgGrad;
      ctx.fillRect(0, 0, WORLD_WIDTH, WORLD_HEIGHT);

      // Subtle dot grid so player judges jump distances effortlessly
      ctx.fillStyle = 'rgba(255,255,255,0.045)';
      for (let gx = 32; gx < WORLD_WIDTH; gx += 44) {
        for (let gy = 32; gy < WORLD_HEIGHT; gy += 44) {
          ctx.fillRect(gx, gy, 2, 2);
        }
      }

      // Danger pit haze along the very bottom
      const pitGrad = ctx.createLinearGradient(0, WORLD_HEIGHT - 80, 0, WORLD_HEIGHT);
      pitGrad.addColorStop(0, 'rgba(225, 38, 45, 0)');
      pitGrad.addColorStop(1, 'rgba(225, 38, 45, 0.24)');
      ctx.fillStyle = pitGrad;
      ctx.fillRect(0, WORLD_HEIGHT - 80, WORLD_WIDTH, 80);

      // Draw Door
      const door = doorRef.current;
      if (door) {
        const dx = door.x;
        const dy = door.y;

        // Skid marks if it slid away
        if (door.sliding || door.slidDone) {
          ctx.strokeStyle = 'rgba(250, 204, 21, 0.35)';
          ctx.lineWidth = 3;
          ctx.setLineDash([6, 6]);
          ctx.beginPath();
          ctx.moveTo(dx - 70, dy + door.h - 3);
          ctx.lineTo(dx + 8, dy + door.h - 3);
          ctx.stroke();
          ctx.setLineDash([]);
        }

        // Glow behind door
        const glow = ctx.createRadialGradient(
          dx + door.w / 2,
          dy + door.h / 2,
          4,
          dx + door.w / 2,
          dy + door.h / 2,
          56,
        );
        glow.addColorStop(0, 'rgba(250, 204, 21, 0.32)');
        glow.addColorStop(1, 'rgba(250, 204, 21, 0)');
        ctx.fillStyle = glow;
        ctx.fillRect(dx - 34, dy - 26, door.w + 68, door.h + 52);

        // Door frame
        ctx.fillStyle = '#FACC15';
        ctx.beginPath();
        ctx.roundRect(dx, dy, door.w, door.h, [10, 10, 2, 2]);
        ctx.fill();

        // Inner dark portal
        ctx.fillStyle = '#181B24';
        ctx.beginPath();
        ctx.roundRect(dx + 6, dy + 6, door.w - 12, door.h - 6, [6, 6, 0, 0]);
        ctx.fill();

        // Checkered finish strip inside door
        const tile = 6;
        for (let row = 0; row < 2; row++) {
          for (let col = 0; col < 6; col++) {
            ctx.fillStyle = (row + col) % 2 === 0 ? '#F4F5F7' : '#181B24';
            ctx.fillRect(dx + 6 + col * tile, dy + 8 + row * tile, tile, tile);
          }
        }

        // Tiny doorknob
        ctx.fillStyle = '#FACC15';
        ctx.beginPath();
        ctx.arc(dx + door.w - 14, dy + door.h * 0.56, 3.2, 0, Math.PI * 2);
        ctx.fill();

        // Label above door
        ctx.fillStyle = '#FDE047';
        ctx.font = '700 11px "IBM Plex Mono", monospace';
        ctx.textAlign = 'center';
        ctx.fillText('CILJ', dx + door.w / 2, dy - 9);
      }

      // Draw Platforms
      for (const plat of platformsRef.current) {
        if (plat.y > WORLD_HEIGHT + 120) continue;
        const jx = plat.shakeTimer > 0 ? (Math.random() - 0.5) * 6 : 0;
        const jy = plat.shakeTimer > 0 ? (Math.random() - 0.5) * 4 : 0;
        const px = plat.x + jx;
        const py = plat.y + jy;

        if (plat.tone === 'warn') {
          ctx.fillStyle = plat.falling ? '#5B252A' : '#322926';
          ctx.fillRect(px, py, plat.w, plat.h);
          ctx.fillStyle = '#E58A3C';
          ctx.fillRect(px, py, plat.w, 6);
          // Subtle crack lines
          ctx.strokeStyle = 'rgba(0,0,0,0.4)';
          ctx.lineWidth = 1.5;
          ctx.beginPath();
          ctx.moveTo(px + plat.w * 0.3, py + 6);
          ctx.lineTo(px + plat.w * 0.42, py + 18);
          ctx.lineTo(px + plat.w * 0.36, py + Math.min(28, plat.h));
          ctx.moveTo(px + plat.w * 0.72, py + 6);
          ctx.lineTo(px + plat.w * 0.64, py + 16);
          ctx.stroke();
        } else {
          ctx.fillStyle = '#2A303E';
          ctx.fillRect(px, py, plat.w, plat.h);
          ctx.fillStyle = '#4B556B';
          ctx.fillRect(px, py, plat.w, 7);
          ctx.fillStyle = '#212633';
          ctx.fillRect(px, py + 7, plat.w, 6);
        }

        ctx.strokeStyle = 'rgba(255,255,255,0.08)';
        ctx.lineWidth = 1;
        ctx.strokeRect(px + 0.5, py + 0.5, plat.w - 1, plat.h - 1);
      }

      // Draw Spikes (hidden spikes stay 100% concealed inside the floor until triggered!)
      for (const sp of spikesRef.current) {
        if (sp.hiddenUntilTrigger && (!sp.active || sp.extendProgress <= 0.02)) {
          continue;
        }
        const sx = Math.round(sp.x);
        const sy = Math.round(sp.y);
        const sw = Math.round(sp.w);
        const sh = Math.round(sp.h);
        const slideOffset = Math.round((1 - sp.extendProgress) * sh);
        const toothCount = Math.max(2, Math.round(sw / 14));
        const toothW = sw / toothCount;

        ctx.save();
        // Clip strictly to the spike's open slot so emerging metal rises cleanly from beneath the floor
        ctx.beginPath();
        ctx.rect(sx - 1, sy, sw + 2, sh);
        ctx.clip();

        for (let i = 0; i < toothCount; i++) {
          const tx = sx + i * toothW;
          const midX = tx + toothW / 2;

          ctx.fillStyle = '#FF4D57';
          ctx.beginPath();
          if (sp.direction === 'up') {
            const bottom = sy + sh + slideOffset;
            const tipY = sy + slideOffset;
            ctx.moveTo(tx, bottom);
            ctx.lineTo(midX, tipY);
            ctx.lineTo(tx + toothW, bottom);
          } else {
            const top = sy - slideOffset;
            const tipY = sy + sh - slideOffset;
            ctx.moveTo(tx, top);
            ctx.lineTo(midX, tipY);
            ctx.lineTo(tx + toothW, top);
          }
          ctx.closePath();
          ctx.fill();

          // Crisp metallic glint inside the full spike triangle
          ctx.fillStyle = '#FFE4E6';
          ctx.beginPath();
          if (sp.direction === 'up') {
            const tipY = sy + slideOffset;
            ctx.moveTo(tx + toothW * 0.42, tipY + sh * 0.48);
            ctx.lineTo(midX, tipY + 2);
            ctx.lineTo(tx + toothW * 0.54, tipY + sh * 0.52);
          } else {
            const tipY = sy + sh - slideOffset;
            ctx.moveTo(tx + toothW * 0.42, tipY - sh * 0.48);
            ctx.lineTo(midX, tipY - 2);
            ctx.lineTo(tx + toothW * 0.54, tipY - sh * 0.52);
          }
          ctx.closePath();
          ctx.fill();
        }
        ctx.restore();
      }

      // Draw Moving Saws
      for (const saw of sawsRef.current) {
        ctx.save();
        ctx.translate(saw.x, saw.y);
        ctx.rotate(saw.angle);
        const teeth = 10;
        ctx.fillStyle = '#E1262D';
        ctx.beginPath();
        for (let i = 0; i < teeth * 2; i++) {
          const r = i % 2 === 0 ? saw.radius + 4 : saw.radius - 4;
          const a = (i / (teeth * 2)) * Math.PI * 2;
          const sx = Math.cos(a) * r;
          const sy = Math.sin(a) * r;
          if (i === 0) ctx.moveTo(sx, sy);
          else ctx.lineTo(sx, sy);
        }
        ctx.closePath();
        ctx.fill();

        ctx.fillStyle = '#D5DAE2';
        ctx.beginPath();
        ctx.arc(0, 0, saw.radius - 6, 0, Math.PI * 2);
        ctx.fill();

        ctx.fillStyle = '#181C26';
        ctx.beginPath();
        ctx.arc(0, 0, 5, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }

      // Draw Falling Ceiling Crushers
      for (const cr of crushersRef.current) {
        const jx = cr.shakeTimer > 0 ? (Math.random() - 0.5) * 6 : 0;
        const cx = cr.x + jx;

        // Subtle hanging cable
        if (!cr.landed) {
          ctx.strokeStyle = 'rgba(200,210,225,0.35)';
          ctx.lineWidth = 2;
          ctx.beginPath();
          ctx.moveTo(cx + cr.w / 2, 0);
          ctx.lineTo(cx + cr.w / 2, cr.y);
          ctx.stroke();
        }

        ctx.fillStyle = '#3B4252';
        ctx.beginPath();
        ctx.roundRect(cx, cr.y, cr.w, cr.h, 6);
        ctx.fill();
        ctx.strokeStyle = '#FF4D57';
        ctx.lineWidth = 2.5;
        ctx.stroke();

        // Angry eyes on crusher block for classic ragebait charm
        ctx.fillStyle = '#FF4D57';
        ctx.fillRect(cx + cr.w * 0.2, cr.y + cr.h * 0.36, 10, 5);
        ctx.fillRect(cx + cr.w * 0.62, cr.y + cr.h * 0.36, 10, 5);
        ctx.fillStyle = '#0E1014';
        ctx.fillRect(cx + cr.w * 0.25, cr.y + cr.h * 0.66, cr.w * 0.5, 4);
      }

      // Draw soft contact shadow under player + update minimized Sims character & cat overlays
      const p = playerRef.current;
      if (p && p.alive) {
        ctx.fillStyle = 'rgba(0,0,0,0.38)';
        ctx.beginPath();
        ctx.ellipse(p.x + p.w / 2, p.y + p.h, 14, 4, 0, 0, Math.PI * 2);
        ctx.fill();
      }

      // Sync high-res minimized DOM SimsAvatarSvg & SimsCatSvg overlays at 60fps
      const avatarEl = avatarOverlayRef.current;
      const avatarSprite = avatarSpriteRef.current;
      if (avatarEl && avatarSprite) {
        if (p && p.alive && phaseRef.current === 'PLAYING') {
          const rectW = canvas.clientWidth || WORLD_WIDTH;
          const rectH = canvas.clientHeight || WORLD_HEIGHT;
          const sx = rectW / WORLD_WIDTH;
          const sy = rectH / WORLD_HEIGHT;
          const footX = (p.x + p.w / 2) * sx;
          const footY = (p.y + p.h) * sy;
          const bob = Math.abs(p.vx) > 20 && p.onGround ? Math.abs(Math.sin(p.runCycle * 15)) * -3.5 : 0;
          avatarEl.style.opacity = '1';
          avatarEl.style.transform = `translate3d(${footX}px, ${footY + bob}px, 0) translate(-50%, -100%)`;
          avatarSprite.style.transform = `scaleX(${p.facing})`;
        } else {
          avatarEl.style.opacity = '0';
        }
      }

      const catEl = catOverlayRef.current;
      const catSprite = catSpriteRef.current;
      if (catEl && catSprite) {
        if (p && p.alive && phaseRef.current === 'PLAYING') {
          const targetCatX = p.x + p.w / 2 - p.facing * 32;
          const targetCatY = p.y + p.h;
          const catState = catFollowRef.current;
          catState.x += (targetCatX - catState.x) * 0.14;
          catState.y += (targetCatY - catState.y) * 0.18;
          if (Math.abs(targetCatX - catState.x) > 4) {
            catState.facing = targetCatX >= catState.x ? 1 : -1;
          }
          const rectW = canvas.clientWidth || WORLD_WIDTH;
          const rectH = canvas.clientHeight || WORLD_HEIGHT;
          const sx = rectW / WORLD_WIDTH;
          const sy = rectH / WORLD_HEIGHT;
          const catHop =
            Math.abs(targetCatX - catState.x) > 3
              ? -Math.abs(Math.sin(performance.now() * 0.018)) * 5
              : 0;
          catEl.style.opacity = '1';
          catEl.style.transform = `translate3d(${catState.x * sx}px, ${
            catState.y * sy + catHop
          }px, 0) translate(-50%, -100%)`;
          catSprite.style.transform = `scaleX(${catState.facing})`;
        } else {
          catEl.style.opacity = '0';
        }
      }

      // Draw Particles
      for (const pt of particlesRef.current) {
        const alpha = Math.max(0, 1 - pt.life / pt.maxLife);
        ctx.globalAlpha = alpha;
        ctx.fillStyle = pt.color;
        ctx.beginPath();
        ctx.arc(pt.x, pt.y, pt.size, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.globalAlpha = 1;

      ctx.restore();
    }

    function loop(now: number) {
      const dt = Math.min(0.05, Math.max(0, (now - lastTime) / 1000));
      lastTime = now;
      step(dt);
      render();
      rafId = window.requestAnimationFrame(loop);
    }

    rafId = window.requestAnimationFrame(loop);
    return () => window.cancelAnimationFrame(rafId);
  }, []);

  const currentLevel = RAGE_LEVELS[levelIdx] ?? RAGE_LEVELS[0];

  function touchBind(control: 'left' | 'right' | 'jump') {
    return {
      onPointerDown: (e: React.PointerEvent) => {
        e.preventDefault();
        if (control === 'jump' && !keysRef.current.jump && playerRef.current) {
          playerRef.current.jumpBufferTimer = 0.13;
        }
        keysRef.current[control] = true;
      },
      onPointerUp: () => {
        keysRef.current[control] = false;
      },
      onPointerLeave: () => {
        keysRef.current[control] = false;
      },
      onPointerCancel: () => {
        keysRef.current[control] = false;
      },
    };
  }

  return (
    <section className="screen-enter max-w-6xl mx-auto px-4 sm:px-8 py-6 sm:py-8 space-y-5">
      {/* Compact Top Control Bar inside Second Game */}
      <div className="flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-[#232834]">
        <div className="flex items-center gap-2.5 flex-wrap">
          {phase !== 'VICTORY' && phase !== 'SONE_SLIDE' && (
            <button
              type="button"
              onClick={onReplayRace}
              className="inline-flex items-center gap-1.5 px-3 py-2 rounded-md text-xs font-medium text-[#D5DAE2] bg-[#161920] hover:bg-[#1D212B] border border-[#272C38] cursor-pointer"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              Nazad na F1 trku
            </button>
          )}

          {phase !== 'CHARACTER_SELECT' && (
            <button
              type="button"
              onClick={() => {
                playSelectSound(muted);
                setPhase('CHARACTER_SELECT');
                phaseRef.current = 'CHARACTER_SELECT';
              }}
              className="inline-flex items-center gap-1.5 px-3 py-2 rounded-md text-xs font-medium text-[#D5DAE2] bg-[#161920] hover:bg-[#1D212B] border border-[#272C38] cursor-pointer"
            >
              Promeni karaktera
            </button>
          )}
        </div>

        <div className="flex items-center gap-2">
          {phase !== 'CHARACTER_SELECT' && (
            <>
              <span className="font-mono tabular-nums text-xs px-2.5 py-1.5 rounded-md bg-[#161920] border border-[#272C38] text-[#E6E9EF]">
                Nivo {currentLevel.id}/{RAGE_LEVELS.length}
              </span>
              <span className="inline-flex items-center gap-1.5 font-mono tabular-nums text-xs px-2.5 py-1.5 rounded-md bg-[#231518] border border-[#4A2026] text-[#FF7B82]">
                <Skull className="w-3.5 h-3.5" />
                {totalDeaths}
              </span>
            </>
          )}

          <button
            type="button"
            onClick={onOpenCreator}
            aria-label="Ključić"
            title="Ključić"
            className="inline-flex items-center justify-center p-2 text-[#9BA3B0] hover:text-[#F5B400] bg-[#161920] hover:bg-[#1D212B] border border-[#272C38] rounded-md cursor-pointer"
          >
            <KeyRound className="w-4 h-4" />
          </button>

          <button
            type="button"
            onClick={onToggleMute}
            aria-label={muted ? 'Uključi zvuk' : 'Isključi zvuk'}
            className="inline-flex items-center justify-center p-2 text-xs font-medium text-[#D5DAE2] bg-[#161920] hover:bg-[#1D212B] border border-[#272C38] rounded-md cursor-pointer"
          >
            {muted ? (
              <VolumeX className="w-4 h-4 text-[#9BA3B0]" />
            ) : (
              <Volume2 className="w-4 h-4 text-[#F4F5F7]" />
            )}
          </button>
        </div>
      </div>

      {/* Phase 1: Minimal Ragebait Ready Screen */}
      {phase === 'CHARACTER_SELECT' && (
        <div className="min-h-[68vh] flex flex-col items-center justify-center text-center gap-6 py-8">
          <div className="flex flex-col items-center gap-3">
            <SimsAvatarSvg
              config={characterConfig}
              className="h-60 sm:h-72 w-auto drop-shadow-[0_18px_36px_rgba(0,0,0,0.72)]"
            />
          </div>

          <h1 className="font-display text-4xl sm:text-6xl font-extrabold text-[#F4F5F7] leading-tight">
            Je l si spremna za ovo?
          </h1>

          <button
            type="button"
            onClick={() => {
              playConfirmSound(muted);
              levelDeathsRef.current = 0;
              retriedFromUltimatumRef.current = false;
              setRetriedFromUltimatum(false);
              setTotalDeaths(0);
              setLevelDeaths(0);
              startPlaying(0);
            }}
            className="inline-flex items-center justify-center gap-2.5 px-10 py-4 rounded-xl text-lg font-extrabold text-[#0E1014] cursor-pointer transition-transform active:scale-[0.97] hover:scale-[1.03] shadow-[0_12px_32px_rgba(0,0,0,0.5)]"
            style={{ backgroundColor: selectedDriver.accentHex }}
          >
            ajde sisoo
          </button>
        </div>
      )}

      {/* Phase 2+: Active Ragebait Game Canvas */}
      {phase !== 'CHARACTER_SELECT' && (
        <div className="space-y-4">
          <div className="flex flex-wrap items-end justify-between gap-2 px-1">
            <div>
              <h2 className="font-display text-3xl sm:text-4xl font-bold text-[#F4F5F7] leading-none">
                Nivo {currentLevel.id}: {currentLevel.title}
              </h2>
              <p className="text-xs sm:text-sm text-[#A3AAB7] mt-1">{currentLevel.subtitle}</p>
            </div>
            <div className="flex items-center gap-2 text-xs text-[#9BA3B0]">
              <button
                type="button"
                onClick={() => startPlaying(levelIdx)}
                className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded bg-[#161920] hover:bg-[#1D212B] border border-[#272C38] text-[#D5DAE2] cursor-pointer"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                Reset nivoa
              </button>
            </div>
          </div>

          <div className="relative rounded-xl overflow-hidden border border-[#2A303E] bg-[#10131A] shadow-[0_24px_64px_-20px_rgba(0,0,0,0.85)]">
            <canvas
              ref={canvasRef}
              className="block w-full h-auto aspect-[1000/560]"
            />

            {/* Minimized following Cat Companion + Cat Name */}
            {characterConfig.catEnabled && (
              <div
                ref={catOverlayRef}
                aria-hidden="true"
                style={{ opacity: 0, transform: 'translate3d(-999px,-999px,0)' }}
                className="pointer-events-none absolute top-0 left-0 z-10 flex flex-col items-center will-change-transform"
              >
                {characterConfig.catName.trim() && (
                  <span className="px-1.5 py-0.5 rounded bg-[#0B0D12]/80 border border-[#FACC15]/50 text-[9px] font-bold text-[#FDE047] leading-none whitespace-nowrap mb-0.5 shadow">
                    {characterConfig.catName.trim()}
                  </span>
                )}
                <div ref={catSpriteRef}>
                  <SimsCatSvg
                    config={characterConfig}
                    className="h-6 sm:h-7 md:h-8 w-auto drop-shadow-[0_4px_8px_rgba(0,0,0,0.6)]"
                  />
                </div>
              </div>
            )}

            {/* Minimized Custom Sims Character + Chosen Player Name */}
            <div
              ref={avatarOverlayRef}
              aria-hidden="true"
              style={{ opacity: 0, transform: 'translate3d(-999px,-999px,0)' }}
              className="pointer-events-none absolute top-0 left-0 z-10 flex flex-col items-center will-change-transform"
            >
              <span className="px-2 py-0.5 rounded-full bg-[#0B0D12]/85 border border-[#F472B6]/65 text-[9px] sm:text-[10px] font-extrabold text-[#F9A8D4] leading-none whitespace-nowrap mb-0.5 shadow">
                {displayPlayerName}
              </span>
              <div ref={avatarSpriteRef}>
                <SimsAvatarSvg
                  config={characterConfig}
                  className="h-10 sm:h-12 md:h-14 w-auto drop-shadow-[0_6px_12px_rgba(0,0,0,0.65)]"
                />
              </div>
            </div>

            {/* Level Clear Overlay */}
            {phase === 'LEVEL_CLEAR' && (
              <div className="absolute inset-0 bg-[#0B0D12]/80 backdrop-blur-sm flex items-center justify-center p-5">
                <div className="max-w-sm w-full rounded-xl bg-[#161920] border border-[#2E3545] p-6 text-center space-y-4">
                  <p className="text-xs font-semibold uppercase tracking-widest text-[#33D9CB]">
                    Čudo se desilo!
                  </p>
                  <h3 className="font-display text-4xl font-bold text-[#F4F5F7] leading-none">
                    Prešao si nivo {currentLevel.id}!
                  </h3>
                  <p className="text-sm text-[#A3AAB7]">
                    Smrti na ovom nivou:{' '}
                    <span className="font-mono font-bold text-[#FF7B82]">{levelDeaths}</span>
                  </p>
                  <button
                    type="button"
                    onClick={handleNextLevel}
                    className="w-full inline-flex items-center justify-center gap-2 py-3 px-5 rounded-md text-sm font-bold text-[#0E1014] cursor-pointer hover:opacity-95"
                    style={{ backgroundColor: selectedDriver.accentHex }}
                  >
                    Sledeći nivo
                    <ArrowRight className="w-4 h-4" />
                  </button>
                </div>
              </div>
            )}

            {/* Victory Overlay */}
            {phase === 'VICTORY' && (
              <div className="absolute inset-0 bg-[#0B0D12]/90 backdrop-blur-sm flex items-center justify-center p-5">
                <div className="max-w-lg w-full rounded-xl bg-[#161920] border border-[#323A4A] p-7 text-center space-y-5">
                  <div className="inline-flex items-center justify-center w-14 h-14 rounded-full bg-[#1D212B] border border-[#3A4357] mx-auto">
                    <Trophy className="w-7 h-7 text-[#FACC15]" />
                  </div>
                  <div className="space-y-2">
                    <p className="text-xs font-semibold uppercase tracking-widest text-[#FACC15]">
                      Svaka čast
                    </p>
                    <h3 className="font-display text-4xl sm:text-5xl font-black text-[#F4F5F7] leading-[0.98] uppercase">
                      USRALO TE SISO
                    </h3>
                    <p className="text-sm sm:text-base text-[#D5DAE2] font-medium">
                      Ajde da te vidim u sledećoj igri!
                    </p>
                    <p className="text-xs text-[#9BA3B0]">
                      Ukupno smrti:{' '}
                      <span className="font-mono font-bold text-[#FF7B82]">{totalDeaths}</span>
                    </p>
                  </div>
                  <div className="space-y-2.5">
                    <button
                      type="button"
                      onClick={() =>
                        onGoToThirdGame(retriedFromUltimatum ? 'grinder' : 'clean')
                      }
                      className="w-full inline-flex items-center justify-center gap-2 py-3.5 px-5 rounded-md text-sm font-bold text-[#0E1014] cursor-pointer hover:opacity-95"
                      style={{ backgroundColor: selectedDriver.accentHex }}
                    >
                      Sledeća igra
                      <ArrowRight className="w-4 h-4" />
                    </button>
                    <button
                      type="button"
                      onClick={handleRestartAll}
                      className="w-full inline-flex items-center justify-center gap-2 py-2.5 px-4 rounded-md text-xs font-medium text-[#E6E9EF] bg-[#1D212B] hover:bg-[#252B38] border border-[#2C3342] cursor-pointer"
                    >
                      <RotateCcw className="w-3.5 h-3.5" />
                      Ispočetka
                    </button>
                  </div>
                </div>
              </div>
            )}
          </div>

          {/* Mobile Touch Controls */}
          <div className="flex md:hidden items-center justify-between gap-4 pt-1">
            <div className="flex items-center gap-2.5">
              <button
                type="button"
                {...touchBind('left')}
                className="w-16 h-14 rounded-xl bg-[#161920] border border-[#323A4A] text-xl font-bold text-[#F4F5F7] active:bg-[#232936]"
              >
                ←
              </button>
              <button
                type="button"
                {...touchBind('right')}
                className="w-16 h-14 rounded-xl bg-[#161920] border border-[#323A4A] text-xl font-bold text-[#F4F5F7] active:bg-[#232936]"
              >
                →
              </button>
            </div>
            <button
              type="button"
              {...touchBind('jump')}
              className="px-7 h-14 rounded-xl text-sm font-bold text-[#0E1014] active:opacity-90"
              style={{ backgroundColor: selectedDriver.accentHex }}
            >
              SKOK
            </button>
          </div>
        </div>
      )}

      {/* FULL-SCREEN LEVEL 10 ULTIMATUM AFTER 20 DEATHS */}
      {phase === 'ULTIMATUM' && !musicModalOpen && (
        <div
          role="alertdialog"
          aria-modal="true"
          aria-label="PRIZNAJ DA JE SONE BOLJI ILI POČNI OPET"
          className="fixed inset-0 z-50 bg-[#0B0D12]/96 backdrop-blur-md flex flex-col items-center justify-center p-6 sm:p-10 text-center select-none"
        >
          <p className="text-xs sm:text-sm font-mono uppercase tracking-[0.25em] text-[#FF7B82] mb-4">
            Nivo 10 · 20 smrti!
          </p>

          <h2
            className="font-display font-black uppercase text-[#F4F5F7] leading-[0.92] tracking-tight max-w-4xl"
            style={{ fontSize: 'clamp(2.6rem, 7.5vw, 6.2rem)' }}
          >
            PRIZNAJ DA JE SONE BOLJI
            <br />
            <span className="text-[#FACC15]">ILI POČNI OPET</span>
          </h2>

          <div className="mt-9 flex flex-col sm:flex-row items-center justify-center gap-3.5 w-full max-w-lg">
            <button
              type="button"
              onClick={handleAdmitSone}
              className="w-full sm:flex-1 py-4 px-6 rounded-lg text-base font-bold text-[#0E1014] bg-[#FACC15] hover:bg-[#FDE047] cursor-pointer transition-transform active:scale-[0.98]"
            >
              Priznaj da je Sone bolji
            </button>

            <button
              type="button"
              onClick={handleRetryFromUltimatum}
              className="w-full sm:flex-1 py-4 px-6 rounded-lg text-base font-bold text-[#F4F5F7] bg-[#1D212B] hover:bg-[#272D3B] border border-[#384152] cursor-pointer transition-transform active:scale-[0.98]"
            >
              Počni opet
            </button>
          </div>
        </div>
      )}

      {/* FULL-SCREEN SLIDE WHEN PLAYER ADMITS SONE IS BETTER */}
      {phase === 'SONE_SLIDE' && !musicModalOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="To smo znali svi"
          className="fixed inset-0 z-50 bg-[#0F131D]/98 backdrop-blur-md flex flex-col items-center justify-center p-6 sm:p-10 text-center"
        >
          <p className="text-xs sm:text-sm font-mono uppercase tracking-[0.25em] text-[#33D9CB] mb-4">
            Konačno priznanje
          </p>

          <h2
            className="font-display font-black uppercase text-[#F4F5F7] leading-[0.94] tracking-tight max-w-4xl"
            style={{ fontSize: 'clamp(2.4rem, 7vw, 5.6rem)' }}
          >
            To smo znali svi,
            <br />
            <span style={{ color: selectedDriver.accentHex }}>
              ali ajde da te vidim u sledećoj igri
            </span>
          </h2>

          <div className="mt-10 flex flex-col sm:flex-row items-center gap-3">
            <button
              type="button"
              onClick={() => onGoToThirdGame('sone')}
              className="inline-flex items-center justify-center gap-2 py-4 px-8 rounded-lg text-base font-bold text-[#0E1014] cursor-pointer transition-transform active:scale-[0.98] hover:opacity-95"
              style={{ backgroundColor: selectedDriver.accentHex }}
            >
              Sledeća igra
              <ArrowRight className="w-5 h-5" />
            </button>
          </div>
        </div>
      )}

      {/* FULL-SCREEN RAGEBAIT DEATH OVERLAY */}
      {phase === 'DEAD' && !musicModalOpen && (
        <div
          role="alertdialog"
          aria-modal="true"
          aria-label="KAKO SI OCAJNAAAA"
          onClick={handleRetryLevel}
          className="fixed inset-0 z-50 bg-[#7A0B13]/95 backdrop-blur-sm flex flex-col items-center justify-center p-4 sm:p-8 text-center cursor-pointer select-none"
        >
          <p className="text-xs sm:text-sm font-mono uppercase tracking-[0.25em] text-[#FFD4D7] mb-3">
            {deathCause} · Smrt #{totalDeaths}
            {levelIdx === RAGE_LEVELS.length - 1 ? ` (Nivo 10: ${levelDeaths}/20)` : ''}
          </p>

          <h2
            className="font-display font-black uppercase text-white leading-[0.88] tracking-tight w-full break-words drop-shadow-[0_12px_32px_rgba(0,0,0,0.65)]"
            style={{ fontSize: 'clamp(3.2rem, 11.5vw, 10.5rem)' }}
          >
            KAKO SI
            <br />
            OCAJNAAAA
          </h2>

          <div className="mt-8 flex flex-col items-center gap-3">
            <button
              type="button"
              disabled={!canRetry}
              onClick={(e) => {
                e.stopPropagation();
                handleRetryLevel();
              }}
              className="inline-flex items-center gap-2 px-7 py-3.5 rounded-lg text-base font-bold text-[#7A0B13] bg-white hover:bg-[#FFF1F2] cursor-pointer shadow-lg disabled:opacity-50"
            >
              <RotateCcw className="w-4 h-4" />
              Probaj ponovo
            </button>
            <span className="text-xs text-[#FFD4D7]/85">
              Pritisni Space / Enter / R ili klikni bilo gde
            </span>
          </div>
        </div>
      )}
    </section>
  );
}
