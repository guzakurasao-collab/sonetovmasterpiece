import { useEffect, useMemo, useRef, useState } from 'react';
import {
  AlertTriangle,
  ArrowLeft,
  KeyRound,
  Pause,
  Play,
  RotateCcw,
  Trophy,
  Volume2,
  VolumeX,
  Zap,
} from 'lucide-react';
import {
  DIFFICULTY_OPTIONS,
  DRIVERS,
  Driver,
  RaceDifficulty,
  Track,
  WeatherCondition,
} from '../data/gameData';
import { TrackGeometry, buildTrackGeometry, findClosestSample } from '../utils/trackGeometry';
import {
  RaceEngineAudio,
  playFinishFanfare,
  playLapChime,
  playLightBeep,
  playLightsOutSound,
  playPickupSound,
  playSelectSound,
} from '../utils/sound';
import { CharacterConfig } from '../data/characterData';
import { StartLights } from './StartLights';
import { RaceSummary } from './NextGameScreen';
import { F1PodiumOverlay } from './F1PodiumOverlay';

interface RaceViewProps {
  playerDriver: Driver;
  track: Track;
  totalLaps: number;
  weather: WeatherCondition;
  difficulty?: RaceDifficulty;
  characterConfig: CharacterConfig;
  playerName: string;
  isTournament?: boolean;
  tournamentName?: string;
  tournamentRound?: number;
  tournamentTotal?: number;
  startGridPosition?: number;
  muted: boolean;
  onToggleMute: () => void;
  onOpenCreator: () => void;
  onExitToTrack: () => void;
  onExitToDriver: () => void;
  onTournamentNext?: (startFromPole: boolean) => void;
  onPodiumStart?: () => void;
  onNextGame: (summary: RaceSummary) => void;
}

interface CarLivery {
  primary: string;
  secondary: string;
  accent: string;
  trim: string;
  helmet: string;
  flameA: string;
  flameB: string;
}

interface AiCarEntry {
  id: string;
  name: string;
  shortName: string;
  number: string;
  livery: CarLivery;
  paceFactor: number;
  preferredLane: number;
  car: CarState;
}

const F1_GRID_EXTRAS: Omit<AiCarEntry, 'car' | 'preferredLane'>[] = [
  {
    id: 'leclerc',
    name: 'Charles Leclerc',
    shortName: 'Leclerc',
    number: '16',
    paceFactor: 1.015,
    livery: {
      primary: '#DC0000',
      secondary: '#1B1111',
      accent: '#FACC15',
      trim: '#FFFFFF',
      helmet: '#EF4444',
      flameA: '#FDE047',
      flameB: '#EF4444',
    },
  },
  {
    id: 'norris',
    name: 'Lando Norris',
    shortName: 'Norris',
    number: '4',
    paceFactor: 1.008,
    livery: {
      primary: '#FF8000',
      secondary: '#14171D',
      accent: '#38BDF8',
      trim: '#111827',
      helmet: '#BEF264',
      flameA: '#FDE047',
      flameB: '#FF8000',
    },
  },
  {
    id: 'hamilton',
    name: 'Lewis Hamilton',
    shortName: 'Hamilton',
    number: '44',
    paceFactor: 0.998,
    livery: {
      primary: '#B91C1C',
      secondary: '#1F1414',
      accent: '#FFFFFF',
      trim: '#FACC15',
      helmet: '#A855F7',
      flameA: '#FDE047',
      flameB: '#B91C1C',
    },
  },
  {
    id: 'piastri',
    name: 'Oscar Piastri',
    shortName: 'Piastri',
    number: '81',
    paceFactor: 0.988,
    livery: {
      primary: '#F97316',
      secondary: '#111827',
      accent: '#0EA5E9',
      trim: '#F8FAFC',
      helmet: '#38BDF8',
      flameA: '#FDE047',
      flameB: '#F97316',
    },
  },
  {
    id: 'russell',
    name: 'George Russell',
    shortName: 'Russell',
    number: '63',
    paceFactor: 0.98,
    livery: {
      primary: '#94A3B8',
      secondary: '#0F172A',
      accent: '#00C4B4',
      trim: '#E2E8F0',
      helmet: '#38BDF8',
      flameA: '#5EF2E5',
      flameB: '#00C4B4',
    },
  },
  {
    id: 'sainz',
    name: 'Carlos Sainz',
    shortName: 'Sainz',
    number: '55',
    paceFactor: 0.972,
    livery: {
      primary: '#1D4ED8',
      secondary: '#0F172A',
      accent: '#FACC15',
      trim: '#FFFFFF',
      helmet: '#EF4444',
      flameA: '#93C5FD',
      flameB: '#2563EB',
    },
  },
  {
    id: 'alonso',
    name: 'Fernando Alonso',
    shortName: 'Alonso',
    number: '14',
    paceFactor: 0.964,
    livery: {
      primary: '#0F766E',
      secondary: '#0B1F1E',
      accent: '#A3E635',
      trim: '#F8FAFC',
      helmet: '#38BDF8',
      flameA: '#A3E635',
      flameB: '#10B981',
    },
  },
  {
    id: 'tsunoda',
    name: 'Yuki Tsunoda',
    shortName: 'Tsunoda',
    number: '22',
    paceFactor: 0.955,
    livery: {
      primary: '#F8FAFC',
      secondary: '#1E3A8A',
      accent: '#E11D48',
      trim: '#FACC15',
      helmet: '#FB923C',
      flameA: '#FDE047',
      flameB: '#E11D48',
    },
  },
];

function getDriverLivery(driver: Driver): CarLivery {
  if (driver.id === 'kimi') {
    return {
      primary: '#AEB7C4',
      secondary: '#171C24',
      accent: driver.accentHex,
      trim: '#33D9CB',
      helmet: '#00C4B4',
      flameA: '#5EF2E5',
      flameB: '#00C4B4',
    };
  }
  return {
    primary: '#182442',
    secondary: '#11182E',
    accent: driver.accentHex,
    trim: '#F5B400',
    helmet: '#F5B400',
    flameA: '#FACC15',
    flameB: '#F97316',
  };
}

type RacePhase = 'COUNTDOWN' | 'RACING' | 'PAUSED' | 'FINISHED' | 'DSQ';

interface CarState {
  x: number;
  y: number;
  angle: number;
  speed: number;
  steerAngle: number;
  trackIdx: number;
  maxCheckpointIdx: number;
  lap: number; // 1-based while racing
  finished: boolean;
  finishTimeMs: number;
  lapStartMs: number;
  bestLapMs: number | null;
  progress: number; // continuous lap + fraction
  drsCharge: number; // 0..100
  isBoosting: boolean;
  aiBoostTimer: number;
  aiBoostCooldown: number;
  offTrack: boolean;
  lateralOffset: number;
  targetOffset: number;
  gear: number;
  shiftTimer: number;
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

interface BoostPickup {
  id: number;
  x: number;
  y: number;
  active: boolean;
  respawnTimer: number;
  phaseOffset: number;
}

interface HudSnapshot {
  phase: RacePhase;
  position: number;
  totalCars: number;
  lap: number;
  speedKmh: number;
  raceTimeMs: number;
  currentLapMs: number;
  bestLapMs: number | null;
  gapSeconds: number;
  drsCharge: number;
  isBoosting: boolean;
  offTrack: boolean;
  isSlipping: boolean;
  hearts: number;
  gear: number;
  inRedline: boolean;
  startGridPos: number;
  playerFinishMs: number;
  rivalFinishMs: number;
  playerBestLapMs: number | null;
  recordLapMs: number | null;
  newRecord: boolean;
}

const MAX_HEARTS = 3;

interface GearSpec {
  gear: number;
  baseMinKmh: number;
  baseMaxKmh: number;
  redlineStartKmh: number;
  capKmh: number; // reaches halfway into the next gear range
  accelMult: number;
}

// Shared scale so displayed km/h matches visual movement across the track (80 km/h = ~62 px/s, truly slow!)
const WORLD_UNITS_PER_KMH = 0.78;

const GEAR_SPECS: GearSpec[] = [
  { gear: 1, baseMinKmh: 0, baseMaxKmh: 60, redlineStartKmh: 52, capKmh: 80, accelMult: 0.92 },
  { gear: 2, baseMinKmh: 60, baseMaxKmh: 100, redlineStartKmh: 90, capKmh: 130, accelMult: 0.85 },
  { gear: 3, baseMinKmh: 100, baseMaxKmh: 160, redlineStartKmh: 146, capKmh: 190, accelMult: 0.78 },
  { gear: 4, baseMinKmh: 160, baseMaxKmh: 220, redlineStartKmh: 204, capKmh: 250, accelMult: 0.72 },
  { gear: 5, baseMinKmh: 220, baseMaxKmh: 280, redlineStartKmh: 262, capKmh: 312, accelMult: 0.65 },
  { gear: 6, baseMinKmh: 280, baseMaxKmh: 345, redlineStartKmh: 320, capKmh: 345, accelMult: 0.58 },
];

interface TrackPalette {
  ground: string;
  groundAccent: string;
  asphalt: string;
  asphaltEdge: string;
  curbA: string;
  curbB: string;
  isNight: boolean;
}

type TrackTheme = 'forest' | 'desert' | 'city_night' | 'coastal' | 'dunes';

interface SceneryGrandstand {
  x: number;
  y: number;
  angle: number;
  length: number;
  depth: number;
  roofColor: string;
  accentColor: string;
  fans: { lx: number; ly: number; color: string; phase: number; flag?: string }[];
}

interface SceneryPitBuilding {
  x: number;
  y: number;
  angle: number;
  length: number;
  depth: number;
  bays: number;
  wallOffsetDir: number;
}

interface SceneryTree {
  x: number;
  y: number;
  r: number;
  kind: 'pine' | 'broad' | 'palm' | 'bush' | 'dune';
  colorA: string;
  colorB: string;
  rot: number;
}

interface SceneryBuilding {
  x: number;
  y: number;
  w: number;
  h: number;
  angle: number;
  baseColor: string;
  accentColor: string;
  windows: { rx: number; ry: number; color: string }[];
}

interface SceneryLightPole {
  x: number;
  y: number;
  angle: number; // points toward track center
}

interface SceneryBoard {
  x: number;
  y: number;
  angle: number;
  w: number;
  colorA: string;
  colorB: string;
}

interface SceneryTireWall {
  points: { x: number; y: number }[];
  colorA: string;
  colorB: string;
}

interface SceneryGravelPatch {
  points: { x: number; y: number }[];
}

interface SceneryMarshalHut {
  x: number;
  y: number;
  angle: number;
}

interface TrackScenery {
  theme: TrackTheme;
  grandstands: SceneryGrandstand[];
  pitBuilding: SceneryPitBuilding | null;
  trees: SceneryTree[];
  buildings: SceneryBuilding[];
  lightPoles: SceneryLightPole[];
  boards: SceneryBoard[];
  tireWalls: SceneryTireWall[];
  gravelPatches: SceneryGravelPatch[];
  marshalHuts: SceneryMarshalHut[];
}

function createRng(seedStr: string): () => number {
  let h = 2166136261 >>> 0;
  for (let i = 0; i < seedStr.length; i++) {
    h ^= seedStr.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return () => {
    h += 0x6d2b79f5;
    let t = h;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function getTrackTheme(track: Track): TrackTheme {
  if (track.id === 'bahrain' || track.id === 'lusail') return 'desert';
  if (
    track.id === 'singapore' ||
    track.id === 'jeddah' ||
    track.id === 'las_vegas' ||
    track.id === 'yas_marina'
  ) {
    return 'city_night';
  }
  if (track.id === 'miami' || track.id === 'monaco' || track.id === 'baku') return 'coastal';
  if (track.id === 'zandvoort') return 'dunes';
  return 'forest';
}

function isClearOfTrack(
  samples: TrackGeometry['samples'],
  x: number,
  y: number,
  minDist: number,
): boolean {
  const minDistSq = minDist * minDist;
  for (let i = 0; i < samples.length; i += 2) {
    const dx = x - samples[i].x;
    const dy = y - samples[i].y;
    if (dx * dx + dy * dy < minDistSq) return false;
  }
  return true;
}

function isRectClearOfTrack(
  samples: TrackGeometry['samples'],
  cx: number,
  cy: number,
  angle: number,
  length: number,
  depth: number,
  clearance: number,
): boolean {
  const cos = Math.cos(angle);
  const sin = Math.sin(angle);
  const stepsX = Math.max(2, Math.ceil(length / 50));
  const halfL = length * 0.5;
  const halfD = depth * 0.5;
  for (let i = 0; i <= stepsX; i++) {
    const lx = -halfL + (i / stepsX) * length;
    for (const ly of [-halfD, 0, halfD]) {
      const px = cx + lx * cos - ly * sin;
      const py = cy + lx * sin + ly * cos;
      if (!isClearOfTrack(samples, px, py, clearance)) return false;
    }
  }
  return true;
}

function buildTrackScenery(geom: TrackGeometry, track: Track, palette: TrackPalette): TrackScenery {
  const theme = getTrackTheme(track);
  const rng = createRng(track.id);
  const { samples, roadWidth } = geom;
  const n = samples.length;

  const grandstands: SceneryGrandstand[] = [];
  const trees: SceneryTree[] = [];
  const buildings: SceneryBuilding[] = [];
  const lightPoles: SceneryLightPole[] = [];
  const boards: SceneryBoard[] = [];
  const tireWalls: SceneryTireWall[] = [];
  const gravelPatches: SceneryGravelPatch[] = [];
  const marshalHuts: SceneryMarshalHut[] = [];

  const crowdColors =
    theme === 'dunes'
      ? ['#F97316', '#FB923C', '#FACC15', '#FFFFFF', '#0EA5E9', '#1E293B']
      : theme === 'coastal'
        ? ['#06B6D4', '#F43F5E', '#FACC15', '#FFFFFF', '#38BDF8', '#E2E8F0']
        : ['#EF4444', '#FACC15', '#3B82F6', '#F8FAFC', '#10B981', '#F97316', '#E879F9', '#00C4B4'];

  const buildStand = (
    centerIdx: number,
    side: 1 | -1,
    length: number,
    depth: number,
    offsetDist: number,
    accentColor: string,
    roofColor: string,
  ): SceneryGrandstand | null => {
    const s = samples[((centerIdx % n) + n) % n];
    const angle = Math.atan2(s.ty, s.tx);
    const cx = s.x + s.nx * side * offsetDist;
    const cy = s.y + s.ny * side * offsetDist;
    const clearance = roadWidth * 0.5 + 32;
    if (!isRectClearOfTrack(samples, cx, cy, angle, length, depth, clearance)) {
      return null;
    }

    // Build rows of animated colorful spectators facing the track
    const fans: SceneryGrandstand['fans'] = [];
    const rows = Math.max(3, Math.floor((depth - 14) / 11));
    const cols = Math.max(8, Math.floor((length - 18) / 11));
    for (let r = 0; r < rows; r++) {
      // r=0 is front row near track
      const lyLocal = (r - (rows - 1) / 2) * 11;
      const ly = side > 0 ? lyLocal : -lyLocal;
      for (let c = 0; c < cols; c++) {
        if (rng() < 0.08) continue;
        const lx = -length * 0.46 + (c / Math.max(1, cols - 1)) * (length * 0.92);
        const flag = rng() < 0.075 ? crowdColors[Math.floor(rng() * crowdColors.length)] : undefined;
        fans.push({
          lx: lx + (rng() - 0.5) * 3,
          ly: ly + (rng() - 0.5) * 2.5,
          color: crowdColors[Math.floor(rng() * crowdColors.length)],
          phase: rng() * Math.PI * 2,
          flag,
        });
      }
    }

    return {
      x: cx,
      y: cy,
      angle,
      length,
      depth,
      roofColor,
      accentColor,
      fans,
    };
  };

  // 1) Main Start/Finish Grandstand + Pit Lane Building opposite each other
  const mainStandOffset = roadWidth * 0.5 + 94;
  let mainStand = buildStand(0, 1, 290, 62, mainStandOffset, palette.curbA, '#1E2430');
  let mainStandSide: 1 | -1 = 1;
  if (!mainStand) {
    mainStand = buildStand(0, -1, 290, 62, mainStandOffset, palette.curbA, '#1E2430');
    mainStandSide = -1;
  }
  if (!mainStand) {
    mainStand = buildStand(0, 1, 210, 52, roadWidth * 0.5 + 88, palette.curbA, '#1E2430');
    mainStandSide = 1;
  }
  if (mainStand) grandstands.push(mainStand);

  // Opposite pit building
  const pitSide = (mainStandSide * -1) as 1 | -1;
  let pitBuilding: SceneryPitBuilding | null = null;
  {
    const ps = samples[0];
    const angle = Math.atan2(ps.ty, ps.tx);
    const depth = 54;
    const length = 260;
    const offset = roadWidth * 0.5 + 88;
    const cx = ps.x + ps.nx * pitSide * offset;
    const cy = ps.y + ps.ny * pitSide * offset;
    if (isRectClearOfTrack(samples, cx, cy, angle, length, depth, roadWidth * 0.5 + 30)) {
      pitBuilding = { x: cx, y: cy, angle, length, depth, bays: 8, wallOffsetDir: pitSide };
    }
  }

  // 2) Additional grandstands around straights & scenic sections
  const standAccentPalette = [palette.curbA, '#00C4B4', '#F5B400', '#38BDF8', '#E11D48'];
  const standCount = 7;
  for (let i = 0; i < standCount; i++) {
    const idx = Math.floor(((i + 0.85) / (standCount + 0.5)) * n);
    if (idx < 14 || idx > n - 14) continue;
    const s = samples[idx];
    if (s.curvature > 0.25) continue;

    const trySides: (1 | -1)[] = rng() < 0.5 ? [1, -1] : [-1, 1];
    for (const side of trySides) {
      const length = 155 + rng() * 95;
      const depth = 48 + rng() * 14;
      const offset = roadWidth * 0.5 + 80 + rng() * 12;
      const accent = standAccentPalette[Math.floor(rng() * standAccentPalette.length)];
      const roof = palette.isNight ? '#19202C' : '#232B3A';
      const candidate = buildStand(idx, side, length, depth, offset, accent, roof);
      if (!candidate) continue;

      // Avoid overlapping existing grandstands or pit building
      const overlapsStand = grandstands.some(
        (g) => Math.hypot(g.x - candidate.x, g.y - candidate.y) < (g.length + candidate.length) * 0.52,
      );
      const overlapsPit =
        pitBuilding && Math.hypot(pitBuilding.x - candidate.x, pitBuilding.y - candidate.y) < 200;
      if (!overlapsStand && !overlapsPit) {
        grandstands.push(candidate);
        break;
      }
    }
  }

  // 3) Outer corner gravel runoff patches & tire barrier walls on high-curvature corners
  let i = 0;
  while (i < n) {
    if (samples[i].curvature > 0.14) {
      const start = i;
      while (i < n && samples[i].curvature > 0.11) i++;
      const end = Math.min(n - 1, i);
      if (end - start >= 3) {
        // Determine outer side of the turn via cross product of tangent[start] and tangent[end]
        const s0 = samples[start];
        const sMid = samples[Math.floor((start + end) / 2)];
        const s1 = samples[end];
        const cross = s0.tx * s1.ty - s0.ty * s1.tx;
        const outerSide: 1 | -1 = cross >= 0 ? -1 : 1;

        const gravelPts: { x: number; y: number }[] = [];
        const wallPts: { x: number; y: number }[] = [];
        for (let k = start; k <= end; k++) {
          const sk = samples[k];
          const gx = sk.x + sk.nx * outerSide * (roadWidth * 0.5 + 34);
          const gy = sk.y + sk.ny * outerSide * (roadWidth * 0.5 + 34);
          if (isClearOfTrack(samples, gx, gy, roadWidth * 0.5 + 14)) {
            gravelPts.push({ x: gx, y: gy });
          }
          const wx = sk.x + sk.nx * outerSide * (roadWidth * 0.5 + 56);
          const wy = sk.y + sk.ny * outerSide * (roadWidth * 0.5 + 56);
          if (isClearOfTrack(samples, wx, wy, roadWidth * 0.5 + 30)) {
            wallPts.push({ x: wx, y: wy });
          }
        }
        if (gravelPts.length >= 3) gravelPatches.push({ points: gravelPts });
        if (wallPts.length >= 3) {
          tireWalls.push({ points: wallPts, colorA: palette.curbA, colorB: palette.curbB });
        }

        // Marshal hut safely behind the apex barrier
        const mx = sMid.x + sMid.nx * outerSide * (roadWidth * 0.5 + 78);
        const my = sMid.y + sMid.ny * outerSide * (roadWidth * 0.5 + 78);
        if (isClearOfTrack(samples, mx, my, roadWidth * 0.5 + 52)) {
          const nearStand = grandstands.some((g) => Math.hypot(g.x - mx, g.y - my) < g.length * 0.55);
          if (!nearStand) {
            marshalHuts.push({ x: mx, y: my, angle: Math.atan2(sMid.ty, sMid.tx) });
          }
        }
      }
    } else {
      i++;
    }
  }

  // 4) Clean colored trackside boards along straights
  const boardColors: [string, string][] = [
    ['#E1262D', '#F8FAFC'],
    ['#00C4B4', '#0F172A'],
    ['#F5B400', '#182442'],
    ['#3B82F6', '#F8FAFC'],
    ['#16A34A', '#FACC15'],
  ];
  for (let idx = 8; idx < n; idx += 14) {
    const s = samples[idx];
    for (const side of [-1, 1] as const) {
      const bx = s.x + s.nx * side * (roadWidth * 0.5 + 24);
      const by = s.y + s.ny * side * (roadWidth * 0.5 + 24);
      if (!isClearOfTrack(samples, bx, by, roadWidth * 0.5 + 18)) continue;
      if (idx < 6 || idx > n - 6) continue;
      const pair = boardColors[(idx + (side > 0 ? 1 : 0)) % boardColors.length];
      boards.push({
        x: bx,
        y: by,
        angle: Math.atan2(s.ty, s.tx),
        w: 42,
        colorA: pair[0],
        colorB: pair[1],
      });
    }
  }

  // 5) Floodlight poles (prominent on night tracks, sparse lamp posts on day tracks)
  const poleStride = palette.isNight ? 10 : 22;
  for (let idx = 2; idx < n; idx += poleStride) {
    const s = samples[idx];
    const side: 1 | -1 = (Math.floor(idx / poleStride) % 2 === 0 ? 1 : -1) as 1 | -1;
    const px = s.x + s.nx * side * (roadWidth * 0.5 + 48);
    const py = s.y + s.ny * side * (roadWidth * 0.5 + 48);
    if (isClearOfTrack(samples, px, py, roadWidth * 0.5 + 32)) {
      lightPoles.push({
        x: px,
        y: py,
        angle: Math.atan2(s.y - py, s.x - px),
      });
    }
  }

  // Helper to check overlap with stands / pit building
  const isClearOfBuildings = (x: number, y: number, pad: number) => {
    for (const g of grandstands) {
      if (Math.hypot(g.x - x, g.y - y) < Math.hypot(g.length, g.depth) * 0.44 + pad) return false;
    }
    if (pitBuilding) {
      if (
        Math.hypot(pitBuilding.x - x, pitBuilding.y - y) <
        Math.hypot(pitBuilding.length, pitBuilding.depth) * 0.45 + pad
      ) {
        return false;
      }
    }
    for (const b of buildings) {
      if (Math.hypot(b.x - x, b.y - y) < Math.hypot(b.w, b.h) * 0.55 + pad) return false;
    }
    for (const m of marshalHuts) {
      if (Math.hypot(m.x - x, m.y - y) < 28 + pad) return false;
    }
    return true;
  };

  // 6) City skyline towers for night city tracks / coastal accents
  if (theme === 'city_night' || theme === 'coastal') {
    const bCount = theme === 'city_night' ? 38 : 16;
    const bBases =
      theme === 'city_night'
        ? ['#182032', '#1D273B', '#141A29', '#20263A']
        : ['#2B3446', '#323E52', '#263040'];
    const winColors =
      theme === 'city_night'
        ? ['#38BDF8', '#FACC15', '#E879F9', '#00C4B4', '#F8FAFC']
        : ['#E2E8F0', '#93C5FD', '#FEF08A'];

    let placed = 0;
    let attempts = 0;
    while (placed < bCount && attempts < bCount * 16) {
      attempts++;
      const s = samples[Math.floor(rng() * n)];
      const side: 1 | -1 = rng() < 0.5 ? 1 : -1;
      const dist = roadWidth * 0.5 + 150 + rng() * 210;
      const bx = s.x + s.nx * side * dist + (rng() - 0.5) * 45;
      const by = s.y + s.ny * side * dist + (rng() - 0.5) * 45;
      const w = 52 + rng() * 68;
      const h = 42 + rng() * 58;
      const angle = Math.atan2(s.ty, s.tx) + (rng() < 0.35 ? Math.PI * 0.5 : 0);

      if (!isClearOfTrack(samples, bx, by, roadWidth * 0.5 + Math.max(w, h) * 0.65 + 30)) continue;
      if (!isClearOfBuildings(bx, by, 18)) continue;

      const windows: SceneryBuilding['windows'] = [];
      const cols = Math.floor(w / 14);
      const rows = Math.floor(h / 14);
      for (let r = 0; r < rows; r++) {
        for (let c = 0; c < cols; c++) {
          if (rng() < 0.42) continue;
          windows.push({
            rx: -w * 0.38 + (c / Math.max(1, cols - 1)) * (w * 0.76),
            ry: -h * 0.36 + (r / Math.max(1, rows - 1)) * (h * 0.72),
            color: winColors[Math.floor(rng() * winColors.length)],
          });
        }
      }

      buildings.push({
        x: bx,
        y: by,
        w,
        h,
        angle,
        baseColor: bBases[Math.floor(rng() * bBases.length)],
        accentColor: winColors[Math.floor(rng() * winColors.length)],
        windows,
      });
      placed++;
    }
  }

  // 7) Natural scenery: lush tree groves, coastal palms, sand dunes & bushes
  const treeCount = theme === 'forest' ? 185 : theme === 'dunes' ? 115 : theme === 'desert' ? 68 : 95;
  let placedTrees = 0;
  let treeAttempts = 0;
  while (placedTrees < treeCount && treeAttempts < treeCount * 12) {
    treeAttempts++;
    const s = samples[Math.floor(rng() * n)];
    const side: 1 | -1 = rng() < 0.5 ? 1 : -1;
    const dist = roadWidth * 0.5 + 82 + rng() * 340;
    const tx = s.x + s.nx * side * dist + (rng() - 0.5) * 65;
    const ty = s.y + s.ny * side * dist + (rng() - 0.5) * 65;

    let r = 13 + rng() * 14;
    let kind: SceneryTree['kind'] = 'broad';
    let colorA = '#1E4D32';
    let colorB = '#2D6E46';

    if (theme === 'desert') {
      if (rng() < 0.45) {
        kind = 'dune';
        r = 28 + rng() * 26;
        colorA = '#3A2B1D';
        colorB = '#4A3623';
      } else {
        kind = 'palm';
        r = 14 + rng() * 8;
        colorA = '#254C33';
        colorB = '#3F7D4E';
      }
    } else if (theme === 'city_night' || theme === 'coastal') {
      kind = rng() < 0.72 ? 'palm' : 'bush';
      r = kind === 'palm' ? 14 + rng() * 9 : 8 + rng() * 6;
      colorA = theme === 'city_night' ? '#163D36' : '#1E5B45';
      colorB = theme === 'city_night' ? '#246356' : '#358F69';
    } else if (theme === 'dunes') {
      if (rng() < 0.5) {
        kind = 'dune';
        r = 24 + rng() * 24;
        colorA = '#4A432C';
        colorB = '#62593B';
      } else {
        kind = 'bush';
        r = 9 + rng() * 8;
        colorA = '#3B542F';
        colorB = '#567841';
      }
    } else {
      const roll = rng();
      if (roll < 0.45) {
        kind = 'pine';
        colorA = '#133824';
        colorB = '#22593B';
      } else if (roll < 0.85) {
        kind = 'broad';
        colorA = '#1B492C';
        colorB = '#2F7648';
      } else {
        kind = 'bush';
        r = 8 + rng() * 6;
        colorA = '#265836';
        colorB = '#3D8450';
      }
    }

    if (!isClearOfTrack(samples, tx, ty, roadWidth * 0.5 + r + 34)) continue;
    if (!isClearOfBuildings(tx, ty, r + 6)) continue;

    trees.push({
      x: tx,
      y: ty,
      r,
      kind,
      colorA,
      colorB,
      rot: rng() * Math.PI * 2,
    });
    placedTrees++;
  }

  return {
    theme,
    grandstands,
    pitBuilding,
    trees,
    buildings,
    lightPoles,
    boards,
    tireWalls,
    gravelPatches,
    marshalHuts,
  };
}

function drawSceneryGravelAndWalls(ctx: CanvasRenderingContext2D, scenery: TrackScenery) {
  // Gravel traps along high-curvature outer corners
  for (const patch of scenery.gravelPatches) {
    if (patch.points.length < 2) continue;
    ctx.save();
    ctx.beginPath();
    ctx.moveTo(patch.points[0].x, patch.points[0].y);
    for (let i = 1; i < patch.points.length; i++) {
      ctx.lineTo(patch.points[i].x, patch.points[i].y);
    }
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    ctx.strokeStyle = scenery.theme === 'desert' ? '#6D5438' : '#7C7462';
    ctx.lineWidth = 42;
    ctx.stroke();
    ctx.strokeStyle = scenery.theme === 'desert' ? '#8A6B47' : '#968D78';
    ctx.lineWidth = 30;
    ctx.stroke();
    ctx.restore();
  }

  // Alternating tire barriers behind gravel traps
  for (const wall of scenery.tireWalls) {
    if (wall.points.length < 2) continue;
    ctx.save();
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    ctx.beginPath();
    ctx.moveTo(wall.points[0].x, wall.points[0].y);
    for (let i = 1; i < wall.points.length; i++) {
      ctx.lineTo(wall.points[i].x, wall.points[i].y);
    }
    ctx.strokeStyle = 'rgba(0,0,0,0.38)';
    ctx.lineWidth = 15;
    ctx.stroke();

    ctx.strokeStyle = wall.colorB;
    ctx.lineWidth = 10;
    ctx.stroke();

    ctx.strokeStyle = wall.colorA;
    ctx.lineWidth = 10;
    ctx.setLineDash([14, 14]);
    ctx.stroke();
    ctx.restore();
  }
}

function drawSceneryBoards(ctx: CanvasRenderingContext2D, scenery: TrackScenery) {
  for (const b of scenery.boards) {
    ctx.save();
    ctx.translate(b.x, b.y);
    ctx.rotate(b.angle);
    ctx.fillStyle = 'rgba(0,0,0,0.38)';
    ctx.fillRect(-b.w / 2 + 1, -2.5, b.w, 6.5);
    ctx.fillStyle = b.colorA;
    ctx.fillRect(-b.w / 2, -3.5, b.w, 6);
    ctx.fillStyle = b.colorB;
    ctx.fillRect(-b.w * 0.25, -3.5, b.w * 0.5, 6);
    ctx.restore();
  }
}

function drawSceneryProps(
  ctx: CanvasRenderingContext2D,
  scenery: TrackScenery,
  isNight: boolean,
  timeSec: number,
) {
  // 1) Dunes (render behind trees & buildings)
  for (const t of scenery.trees) {
    if (t.kind !== 'dune') continue;
    ctx.save();
    ctx.translate(t.x, t.y);
    ctx.rotate(t.rot);
    ctx.fillStyle = t.colorA;
    ctx.beginPath();
    ctx.ellipse(0, 0, t.r * 1.4, t.r * 0.85, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = t.colorB;
    ctx.beginPath();
    ctx.ellipse(-t.r * 0.22, -t.r * 0.16, t.r * 0.9, t.r * 0.48, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  // 2) Pit Lane Garage Complex
  if (scenery.pitBuilding) {
    const pit = scenery.pitBuilding;
    ctx.save();
    ctx.translate(pit.x, pit.y);
    ctx.rotate(pit.angle);

    // Concrete apron
    ctx.fillStyle = '#313744';
    ctx.fillRect(-pit.length / 2 - 12, -pit.depth / 2 - 10, pit.length + 24, pit.depth + 20);

    // Roof shadow
    ctx.fillStyle = 'rgba(0,0,0,0.45)';
    ctx.fillRect(-pit.length / 2 + 5, -pit.depth / 2 + 6, pit.length, pit.depth);

    // Main garage roof deck
    ctx.fillStyle = '#1E2532';
    ctx.fillRect(-pit.length / 2, -pit.depth / 2, pit.length, pit.depth);
    ctx.strokeStyle = '#475569';
    ctx.lineWidth = 2;
    ctx.strokeRect(-pit.length / 2, -pit.depth / 2, pit.length, pit.depth);

    // Team garage bay doors & colored roof trims
    const bayColors = ['#00C4B4', '#1D4ED8', '#E1262D', '#F97316', '#16A34A', '#38BDF8', '#E11D48', '#FACC15'];
    const bayW = (pit.length - 16) / pit.bays;
    const edgeY = pit.wallOffsetDir > 0 ? -pit.depth / 2 : pit.depth / 2 - 8;
    for (let i = 0; i < pit.bays; i++) {
      const bx = -pit.length / 2 + 8 + i * bayW;
      ctx.fillStyle = bayColors[i % bayColors.length];
      ctx.fillRect(bx + 2, edgeY, bayW - 4, 8);
      // Skylight / roof vent
      ctx.fillStyle = '#2B3446';
      ctx.fillRect(bx + 5, -6, bayW - 10, 12);
    }

    // Subtle helipad/pit roof accent stripe
    ctx.fillStyle = 'rgba(255,255,255,0.12)';
    ctx.fillRect(-pit.length / 2 + 8, pit.wallOffsetDir > 0 ? pit.depth / 2 - 9 : -pit.depth / 2 + 3, pit.length - 16, 4);

    ctx.restore();
  }

  // 3) Grandstands with animated spectators & waving flags
  for (const g of scenery.grandstands) {
    ctx.save();
    ctx.translate(g.x, g.y);
    ctx.rotate(g.angle);

    // Ground plaza shadow
    ctx.fillStyle = 'rgba(0,0,0,0.48)';
    ctx.fillRect(-g.length / 2 + 5, -g.depth / 2 + 6, g.length, g.depth);

    // Concrete base / lower deck
    ctx.fillStyle = '#1B222E';
    ctx.fillRect(-g.length / 2, -g.depth / 2, g.length, g.depth);

    // Tiered seating stripes
    const tiers = 5;
    for (let t = 0; t < tiers; t++) {
      const ty = -g.depth / 2 + (t / tiers) * g.depth;
      ctx.fillStyle = t % 2 === 0 ? '#273142' : '#2E3A4F';
      ctx.fillRect(-g.length / 2 + 3, ty, g.length - 6, g.depth / tiers - 1);
    }

    // Spectators bobbing gently + waving colorful flags
    for (const fan of g.fans) {
      const bob = Math.sin(timeSec * 5.2 + fan.phase) * 1.1;
      ctx.fillStyle = fan.color;
      ctx.beginPath();
      ctx.arc(fan.lx, fan.ly + bob, 2.7, 0, Math.PI * 2);
      ctx.fill();
      if (fan.flag) {
        const wave = Math.sin(timeSec * 7.5 + fan.phase * 1.3) * 3.5;
        ctx.fillStyle = fan.flag;
        ctx.fillRect(fan.lx + 2, fan.ly - 4 + bob, 5.5 + wave * 0.35, 3.2);
      }
    }

    // Translucent roof canopy along back half so crowd stays vividly visible
    ctx.fillStyle = isNight ? 'rgba(18, 25, 38, 0.42)' : 'rgba(22, 30, 44, 0.28)';
    ctx.fillRect(-g.length / 2, -g.depth / 2, g.length, g.depth * 0.42);

    // Crisp colored accent fascia trim framing the grandstand
    ctx.fillStyle = g.accentColor;
    ctx.fillRect(-g.length / 2, -g.depth / 2, g.length, 4.5);
    ctx.fillRect(-g.length / 2, g.depth / 2 - 3.5, g.length, 3.5);

    ctx.strokeStyle = 'rgba(255,255,255,0.2)';
    ctx.lineWidth = 1.5;
    ctx.strokeRect(-g.length / 2, -g.depth / 2, g.length, g.depth);

    ctx.restore();
  }

  // 4) City skyline towers / coastal buildings
  for (const b of scenery.buildings) {
    ctx.save();
    ctx.translate(b.x, b.y);
    ctx.rotate(b.angle);

    ctx.fillStyle = 'rgba(0,0,0,0.45)';
    ctx.fillRect(-b.w / 2 + 7, -b.h / 2 + 8, b.w, b.h);

    ctx.fillStyle = b.baseColor;
    ctx.fillRect(-b.w / 2, -b.h / 2, b.w, b.h);

    ctx.strokeStyle = isNight ? `${b.accentColor}66` : 'rgba(255,255,255,0.16)';
    ctx.lineWidth = 2;
    ctx.strokeRect(-b.w / 2, -b.h / 2, b.w, b.h);

    // Rooftop windows / skylights
    for (const win of b.windows) {
      ctx.fillStyle = isNight ? win.color : `${win.color}66`;
      ctx.globalAlpha = isNight ? 0.72 : 0.45;
      ctx.fillRect(win.rx - 3, win.ry - 2.5, 6, 5);
    }
    ctx.globalAlpha = 1;

    // Rooftop AC unit detail
    ctx.fillStyle = 'rgba(255,255,255,0.08)';
    ctx.fillRect(-b.w * 0.16, -b.h * 0.14, b.w * 0.32, b.h * 0.28);

    ctx.restore();
  }

  // 5) Marshal huts
  for (const m of scenery.marshalHuts) {
    ctx.save();
    ctx.translate(m.x, m.y);
    ctx.rotate(m.angle);
    ctx.fillStyle = 'rgba(0,0,0,0.4)';
    ctx.fillRect(-8, -5, 18, 12);
    ctx.fillStyle = '#F8FAFC';
    ctx.fillRect(-9, -6, 18, 12);
    ctx.fillStyle = '#F59E0B';
    ctx.fillRect(-9, -6, 18, 3.5);
    ctx.restore();
  }

  // 6) Trees, palms & bushes
  for (const t of scenery.trees) {
    if (t.kind === 'dune') continue;
    ctx.save();
    ctx.translate(t.x, t.y);

    // Soft drop shadow
    ctx.fillStyle = 'rgba(0,0,0,0.34)';
    ctx.beginPath();
    ctx.arc(3.5, 4.5, t.r * 0.96, 0, Math.PI * 2);
    ctx.fill();

    if (t.kind === 'palm') {
      ctx.rotate(t.rot);
      const fronds = 7;
      for (let f = 0; f < fronds; f++) {
        const a = (f / fronds) * Math.PI * 2;
        ctx.save();
        ctx.rotate(a);
        ctx.fillStyle = f % 2 === 0 ? t.colorA : t.colorB;
        ctx.beginPath();
        ctx.ellipse(t.r * 0.55, 0, t.r * 0.65, t.r * 0.22, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }
      ctx.fillStyle = '#6B4F35';
      ctx.beginPath();
      ctx.arc(0, 0, 3.2, 0, Math.PI * 2);
      ctx.fill();
    } else if (t.kind === 'pine') {
      ctx.rotate(t.rot);
      ctx.fillStyle = t.colorA;
      ctx.beginPath();
      const spikes = 9;
      for (let s = 0; s < spikes * 2; s++) {
        const rad = s % 2 === 0 ? t.r * 1.08 : t.r * 0.68;
        const a = (s / (spikes * 2)) * Math.PI * 2;
        const px = Math.cos(a) * rad;
        const py = Math.sin(a) * rad;
        if (s === 0) ctx.moveTo(px, py);
        else ctx.lineTo(px, py);
      }
      ctx.closePath();
      ctx.fill();

      ctx.fillStyle = t.colorB;
      ctx.beginPath();
      ctx.arc(-t.r * 0.14, -t.r * 0.14, t.r * 0.48, 0, Math.PI * 2);
      ctx.fill();
    } else {
      ctx.fillStyle = t.colorA;
      ctx.beginPath();
      ctx.arc(0, 0, t.r, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = t.colorB;
      ctx.beginPath();
      ctx.arc(-t.r * 0.22, -t.r * 0.2, t.r * 0.62, 0, Math.PI * 2);
      ctx.fill();
    }

    ctx.restore();
  }

  // 7) Floodlight poles & night light cones
  for (const pole of scenery.lightPoles) {
    ctx.save();
    ctx.translate(pole.x, pole.y);
    ctx.rotate(pole.angle);

    if (isNight) {
      const grad = ctx.createRadialGradient(22, 0, 4, 34, 0, 72);
      grad.addColorStop(0, 'rgba(255, 248, 220, 0.28)');
      grad.addColorStop(0.5, 'rgba(200, 225, 255, 0.08)');
      grad.addColorStop(1, 'rgba(200, 225, 255, 0)');
      ctx.fillStyle = grad;
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.arc(0, 0, 96, -0.6, 0.6);
      ctx.closePath();
      ctx.fill();
    }

    ctx.fillStyle = '#0F172A';
    ctx.beginPath();
    ctx.arc(0, 0, 5.2, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = isNight ? '#FEF08A' : '#CBD5E1';
    ctx.fillRect(1.5, -5.5, 3.2, 11);
    ctx.restore();
  }
}

function drawStartGantry(
  ctx: CanvasRenderingContext2D,
  geom: TrackGeometry,
  litCount: number,
  isLightsOut: boolean,
  phase: RacePhase,
) {
  const sf = geom.samples[0];
  const sfAngle = Math.atan2(sf.ty, sf.tx);
  const span = geom.roadWidth + 30;

  ctx.save();
  ctx.translate(sf.x, sf.y);
  ctx.rotate(sfAngle);

  // Subtle bridge shadow cast on track
  ctx.fillStyle = 'rgba(0,0,0,0.28)';
  ctx.fillRect(6, -span / 2, 14, span);

  // Support pylons on both edges
  ctx.fillStyle = '#1E2430';
  ctx.fillRect(-10, -span / 2 - 8, 20, 14);
  ctx.fillRect(-10, span / 2 - 6, 20, 14);

  // Overhead truss beam
  ctx.fillStyle = '#111620';
  ctx.fillRect(-8, -span / 2, 16, span);
  ctx.fillStyle = '#E1262D';
  ctx.fillRect(-8, -span / 2, 4, span);
  ctx.fillStyle = '#F8FAFC';
  ctx.fillRect(4, -span / 2, 4, span);

  // Live 5-light pod bar mounted across the gantry
  const podCount = 5;
  for (let i = 0; i < podCount; i++) {
    const py = -((podCount - 1) / 2) * 16 + i * 16;
    const isLit = phase === 'COUNTDOWN' && !isLightsOut && i < litCount;
    ctx.fillStyle = isLit ? '#FF2A32' : '#2D3442';
    if (isLit) {
      ctx.shadowColor = '#FF2A32';
      ctx.shadowBlur = 10;
    }
    ctx.beginPath();
    ctx.arc(0, py, 4.2, 0, Math.PI * 2);
    ctx.fill();
    ctx.shadowBlur = 0;
  }

  ctx.restore();
}

function getTrackPalette(track: Track): TrackPalette {
  if (track.id === 'spa') {
    return {
      ground: '#16241B',
      groundAccent: '#1E3125',
      asphalt: '#242934',
      asphaltEdge: '#3B4252',
      curbA: '#DC2626',
      curbB: '#FACC15',
      isNight: false,
    };
  }
  if (track.id === 'interlagos') {
    return {
      ground: '#1A291C',
      groundAccent: '#233824',
      asphalt: '#262B35',
      asphaltEdge: '#3D4454',
      curbA: '#16A34A',
      curbB: '#FACC15',
      isNight: false,
    };
  }
  if (track.id === 'miami' || track.id === 'yas_marina') {
    const night = track.id === 'yas_marina';
    return {
      ground: night ? '#111622' : '#122C34',
      groundAccent: night ? '#171F30' : '#0EA5A4',
      asphalt: '#222731',
      asphaltEdge: '#3A4352',
      curbA: '#06B6D4',
      curbB: '#F1F5F9',
      isNight: night,
    };
  }
  if (track.id === 'bahrain' || track.id === 'lusail') {
    return {
      ground: '#1E1712',
      groundAccent: '#2B2017',
      asphalt: '#23262E',
      asphaltEdge: '#3B404C',
      curbA: '#E11D48',
      curbB: '#F8FAFC',
      isNight: true,
    };
  }
  if (track.id === 'singapore' || track.id === 'jeddah' || track.id === 'las_vegas') {
    return {
      ground: '#0E1118',
      groundAccent: '#151A26',
      asphalt: '#222733',
      asphaltEdge: '#3B4457',
      curbA: '#EF4444',
      curbB: '#F8FAFC',
      isNight: true,
    };
  }
  if (track.id === 'zandvoort') {
    return {
      ground: '#2B281B',
      groundAccent: '#3B3623',
      asphalt: '#262B36',
      asphaltEdge: '#3E4656',
      curbA: '#EA580C',
      curbB: '#F8FAFC',
      isNight: false,
    };
  }
  if (track.id === 'monaco' || track.id === 'baku') {
    return {
      ground: '#17202C',
      groundAccent: '#1E2A3A',
      asphalt: '#262B36',
      asphaltEdge: '#434C5E',
      curbA: '#DC2626',
      curbB: '#F8FAFC',
      isNight: false,
    };
  }
  return {
    ground: '#16241B',
    groundAccent: '#1F3126',
    asphalt: '#252A35',
    asphaltEdge: '#3E4556',
    curbA: '#DC2626',
    curbB: '#F4F5F7',
    isNight: false,
  };
}

function formatTime(ms: number): string {
  const safe = Math.max(0, ms);
  const minutes = Math.floor(safe / 60000);
  const seconds = Math.floor((safe % 60000) / 1000);
  const hundredths = Math.floor((safe % 1000) / 10);
  return `${minutes}:${String(seconds).padStart(2, '0')}.${String(hundredths).padStart(2, '0')}`;
}

function getRecordStorageKey(trackId: string): string {
  return `duel_na_stazi_record_${trackId}`;
}

function readTrackRecord(trackId: string): number | null {
  try {
    const val = localStorage.getItem(getRecordStorageKey(trackId));
    if (!val) return null;
    const num = Number(val);
    return Number.isFinite(num) && num > 0 ? num : null;
  } catch {
    return null;
  }
}

function saveTrackRecord(trackId: string, ms: number) {
  try {
    localStorage.setItem(getRecordStorageKey(trackId), String(Math.round(ms)));
  } catch {
    // Ignore storage quota errors
  }
}

function createStartingCar(
  geom: TrackGeometry,
  offsetBackSamples: number,
  lateralOffset: number,
): CarState {
  const n = geom.samples.length;
  const idx = (n - offsetBackSamples) % n;
  const s = geom.samples[idx];
  const angle = Math.atan2(s.ty, s.tx);

  return {
    x: s.x + s.nx * lateralOffset,
    y: s.y + s.ny * lateralOffset,
    angle,
    speed: 0,
    steerAngle: 0,
    trackIdx: idx,
    maxCheckpointIdx: 0,
    lap: 1,
    finished: false,
    finishTimeMs: 0,
    lapStartMs: 0,
    bestLapMs: null,
    progress: -offsetBackSamples / n,
    drsCharge: 65,
    isBoosting: false,
    aiBoostTimer: 0,
    aiBoostCooldown: 1.5 + Math.random() * 2.5,
    offTrack: false,
    lateralOffset,
    targetOffset: lateralOffset,
    gear: 1,
    shiftTimer: 0,
  };
}

function drawF1Car(
  ctx: CanvasRenderingContext2D,
  car: CarState,
  livery: CarLivery,
  isBoosting: boolean,
  isBraking: boolean,
) {
  ctx.save();
  ctx.translate(car.x, car.y);
  ctx.rotate(car.angle);

  // Soft ground contact shadow
  ctx.fillStyle = 'rgba(0, 0, 0, 0.45)';
  ctx.beginPath();
  ctx.ellipse(-2, 4, 27, 11.5, 0, 0, Math.PI * 2);
  ctx.fill();

  // Boost exhaust flame
  if (isBoosting) {
    const flameLen = 14 + Math.random() * 14;
    const grad = ctx.createLinearGradient(-24, 0, -24 - flameLen, 0);
    grad.addColorStop(0, livery.flameA);
    grad.addColorStop(0.55, livery.flameB);
    grad.addColorStop(1, 'rgba(255, 100, 30, 0)');
    ctx.fillStyle = grad;
    ctx.beginPath();
    ctx.moveTo(-24, -4);
    ctx.lineTo(-24 - flameLen, 0);
    ctx.lineTo(-24, 4);
    ctx.closePath();
    ctx.fill();
  }

  const { primary, secondary, accent, trim } = livery;

  // Rear wheels
  ctx.fillStyle = '#111318';
  ctx.fillRect(-21, -13, 12, 5.8);
  ctx.fillRect(-21, 7.2, 12, 5.8);

  // Front wheels (pivoting cleanly when steering)
  const frontSteer = car.steerAngle * 0.45;
  [-9.8, 9.8].forEach((wy) => {
    ctx.save();
    ctx.translate(14, wy);
    ctx.rotate(frontSteer);
    ctx.fillStyle = '#111318';
    ctx.fillRect(-5.5, -2.5, 11, 5);
    ctx.restore();
  });

  // Tire sidewalls (colored ring hint)
  ctx.fillStyle = '#1E232D';
  ctx.fillRect(-19, -12, 8, 1);
  ctx.fillRect(-19, 11, 8, 1);

  // Rear wing
  ctx.fillStyle = secondary;
  ctx.fillRect(-25.5, -10.5, 5.5, 21);
  ctx.fillStyle = accent;
  ctx.fillRect(-25.5, -10.5, 2.2, 21);
  if (isBoosting) {
    ctx.fillStyle = '#FFFFFF';
    ctx.fillRect(-24.8, -8.5, 1.4, 17);
  }

  // Brake rain light flash
  if (isBraking) {
    ctx.fillStyle = '#FF2A32';
    ctx.shadowColor = '#FF2A32';
    ctx.shadowBlur = 10;
    ctx.fillRect(-27, -2.2, 2.4, 4.4);
    ctx.shadowBlur = 0;
  }

  // Floor & sidepods
  ctx.fillStyle = secondary;
  ctx.beginPath();
  ctx.moveTo(-19, -8.5);
  ctx.lineTo(2, -9.5);
  ctx.lineTo(10, -4.5);
  ctx.lineTo(10, 4.5);
  ctx.lineTo(2, 9.5);
  ctx.lineTo(-19, 8.5);
  ctx.closePath();
  ctx.fill();

  // Main painted body / engine cover / nose cone
  ctx.fillStyle = primary;
  ctx.beginPath();
  ctx.moveTo(-21, -3.5);
  ctx.lineTo(-9, -6.5);
  ctx.lineTo(5, -5.5);
  ctx.lineTo(23.5, -2.1);
  ctx.lineTo(25.5, 0);
  ctx.lineTo(23.5, 2.1);
  ctx.lineTo(5, 5.5);
  ctx.lineTo(-9, 6.5);
  ctx.lineTo(-21, 3.5);
  ctx.closePath();
  ctx.fill();

  // Accent livery stripes along sidepods & nose
  ctx.fillStyle = accent;
  ctx.beginPath();
  ctx.moveTo(-14, -5.6);
  ctx.lineTo(4, -5.2);
  ctx.lineTo(4, -3.1);
  ctx.lineTo(-14, -3.5);
  ctx.closePath();
  ctx.fill();
  ctx.beginPath();
  ctx.moveTo(-14, 5.6);
  ctx.lineTo(4, 5.2);
  ctx.lineTo(4, 3.1);
  ctx.lineTo(-14, 3.5);
  ctx.closePath();
  ctx.fill();

  // Nose tip trim
  ctx.fillStyle = trim;
  ctx.fillRect(15, -2, 6, 4);

  // Front wing
  ctx.fillStyle = secondary;
  ctx.beginPath();
  ctx.moveTo(20, -11.5);
  ctx.lineTo(26.5, -9.5);
  ctx.lineTo(26.5, 9.5);
  ctx.lineTo(20, 11.5);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = accent;
  ctx.fillRect(25, -10.5, 1.5, 21);

  // Cockpit + Halo + Driver Helmet
  ctx.fillStyle = '#0D0F14';
  ctx.beginPath();
  ctx.ellipse(-1, 0, 6.2, 3.3, 0, 0, Math.PI * 2);
  ctx.fill();

  // Helmet
  ctx.fillStyle = livery.helmet;
  ctx.beginPath();
  ctx.arc(-2.5, 0, 2.7, 0, Math.PI * 2);
  ctx.fill();

  // Halo strut
  ctx.strokeStyle = '#D5DAE2';
  ctx.lineWidth = 1.2;
  ctx.beginPath();
  ctx.moveTo(-1.5, -3.2);
  ctx.quadraticCurveTo(5.8, -2.5, 6.5, 0);
  ctx.quadraticCurveTo(5.8, 2.5, -1.5, 3.2);
  ctx.stroke();

  ctx.restore();
}

function buildTrackPickups(geom: TrackGeometry): BoostPickup[] {
  const { samples, roadWidth } = geom;
  const n = samples.length;
  const count = 6;
  const pickups: BoostPickup[] = [];

  for (let i = 0; i < count; i++) {
    // Space evenly starting well past the launch grid
    const idx = Math.floor(((i + 0.55) / count) * n) % n;
    const s = samples[idx];
    const side = i % 2 === 0 ? -1 : 1;
    const lateral = side * roadWidth * 0.2;
    pickups.push({
      id: i,
      x: s.x + s.nx * lateral,
      y: s.y + s.ny * lateral,
      active: true,
      respawnTimer: 0,
      phaseOffset: i * 1.1,
    });
  }
  return pickups;
}

function drawRedBullCanPickup(ctx: CanvasRenderingContext2D, p: BoostPickup, timeSec: number) {
  const pulse = 1 + Math.sin(timeSec * 4.5 + p.phaseOffset) * 0.14;
  const bob = Math.sin(timeSec * 3.6 + p.phaseOffset) * 2.5;

  ctx.save();
  ctx.translate(p.x, p.y);

  // Pulsing ground target ring
  ctx.strokeStyle = 'rgba(245, 180, 0, 0.55)';
  ctx.lineWidth = 2.4;
  ctx.beginPath();
  ctx.arc(0, 0, 21 * pulse, 0, Math.PI * 2);
  ctx.stroke();

  ctx.fillStyle = 'rgba(225, 38, 45, 0.16)';
  ctx.beginPath();
  ctx.arc(0, 0, 20, 0, Math.PI * 2);
  ctx.fill();

  // Red Bull energy can tilted slightly for crisp silhouette
  ctx.translate(0, bob);
  ctx.rotate(-0.24);

  // Soft shadow
  ctx.fillStyle = 'rgba(0,0,0,0.45)';
  ctx.beginPath();
  ctx.ellipse(2, 13, 8, 3.5, 0, 0, Math.PI * 2);
  ctx.fill();

  // Can body clipped rounded rect
  const w = 14;
  const h = 24;
  ctx.save();
  ctx.beginPath();
  ctx.roundRect(-w / 2, -h / 2, w, h, 2.5);
  ctx.clip();

  // Diagonal blue & silver Red Bull quarters
  ctx.fillStyle = '#0F3D91';
  ctx.fillRect(-w / 2, -h / 2, w, h);
  ctx.fillStyle = '#DCE3EC';
  ctx.beginPath();
  ctx.moveTo(0, -h / 2);
  ctx.lineTo(w / 2, -h / 2);
  ctx.lineTo(w / 2, 0);
  ctx.lineTo(0, 0);
  ctx.closePath();
  ctx.fill();
  ctx.beginPath();
  ctx.moveTo(-w / 2, 0);
  ctx.lineTo(0, 0);
  ctx.lineTo(0, h / 2);
  ctx.lineTo(-w / 2, h / 2);
  ctx.closePath();
  ctx.fill();

  // Golden sun disc + red bull accent flash
  ctx.fillStyle = '#FACC15';
  ctx.beginPath();
  ctx.arc(0, 0, 3.8, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#E1262D';
  ctx.fillRect(-w / 2, -h / 2, w, 3);
  ctx.fillRect(-5.2, -1.2, 4.2, 2.2);
  ctx.fillRect(1, -1.2, 4.2, 2.2);
  ctx.restore();

  // Crisp aluminum top rim & border
  ctx.strokeStyle = '#F8FAFC';
  ctx.lineWidth = 1.2;
  ctx.beginPath();
  ctx.roundRect(-w / 2, -h / 2, w, h, 2.5);
  ctx.stroke();

  ctx.fillStyle = '#E2E8F0';
  ctx.fillRect(-w / 2 + 1, -h / 2 - 1.5, w - 2, 2.4);

  ctx.restore();
}

function drawMercedesLogoPickup(ctx: CanvasRenderingContext2D, p: BoostPickup, timeSec: number) {
  const pulse = 1 + Math.sin(timeSec * 4.5 + p.phaseOffset) * 0.14;
  const bob = Math.sin(timeSec * 3.6 + p.phaseOffset) * 2.2;

  ctx.save();
  ctx.translate(p.x, p.y);

  // Pulsing teal halo ring
  ctx.strokeStyle = 'rgba(0, 196, 180, 0.62)';
  ctx.lineWidth = 2.4;
  ctx.beginPath();
  ctx.arc(0, 0, 21 * pulse, 0, Math.PI * 2);
  ctx.stroke();

  ctx.fillStyle = 'rgba(0, 196, 180, 0.16)';
  ctx.beginPath();
  ctx.arc(0, 0, 20, 0, Math.PI * 2);
  ctx.fill();

  ctx.translate(0, bob);

  // Emblem disc
  ctx.fillStyle = '#0D1219';
  ctx.beginPath();
  ctx.arc(0, 0, 13.5, 0, Math.PI * 2);
  ctx.fill();

  // Outer silver ring
  ctx.strokeStyle = '#EEF2F7';
  ctx.lineWidth = 2.2;
  ctx.beginPath();
  ctx.arc(0, 0, 13, 0, Math.PI * 2);
  ctx.stroke();

  // Three-pointed star
  const rOuter = 11.2;
  const rInner = 2.2;
  ctx.fillStyle = '#FFFFFF';
  ctx.beginPath();
  for (let i = 0; i < 3; i++) {
    const a = -Math.PI / 2 + (i * Math.PI * 2) / 3;
    const aL = a - 0.55;
    const aR = a + 0.55;
    if (i === 0) ctx.moveTo(Math.cos(a) * rOuter, Math.sin(a) * rOuter);
    else ctx.lineTo(Math.cos(a) * rOuter, Math.sin(a) * rOuter);
    ctx.lineTo(Math.cos(aR) * rInner, Math.sin(aR) * rInner);
    ctx.lineTo(Math.cos(aL) * rInner, Math.sin(aL) * rInner);
  }
  ctx.closePath();
  ctx.fill();

  ctx.fillStyle = '#00C4B4';
  ctx.beginPath();
  ctx.arc(0, 0, 1.5, 0, Math.PI * 2);
  ctx.fill();

  ctx.restore();
}

export function RaceView({
  playerDriver,
  track,
  totalLaps,
  weather,
  difficulty = 'hard',
  characterConfig,
  playerName,
  isTournament = false,
  tournamentName,
  tournamentRound = 1,
  tournamentTotal = 1,
  startGridPosition = 10,
  muted,
  onToggleMute,
  onOpenCreator,
  onExitToTrack,
  onExitToDriver,
  onTournamentNext,
  onPodiumStart,
  onNextGame,
}: RaceViewProps) {
  const activeDifficulty =
    DIFFICULTY_OPTIONS.find((d) => d.id === difficulty) ?? DIFFICULTY_OPTIONS[2];
  const rivalDriver = DRIVERS.find((d) => d.id !== playerDriver.id) ?? DRIVERS[0];
  const playerLivery = useMemo(() => getDriverLivery(playerDriver), [playerDriver]);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const minimapCanvasRef = useRef<HTMLCanvasElement | null>(null);
  const engineAudioRef = useRef<RaceEngineAudio | null>(null);
  const mutedRef = useRef(muted);
  const phaseRef = useRef<RacePhase>('COUNTDOWN');
  const lightsOutAtRef = useRef<number | null>(null);
  const raceStartPerfRef = useRef<number>(0);

  const keysRef = useRef({
    up: false,
    down: false,
    left: false,
    right: false,
    boost: false,
  });

  const [litCount, setLitCount] = useState(0);
  const [isLightsOut, setIsLightsOut] = useState(false);
  const [showGoFlash, setShowGoFlash] = useState(false);
  const [countdownKey, setCountdownKey] = useState(0);
  const currentGridPosRef = useRef<number>(Math.max(1, Math.min(10, startGridPosition)));
  const heartsRef = useRef<number>(MAX_HEARTS);
  const gearRef = useRef<number>(1);
  const collisionCooldownRef = useRef<number>(0);
  const [collisionFlash, setCollisionFlash] = useState<string | null>(null);
  const collisionTimerRef = useRef<number | null>(null);
  const slippingRef = useRef<boolean>(false);

  const [hud, setHud] = useState<HudSnapshot>({
    phase: 'COUNTDOWN',
    position: Math.max(1, Math.min(10, startGridPosition)),
    totalCars: 10,
    lap: 1,
    speedKmh: 0,
    raceTimeMs: 0,
    currentLapMs: 0,
    bestLapMs: null,
    gapSeconds: 0,
    drsCharge: 65,
    isBoosting: false,
    offTrack: false,
    isSlipping: false,
    hearts: MAX_HEARTS,
    gear: 1,
    inRedline: false,
    startGridPos: Math.max(1, Math.min(10, startGridPosition)),
    playerFinishMs: 0,
    rivalFinishMs: 0,
    playerBestLapMs: null,
    recordLapMs: readTrackRecord(track.id),
    newRecord: false,
  });

  const onPodiumStartRef = useRef(onPodiumStart);
  onPodiumStartRef.current = onPodiumStart;
  const isPodiumVisible = hud.phase === 'FINISHED' && hud.position === 1;
  useEffect(() => {
    if (isPodiumVisible) {
      onPodiumStartRef.current?.();
    }
  }, [isPodiumVisible]);

  const geomRef = useRef<TrackGeometry | null>(null);
  const sceneryRef = useRef<TrackScenery | null>(null);
  const litCountRef = useRef(0);
  const isLightsOutRef = useRef(false);
  const playerCarRef = useRef<CarState | null>(null);
  const aiCarsRef = useRef<AiCarEntry[]>([]);
  const pickupsRef = useRef<BoostPickup[]>([]);
  const particlesRef = useRef<Particle[]>([]);
  const rainDropsRef = useRef<{ x: number; y: number; len: number; speed: number }[]>([]);
  const camRef = useRef({ x: 0, y: 0 });
  const elapsedRaceMsRef = useRef(0);
  const recordRef = useRef<number | null>(readTrackRecord(track.id));
  const newRecordRef = useRef(false);
  const [pickupFlash, setPickupFlash] = useState<string | null>(null);
  const pickupTimerRef = useRef<number | null>(null);

  useEffect(() => {
    litCountRef.current = litCount;
    isLightsOutRef.current = isLightsOut;
  }, [litCount, isLightsOut]);

  useEffect(() => {
    mutedRef.current = muted;
    if (muted) {
      engineAudioRef.current?.stop();
    }
  }, [muted]);

  // Helper to reset cars & start fresh 5-red-lights countdown
  function initRaceState(overrideGridPos?: number) {
    const startPos = Math.max(1, Math.min(10, overrideGridPos ?? currentGridPosRef.current));
    currentGridPosRef.current = startPos;
    const playerSlot = startPos - 1; // 0 = P1 pole, 9 = P10 back

    const geom = buildTrackGeometry(track);
    geomRef.current = geom;
    sceneryRef.current = buildTrackScenery(geom, track, getTrackPalette(track));

    // Build full 10-car F1 staggered grid; player starts in startPos (P1 after win, P10 otherwise)
    const aiDefs: Omit<AiCarEntry, 'car' | 'preferredLane'>[] = [
      {
        id: rivalDriver.id,
        name: rivalDriver.fullName,
        shortName: rivalDriver.firstName,
        number: String(rivalDriver.number),
        paceFactor: 1.022,
        livery: getDriverLivery(rivalDriver),
      },
      ...F1_GRID_EXTRAS,
    ];

    const availableSlots: number[] = [];
    for (let s = 0; s < 10; s++) {
      if (s !== playerSlot) availableSlots.push(s);
    }

    const laneMag = geom.roadWidth * 0.22;
    const aiCars: AiCarEntry[] = aiDefs.map((def, idx) => {
      const slot = availableSlots[idx];
      const side = slot % 2 === 0 ? -1 : 1;
      const lateral = side * laneMag;
      const backSamples = 2 + slot * 2;
      const car = createStartingCar(geom, backSamples, lateral);
      car.drsCharge = 55;
      car.aiBoostCooldown = 1.4 + idx * 0.35 + Math.random() * 1.4;
      return {
        ...def,
        preferredLane: lateral,
        car,
      };
    });

    const playerSide = playerSlot % 2 === 0 ? -1 : 1;
    const playerStart = createStartingCar(geom, 2 + playerSlot * 2, playerSide * laneMag);
    playerStart.drsCharge = startPos === 1 ? 50 : 65;

    playerCarRef.current = playerStart;
    aiCarsRef.current = aiCars;
    pickupsRef.current = buildTrackPickups(geom);
    particlesRef.current = [];
    camRef.current = { x: playerStart.x, y: playerStart.y };
    elapsedRaceMsRef.current = 0;
    lightsOutAtRef.current = null;
    newRecordRef.current = false;
    recordRef.current = readTrackRecord(track.id);
    heartsRef.current = MAX_HEARTS;
    gearRef.current = 1;
    collisionCooldownRef.current = 0.85;
    slippingRef.current = false;
    setPickupFlash(null);
    setCollisionFlash(null);

    rainDropsRef.current = Array.from({ length: 85 }, () => ({
      x: Math.random() * 1600,
      y: Math.random() * 1000,
      len: 12 + Math.random() * 14,
      speed: 520 + Math.random() * 280,
    }));

    phaseRef.current = 'COUNTDOWN';
    setLitCount(0);
    setIsLightsOut(false);
    setShowGoFlash(false);
    setHud({
      phase: 'COUNTDOWN',
      position: startPos,
      totalCars: 10,
      lap: 1,
      speedKmh: 0,
      raceTimeMs: 0,
      currentLapMs: 0,
      bestLapMs: null,
      gapSeconds: startPos === 1 ? 0 : -1.8,
      drsCharge: playerStart.drsCharge,
      isBoosting: false,
      offTrack: false,
      isSlipping: false,
      hearts: MAX_HEARTS,
      gear: 1,
      inRedline: false,
      startGridPos: startPos,
      playerFinishMs: 0,
      rivalFinishMs: 0,
      playerBestLapMs: null,
      recordLapMs: recordRef.current,
      newRecord: false,
    });
    engineAudioRef.current?.stop();
  }

  function shiftGear(delta: -1 | 1) {
    if (phaseRef.current !== 'RACING' && phaseRef.current !== 'COUNTDOWN') return;
    const next = Math.max(1, Math.min(6, gearRef.current + delta));
    if (next !== gearRef.current) {
      const wasUp = next > gearRef.current;
      gearRef.current = next;
      if (playerCarRef.current) {
        playerCarRef.current.gear = next;
        // Brief authentic shift-cut torque pause when changing gears
        playerCarRef.current.shiftTimer = wasUp ? 0.13 : 0.08;
        if (wasUp && playerCarRef.current.speed > 70) {
          particlesRef.current.push({
            x: playerCarRef.current.x - Math.cos(playerCarRef.current.angle) * 20,
            y: playerCarRef.current.y - Math.sin(playerCarRef.current.angle) * 20,
            vx: -Math.cos(playerCarRef.current.angle) * 55 + (Math.random() - 0.5) * 18,
            vy: -Math.sin(playerCarRef.current.angle) * 55 + (Math.random() - 0.5) * 18,
            life: 0,
            maxLife: 0.22,
            size: 4.5,
            color: '#FDE047',
          });
        }
      }
      playSelectSound(mutedRef.current);
      setHud((prev) => ({ ...prev, gear: next }));
    }
  }

  function handleRestart(overridePos?: number) {
    initRaceState(overridePos);
    setCountdownKey((k) => k + 1);
  }

  function handleTogglePause() {
    if (phaseRef.current === 'RACING') {
      phaseRef.current = 'PAUSED';
      engineAudioRef.current?.stop();
      setHud((prev) => ({ ...prev, phase: 'PAUSED' }));
    } else if (phaseRef.current === 'PAUSED') {
      phaseRef.current = 'RACING';
      setHud((prev) => ({ ...prev, phase: 'RACING' }));
    }
  }

  // Initialize once on mount / track / grid position change
  useEffect(() => {
    engineAudioRef.current = new RaceEngineAudio();
    initRaceState(startGridPosition);

    return () => {
      engineAudioRef.current?.stop();
      if (pickupTimerRef.current !== null) {
        window.clearTimeout(pickupTimerRef.current);
      }
      if (collisionTimerRef.current !== null) {
        window.clearTimeout(collisionTimerRef.current);
      }
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [track.id, playerDriver.id, totalLaps, weather, startGridPosition]);

  // Authentic Formula 1 5-Red-Lights sequence
  useEffect(() => {
    if (phaseRef.current !== 'COUNTDOWN') return;
    const timers: number[] = [];

    for (let i = 1; i <= 5; i++) {
      timers.push(
        window.setTimeout(() => {
          if (phaseRef.current !== 'COUNTDOWN') return;
          setLitCount(i);
          playLightBeep(mutedRef.current, i - 1);
        }, 550 + (i - 1) * 950),
      );
    }

    // Authentic randomized hold before Lights Out (1.0s to 2.2s after 5th red light)
    const holdDelay = 1050 + Math.random() * 1150;
    const lightsOutMs = 550 + 4 * 950 + holdDelay;

    timers.push(
      window.setTimeout(() => {
        if (phaseRef.current !== 'COUNTDOWN') return;
        setIsLightsOut(true);
        setShowGoFlash(true);
        playLightsOutSound(mutedRef.current);
        phaseRef.current = 'RACING';
        raceStartPerfRef.current = performance.now();
        lightsOutAtRef.current = raceStartPerfRef.current;
        if (playerCarRef.current) playerCarRef.current.lapStartMs = 0;
        for (const entry of aiCarsRef.current) {
          entry.car.lapStartMs = 0;
        }
        setHud((prev) => ({ ...prev, phase: 'RACING' }));
      }, lightsOutMs),
    );

    timers.push(
      window.setTimeout(() => {
        setShowGoFlash(false);
      }, lightsOutMs + 950),
    );

    return () => {
      timers.forEach((id) => window.clearTimeout(id));
    };
  }, [countdownKey, track.id]);

  // Keyboard controls: Arrows/W drive, A/D gears (1-6), Space brake, Shift boost
  useEffect(() => {
    function onKeyDown(e: KeyboardEvent) {
      const code = e.code;
      if (
        code === 'ArrowUp' ||
        code === 'ArrowDown' ||
        code === 'ArrowLeft' ||
        code === 'ArrowRight' ||
        code === 'Space'
      ) {
        e.preventDefault();
      }
      if (code === 'ArrowUp' || code === 'KeyW') keysRef.current.up = true;
      if (code === 'ArrowDown' || code === 'KeyS' || code === 'Space') keysRef.current.down = true;
      if (code === 'ArrowLeft') keysRef.current.left = true;
      if (code === 'ArrowRight') keysRef.current.right = true;
      if (code === 'ShiftLeft' || code === 'ShiftRight') {
        keysRef.current.boost = true;
      }
      if (!e.repeat && code === 'KeyD') {
        shiftGear(1);
      }
      if (!e.repeat && code === 'KeyA') {
        shiftGear(-1);
      }
      if (code === 'KeyP' || code === 'Escape') {
        handleTogglePause();
      }
    }

    function onKeyUp(e: KeyboardEvent) {
      const code = e.code;
      if (code === 'ArrowUp' || code === 'KeyW') keysRef.current.up = false;
      if (code === 'ArrowDown' || code === 'KeyS' || code === 'Space') keysRef.current.down = false;
      if (code === 'ArrowLeft') keysRef.current.left = false;
      if (code === 'ArrowRight') keysRef.current.right = false;
      if (code === 'ShiftLeft' || code === 'ShiftRight') {
        keysRef.current.boost = false;
      }
    }

    window.addEventListener('keydown', onKeyDown);
    window.addEventListener('keyup', onKeyUp);
    return () => {
      window.removeEventListener('keydown', onKeyDown);
      window.removeEventListener('keyup', onKeyUp);
    };
  }, []);

  // Main Canvas Simulation & Rendering Loop
  useEffect(() => {
    let rafId = 0;
    let lastTime = performance.now();
    let lastHudUpdate = 0;
    const palette = getTrackPalette(track);

    const weatherGrip = weather === 'suvo' ? 1 : weather === 'promenljivo' ? 0.91 : 0.8;
    const playerBaseMax = (338 + (playerDriver.stats.topSpeed - 90) * 1.8) * WORLD_UNITS_PER_KMH;
    const playerAccel = 148 + (playerDriver.stats.acceleration - 90) * 4.2;
    const playerHandling = 2.45 + (playerDriver.stats.handling - 90) * 0.05;

    const aiBaseMax = (346 + (rivalDriver.stats.topSpeed - 90) * 1.8) * WORLD_UNITS_PER_KMH;

    function updateProgressAndLaps(car: CarState, geom: TrackGeometry, isPlayer: boolean) {
      const closest = findClosestSample(geom, car.x, car.y, car.trackIdx);
      const n = geom.samples.length;
      const prevIdx = car.trackIdx;
      car.trackIdx = closest.index;
      // Slightly generous apex threshold lets skilled players clip kerbs/cut corners cleanly
      car.offTrack = closest.distance > geom.roadWidth * 0.62;
      car.lateralOffset = closest.signedOffset;

      // Track furthest checkpoint in forward order to prevent reverse-lap counting
      if (closest.index > car.maxCheckpointIdx && closest.index - car.maxCheckpointIdx < 45) {
        car.maxCheckpointIdx = closest.index;
      }

      // Crossed finish line cleanly moving forward from final sector to sector 1
      if (prevIdx > n * 0.72 && closest.index < n * 0.25 && car.maxCheckpointIdx > n * 0.65) {
        const lapDuration = elapsedRaceMsRef.current - car.lapStartMs;
        car.lapStartMs = elapsedRaceMsRef.current;
        if (lapDuration > 4000) {
          if (car.bestLapMs === null || lapDuration < car.bestLapMs) {
            car.bestLapMs = lapDuration;
          }
        }
        car.maxCheckpointIdx = closest.index;

        if (car.lap >= totalLaps && !car.finished) {
          car.finished = true;
          car.finishTimeMs = elapsedRaceMsRef.current;
          if (isPlayer) {
            const finishedAhead = aiCarsRef.current.filter((e) => e.car.finished).length;
            const finalPos = finishedAhead + 1;
            const playerWon = finalPos === 1;
            if (car.bestLapMs !== null) {
              if (recordRef.current === null || car.bestLapMs < recordRef.current) {
                recordRef.current = car.bestLapMs;
                newRecordRef.current = true;
                saveTrackRecord(track.id, car.bestLapMs);
              }
            }
            phaseRef.current = 'FINISHED';
            engineAudioRef.current?.stop();
            playFinishFanfare(mutedRef.current, playerWon);

            const leaderCar = aiCarsRef.current.reduce<CarState | null>((best, e) => {
              if (!best) return e.car;
              return e.car.progress > best.progress ? e.car : best;
            }, null);
            const estimatedRivalFinish = leaderCar?.finished
              ? leaderCar.finishTimeMs
              : elapsedRaceMsRef.current + Math.max(0.2, (totalLaps - (leaderCar?.progress ?? 0)) * 18) * 1000;

            setHud({
              phase: 'FINISHED',
              position: finalPos,
              totalCars: aiCarsRef.current.length + 1,
              lap: totalLaps,
              speedKmh: Math.round(Math.abs(car.speed) / WORLD_UNITS_PER_KMH),
              raceTimeMs: car.finishTimeMs,
              currentLapMs: 0,
              bestLapMs: car.bestLapMs,
              gapSeconds: (estimatedRivalFinish - car.finishTimeMs) / 1000,
              drsCharge: car.drsCharge,
              isBoosting: false,
              offTrack: car.offTrack,
              isSlipping: false,
              hearts: heartsRef.current,
              gear: gearRef.current,
              inRedline: false,
              startGridPos: currentGridPosRef.current,
              playerFinishMs: car.finishTimeMs,
              rivalFinishMs: estimatedRivalFinish,
              playerBestLapMs: car.bestLapMs,
              recordLapMs: recordRef.current,
              newRecord: newRecordRef.current,
            });
          }
        } else if (!car.finished) {
          car.lap += 1;
          if (isPlayer) {
            car.drsCharge = Math.min(100, car.drsCharge + 35);
            playLapChime(mutedRef.current);
          }
        }
      }

      // Compute continuous progress (accounts for cars just behind start line on lap 1)
      const frac =
        car.lap === 1 && car.maxCheckpointIdx < 15 && closest.index > n * 0.8
          ? (closest.index - n) / n
          : closest.index / n;
      car.progress = car.lap - 1 + frac;
    }

    function stepPhysics(dt: number) {
      const geom = geomRef.current;
      const pCar = playerCarRef.current;
      const aiCars = aiCarsRef.current;
      if (!geom || !pCar || aiCars.length === 0) return;

      if (phaseRef.current === 'COUNTDOWN') {
        // Subtle idle vibration on the grid if player revs the throttle
        if (keysRef.current.up && !mutedRef.current) {
          engineAudioRef.current?.update(0.32 + Math.random() * 0.08, false, mutedRef.current);
        } else {
          engineAudioRef.current?.update(0.08, false, mutedRef.current);
        }
        return;
      }

      if (phaseRef.current !== 'RACING') return;

      if (collisionCooldownRef.current > 0) {
        collisionCooldownRef.current = Math.max(0, collisionCooldownRef.current - dt);
      }

      elapsedRaceMsRef.current += dt * 1000;
      const keys = keysRef.current;

      // --- PLAYER CAR PHYSICS (Manual 6-gear transmission + boost-only curve slip) ---
      const activeGearSpec = GEAR_SPECS[Math.max(0, Math.min(5, gearRef.current - 1))];
      const wantBoost = keys.boost && pCar.drsCharge > 2 && keys.up && !pCar.offTrack;
      pCar.isBoosting = wantBoost;
      if (wantBoost) {
        pCar.drsCharge = Math.max(0, pCar.drsCharge - dt * 36);
      } else {
        // Gentle passive trickle so collecting Red Bull cans / Mercedes logos really matters!
        pCar.drsCharge = Math.min(100, pCar.drsCharge + dt * 2.0);
      }

      const offTrackFactor = pCar.offTrack ? 0.52 : 1;
      const boostFactor = wantBoost && activeGearSpec.gear === 6 ? 1.1 : 1;
      // Strict hard ceiling per gear: e.g. Gear 1 NEVER passes 80 km/h (even with boost!)
      const gearCapSpeed = activeGearSpec.capKmh * WORLD_UNITS_PER_KMH;
      const topPossibleSpeed = Math.min(
        playerBaseMax * weatherGrip * offTrackFactor * boostFactor,
        gearCapSpeed * offTrackFactor * (activeGearSpec.gear === 6 && wantBoost ? 1.1 : 1),
      );
      const currentKmh = Math.abs(pCar.speed) / WORLD_UNITS_PER_KMH;
      const luggingMult =
        currentKmh < activeGearSpec.baseMinKmh * 0.65 && activeGearSpec.gear > 1 ? 0.55 : 1;
      // Soft taper as the car climbs into the red zone of the current gear
      const redlineTaper =
        currentKmh >= activeGearSpec.redlineStartKmh ? 0.45 : 1;

      if (pCar.shiftTimer > 0) {
        pCar.shiftTimer = Math.max(0, pCar.shiftTimer - dt);
      }
      const playerShiftMult = pCar.shiftTimer > 0 ? 0.16 : 1;

      if (keys.up) {
        pCar.speed +=
          playerAccel *
          activeGearSpec.accelMult *
          luggingMult *
          redlineTaper *
          playerShiftMult *
          (wantBoost ? 1.38 : 1) *
          dt;
      } else if (keys.down) {
        if (pCar.speed > 18) {
          pCar.speed -= 420 * dt;
        } else {
          pCar.speed -= 95 * dt;
        }
      } else {
        // Smooth engine braking / rolling resistance
        const drag = pCar.offTrack ? 190 : 95;
        if (Math.abs(pCar.speed) <= drag * dt) {
          pCar.speed = 0;
        } else {
          pCar.speed -= Math.sign(pCar.speed) * drag * dt;
        }
      }

      // Strictly forbid going over the selected gear's speed limit!
      if (pCar.speed > topPossibleSpeed) {
        pCar.speed =
          pCar.speed - topPossibleSpeed > 18
            ? pCar.speed - 220 * dt
            : topPossibleSpeed;
      }
      pCar.speed = Math.max(-68, pCar.speed);

      // Corner curvature: normal driving grips cleanly! Slip happens ONLY while using BOOST in a curve!
      const sNow = geom.samples[pCar.trackIdx];
      const sAhead = geom.samples[(pCar.trackIdx + 6) % geom.samples.length];
      const turnCross = sNow.tx * sAhead.ty - sNow.ty * sAhead.tx;
      const curveAbs = Math.max(Math.abs(turnCross), sNow.curvature * 1.15);
      const isSlippingNow =
        pCar.isBoosting && curveAbs > 0.13 && currentKmh > 95;
      slippingRef.current = isSlippingNow;

      // Responsive steering (only loses grip & slides outward when boosting in a curve!)
      const steerInput = (keys.right ? 1 : 0) - (keys.left ? 1 : 0);
      pCar.steerAngle += (steerInput - pCar.steerAngle) * Math.min(1, dt * 11);
      const speedTurnFactor =
        Math.abs(pCar.speed) < 8 ? 0 : Math.min(1, Math.abs(pCar.speed) / 140) * (pCar.speed >= 0 ? 1 : -1);
      const gripTurn =
        weatherGrip * (pCar.offTrack ? 0.82 : 1) * (isSlippingNow ? 0.62 : 1);
      pCar.angle += pCar.steerAngle * playerHandling * speedTurnFactor * gripTurn * dt;

      pCar.x += Math.cos(pCar.angle) * pCar.speed * dt;
      pCar.y += Math.sin(pCar.angle) * pCar.speed * dt;

      if (isSlippingNow) {
        // Push outward along curve normal because boost is active inside a curve
        const outwardSign = turnCross >= 0 ? -1 : 1;
        const slipPush = Math.min(215, 110 + curveAbs * 260);
        pCar.x += sNow.nx * outwardSign * slipPush * dt;
        pCar.y += sNow.ny * outwardSign * slipPush * dt;
        if (Math.random() < 0.82) {
          particlesRef.current.push({
            x: pCar.x - Math.cos(pCar.angle) * 18 + (Math.random() - 0.5) * 14,
            y: pCar.y - Math.sin(pCar.angle) * 18 + (Math.random() - 0.5) * 14,
            vx: sNow.nx * outwardSign * (45 + Math.random() * 45),
            vy: sNow.ny * outwardSign * (45 + Math.random() * 45),
            life: 0,
            maxLife: 0.34 + Math.random() * 0.18,
            size: 3.5 + Math.random() * 3.5,
            color: 'rgba(226, 232, 240, 0.78)',
          });
        }
      }

      // Soft outer boundary so player never gets lost off-map
      const closestP = findClosestSample(geom, pCar.x, pCar.y, pCar.trackIdx);
      const maxAllowDist = geom.roadWidth * 1.15;
      if (closestP.distance > maxAllowDist) {
        const s = geom.samples[closestP.index];
        const dx = pCar.x - s.x;
        const dy = pCar.y - s.y;
        const d = Math.hypot(dx, dy) || 1;
        pCar.x = s.x + (dx / d) * maxAllowDist;
        pCar.y = s.y + (dy / d) * maxAllowDist;
        pCar.speed *= 0.92;
      }

      updateProgressAndLaps(pCar, geom, true);

      // --- BOOST PICKUPS (Red Bull can for Max / Mercedes logo for Kimi) ---
      for (const pickup of pickupsRef.current) {
        if (!pickup.active) {
          pickup.respawnTimer -= dt;
          if (pickup.respawnTimer <= 0) {
            pickup.active = true;
          }
          continue;
        }
        const pdx = pCar.x - pickup.x;
        const pdy = pCar.y - pickup.y;
        if (pdx * pdx + pdy * pdy < 42 * 42) {
          pickup.active = false;
          pickup.respawnTimer = 12;
          pCar.drsCharge = Math.min(100, pCar.drsCharge + 45);
          playPickupSound(mutedRef.current, playerDriver.id);

          const label =
            playerDriver.id === 'max' ? '+45% Red Bull Boost!' : '+45% Mercedes Boost!';
          setPickupFlash(label);
          if (pickupTimerRef.current !== null) {
            window.clearTimeout(pickupTimerRef.current);
          }
          pickupTimerRef.current = window.setTimeout(() => {
            setPickupFlash(null);
            pickupTimerRef.current = null;
          }, 1350);

          const sparkColors =
            playerDriver.id === 'max'
              ? ['#FACC15', '#E1262D', '#FFFFFF']
              : ['#00C4B4', '#FFFFFF', '#A8B5C7'];
          for (let k = 0; k < 14; k++) {
            const ang = (k / 14) * Math.PI * 2 + Math.random() * 0.3;
            const spd = 65 + Math.random() * 95;
            particlesRef.current.push({
              x: pickup.x,
              y: pickup.y,
              vx: Math.cos(ang) * spd,
              vy: Math.sin(ang) * spd,
              life: 0,
              maxLife: 0.42 + Math.random() * 0.2,
              size: 3.5 + Math.random() * 2.5,
              color: sparkColors[k % sparkColors.length],
            });
          }
        }
      }

      // Tire dust / rain spray particles
      if ((pCar.offTrack || (weather === 'kisa' && pCar.speed > 120)) && Math.random() < 0.55) {
        particlesRef.current.push({
          x: pCar.x - Math.cos(pCar.angle) * 20 + (Math.random() - 0.5) * 12,
          y: pCar.y - Math.sin(pCar.angle) * 20 + (Math.random() - 0.5) * 12,
          vx: -Math.cos(pCar.angle) * 30 + (Math.random() - 0.5) * 20,
          vy: -Math.sin(pCar.angle) * 30 + (Math.random() - 0.5) * 20,
          life: 0,
          maxLife: 0.35 + Math.random() * 0.2,
          size: pCar.offTrack ? 4 + Math.random() * 4 : 3 + Math.random() * 3,
          color: pCar.offTrack ? '#A89F8B' : 'rgba(205, 224, 245, 0.5)',
        });
      }

      // --- FULL F1 PACK AI PHYSICS (with AI BOOST & position-scaled difficulty!) ---
      const n = geom.samples.length;
      const lookAhead = 7;
      let playerAheadCount = 0;
      for (const e of aiCars) {
        if (e.car.progress > pCar.progress) playerAheadCount++;
      }
      const livePlayerPos = playerAheadCount + 1; // 1 = P1, 10 = P10
      // The higher the player climbs, the sharper the pack drives; starting P1 is brutally hard!
      const rankPressure = (10 - livePlayerPos) * 0.009;
      const poleHardcoreBonus = currentGridPosRef.current === 1 ? 0.055 : 0;

      for (const entry of aiCars) {
        const ai = entry.car;
        const targetSample = geom.samples[(ai.trackIdx + lookAhead) % n];
        const cornerSample = geom.samples[(ai.trackIdx + 12) % n];
        const desiredX = targetSample.x + targetSample.nx * ai.targetOffset;
        const desiredY = targetSample.y + targetSample.ny * ai.targetOffset;

        const angleToTarget = Math.atan2(desiredY - ai.y, desiredX - ai.x);
        let diff = angleToTarget - ai.angle;
        while (diff > Math.PI) diff -= Math.PI * 2;
        while (diff < -Math.PI) diff += Math.PI * 2;

        ai.steerAngle = Math.max(-1, Math.min(1, diff * 2.3));
        ai.angle += Math.max(-3.8 * dt, Math.min(3.8 * dt, diff * 5.5 * dt));

        // AI DRS/ERS Boost logic: rivals fire boost on straights & when hunting the player!
        ai.drsCharge = Math.min(100, ai.drsCharge + dt * 6.5);
        ai.aiBoostCooldown = Math.max(0, ai.aiBoostCooldown - dt);
        const onStraight = cornerSample.curvature < 0.095 && Math.abs(diff) < 0.22;
        const trailingPlayer = pCar.progress > ai.progress - 0.02;
        if (ai.aiBoostTimer > 0) {
          ai.aiBoostTimer -= dt;
          ai.drsCharge = Math.max(0, ai.drsCharge - dt * 28);
          ai.isBoosting = onStraight && ai.drsCharge > 4 && ai.aiBoostTimer > 0;
          if (!ai.isBoosting) {
            ai.aiBoostTimer = 0;
            ai.aiBoostCooldown = 2.4 + Math.random() * 2.2;
          }
        } else if (
          onStraight &&
          ai.aiBoostCooldown <= 0 &&
          ai.drsCharge >= 32 &&
          (trailingPlayer || Math.random() < 0.35 * activeDifficulty.aiBoostChanceMult * dt * 6)
        ) {
          ai.aiBoostTimer = 1.2 + Math.random() * 1.1;
          ai.isBoosting = true;
        } else {
          ai.isBoosting = false;
        }

        // Challenging F1 pace scaled by selected difficulty (including ULTRA HARD!), rank scaling, and AI boost
        const gapProgress = pCar.progress - ai.progress;
        const rubberBand = Math.max(-0.02, Math.min(0.14, gapProgress * 0.35));
        const cornerSlow = Math.max(
          0.66,
          Math.min(0.97, (1 - cornerSample.curvature * 0.8) * activeDifficulty.aiCornerMult),
        );
        const aiBoostFactor = ai.isBoosting ? 1.18 : 1;
        const aiTargetSpeed =
          aiBaseMax *
          entry.paceFactor *
          activeDifficulty.aiPaceMult *
          weatherGrip *
          cornerSlow *
          aiBoostFactor *
          (1 + rubberBand + rankPressure + poleHardcoreBonus);

        // Realistic 6-gear transmission for every AI racer (no instant rocket launch!)
        if (ai.shiftTimer > 0) {
          ai.shiftTimer = Math.max(0, ai.shiftTimer - dt);
        }
        const aiSpeedKmh = Math.abs(ai.speed) / WORLD_UNITS_PER_KMH;
        const aiGearSpec = GEAR_SPECS[Math.max(0, Math.min(5, ai.gear - 1))];

        if (ai.shiftTimer <= 0) {
          if (ai.gear < 6 && aiSpeedKmh >= aiGearSpec.redlineStartKmh) {
            ai.gear += 1;
            ai.shiftTimer = 0.14;
            particlesRef.current.push({
              x: ai.x - Math.cos(ai.angle) * 20,
              y: ai.y - Math.sin(ai.angle) * 20,
              vx: -Math.cos(ai.angle) * 48,
              vy: -Math.sin(ai.angle) * 48,
              life: 0,
              maxLife: 0.2,
              size: 3.6,
              color: '#FBBF24',
            });
          } else if (ai.gear > 1 && aiSpeedKmh < aiGearSpec.baseMinKmh * 0.82) {
            ai.gear -= 1;
            ai.shiftTimer = 0.08;
          }
        }

        const aiActiveGear = GEAR_SPECS[Math.max(0, Math.min(5, ai.gear - 1))];
        const aiGearCapSpeed = aiActiveGear.capKmh * WORLD_UNITS_PER_KMH;
        const aiLugging =
          aiSpeedKmh < aiActiveGear.baseMinKmh * 0.65 && aiActiveGear.gear > 1 ? 0.58 : 1;
        const aiRedlineTaper = aiSpeedKmh >= aiActiveGear.redlineStartKmh ? 0.5 : 1;
        const aiShiftMult = ai.shiftTimer > 0 ? 0.16 : 1;

        const aiAccel =
          (ai.isBoosting ? 245 : 178) *
          activeDifficulty.aiAccelMult *
          aiActiveGear.accelMult *
          aiLugging *
          aiRedlineTaper *
          aiShiftMult;

        const cappedTarget = Math.min(aiTargetSpeed, aiGearCapSpeed * (ai.isBoosting && aiActiveGear.gear === 6 ? 1.12 : 1));
        if (ai.speed < cappedTarget) {
          ai.speed += aiAccel * dt;
        } else {
          ai.speed -= 210 * dt;
        }
        ai.speed = Math.max(
          0,
          Math.min(
            playerBaseMax * activeDifficulty.aiPaceMult * (ai.isBoosting ? 1.18 : 1.08),
            ai.speed,
          ),
        );
        ai.x += Math.cos(ai.angle) * ai.speed * dt;
        ai.y += Math.sin(ai.angle) * ai.speed * dt;

        updateProgressAndLaps(ai, geom, false);
      }

      // Car-to-car collisions disabled (nema udaranja) so cars ghost cleanly without bumping or DSQ.

      // Particles update
      for (let i = particlesRef.current.length - 1; i >= 0; i--) {
        const pt = particlesRef.current[i];
        pt.life += dt;
        pt.x += pt.vx * dt;
        pt.y += pt.vy * dt;
        if (pt.life >= pt.maxLife) {
          particlesRef.current.splice(i, 1);
        }
      }

      // Dynamic engine sound
      engineAudioRef.current?.update(
        Math.abs(pCar.speed) / playerBaseMax,
        pCar.isBoosting,
        mutedRef.current,
      );
    }

    function drawTrackScene(ctx: CanvasRenderingContext2D, w: number, h: number) {
      const geom = geomRef.current;
      const pCar = playerCarRef.current;
      const aiCars = aiCarsRef.current;
      if (!geom || !pCar) return;

      // Smooth camera tracking slightly ahead of player car
      const lookX = pCar.x + Math.cos(pCar.angle) * (pCar.speed * 0.24);
      const lookY = pCar.y + Math.sin(pCar.angle) * (pCar.speed * 0.24);
      camRef.current.x += (lookX - camRef.current.x) * 0.11;
      camRef.current.y += (lookY - camRef.current.y) * 0.11;

      const zoom = w < 640 ? 0.68 : 0.9;

      // Background ground
      ctx.fillStyle = palette.ground;
      ctx.fillRect(0, 0, w, h);

      ctx.save();
      ctx.translate(w * 0.5, h * 0.5);
      ctx.scale(zoom, zoom);
      ctx.translate(-camRef.current.x, -camRef.current.y);

      // Mowed grass stripes (or subtle terrain bands) for rich depth and speed sensation
      const stripeW = 140;
      const sx0 = Math.floor((camRef.current.x - w / zoom) / (stripeW * 2)) * (stripeW * 2);
      const sx1 = camRef.current.x + w / zoom;
      const sy0 = camRef.current.y - h / zoom;
      const sy1 = camRef.current.y + h / zoom;
      ctx.fillStyle = palette.isNight ? 'rgba(255,255,255,0.018)' : 'rgba(255,255,255,0.028)';
      for (let sx = sx0; sx <= sx1; sx += stripeW * 2) {
        ctx.fillRect(sx, sy0, stripeW, sy1 - sy0);
      }

      const scenery = sceneryRef.current;
      const timeSec = performance.now() / 1000;

      // Trackside gravel traps & tire barrier walls behind the kerbs
      if (scenery) {
        drawSceneryGravelAndWalls(ctx, scenery);
      }

      const { samples, roadWidth } = geom;
      const traceLoop = () => {
        ctx.beginPath();
        ctx.moveTo(samples[0].x, samples[0].y);
        for (let i = 1; i < samples.length; i++) {
          ctx.lineTo(samples[i].x, samples[i].y);
        }
        ctx.closePath();
      };

      ctx.lineJoin = 'round';
      ctx.lineCap = 'round';

      // Outer gravel / run-off shoulder
      traceLoop();
      ctx.strokeStyle = palette.groundAccent;
      ctx.lineWidth = roadWidth + 72;
      ctx.stroke();

      // Trackside props (grandstands, pit garage, trees, palms, skyline, lights)
      if (scenery) {
        drawSceneryProps(ctx, scenery, palette.isNight, timeSec);
        drawSceneryBoards(ctx, scenery);
      }

      // Night floodlight subtle halo
      if (palette.isNight) {
        traceLoop();
        ctx.strokeStyle = 'rgba(220, 232, 255, 0.045)';
        ctx.lineWidth = roadWidth + 96;
        ctx.stroke();
      }

      // Alternating red/white (or track-themed) curbs
      traceLoop();
      ctx.strokeStyle = palette.curbB;
      ctx.lineWidth = roadWidth + 14;
      ctx.stroke();

      ctx.save();
      traceLoop();
      ctx.strokeStyle = palette.curbA;
      ctx.lineWidth = roadWidth + 14;
      ctx.setLineDash([24, 24]);
      ctx.stroke();
      ctx.restore();

      // Main asphalt surface
      traceLoop();
      ctx.strokeStyle = palette.asphalt;
      ctx.lineWidth = roadWidth;
      ctx.stroke();

      // Subtle darker rubberized racing line
      ctx.save();
      traceLoop();
      ctx.strokeStyle = 'rgba(0, 0, 0, 0.16)';
      ctx.lineWidth = roadWidth * 0.42;
      ctx.stroke();
      ctx.restore();

      // Faint dashed center guide
      ctx.save();
      traceLoop();
      ctx.strokeStyle = 'rgba(255, 255, 255, 0.1)';
      ctx.lineWidth = 2;
      ctx.setLineDash([18, 28]);
      ctx.stroke();
      ctx.restore();

      // Checkered start / finish line at sample 0
      const sf = samples[0];
      const sfAngle = Math.atan2(sf.ty, sf.tx);
      ctx.save();
      ctx.translate(sf.x, sf.y);
      ctx.rotate(sfAngle);
      const halfW = roadWidth * 0.49;
      const cell = 11;
      for (let row = 0; row < 2; row++) {
        for (let y = -halfW; y < halfW; y += cell) {
          const idx = Math.floor((y + halfW) / cell);
          ctx.fillStyle = (row + idx) % 2 === 0 ? '#F4F5F7' : '#0E1014';
          ctx.fillRect(-cell + row * cell, y, cell, Math.min(cell, halfW - y));
        }
      }
      ctx.restore();

      // Grid boxes right behind the start line
      const drawGridBox = (sampleIdx: number, offset: number) => {
        const gs = samples[sampleIdx];
        ctx.save();
        ctx.translate(gs.x + gs.nx * offset, gs.y + gs.ny * offset);
        ctx.rotate(Math.atan2(gs.ty, gs.tx));
        ctx.strokeStyle = 'rgba(255,255,255,0.45)';
        ctx.lineWidth = 2.5;
        ctx.beginPath();
        ctx.moveTo(22, -13);
        ctx.lineTo(28, -13);
        ctx.lineTo(28, 13);
        ctx.lineTo(22, 13);
        ctx.stroke();
        ctx.restore();
      };
      for (let g = 0; g < 10; g++) {
        const side = g % 2 === 0 ? -1 : 1;
        drawGridBox((samples.length - (2 + g * 2) + samples.length) % samples.length, side * roadWidth * 0.22);
      }

      // Dust & spray particles
      for (const pt of particlesRef.current) {
        const alpha = 1 - pt.life / pt.maxLife;
        ctx.save();
        ctx.globalAlpha = Math.max(0, alpha * 0.7);
        ctx.fillStyle = pt.color;
        ctx.beginPath();
        ctx.arc(pt.x, pt.y, pt.size, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }

      // Collectible boost pickups on asphalt
      for (const pickup of pickupsRef.current) {
        if (!pickup.active) continue;
        if (playerDriver.id === 'max') {
          drawRedBullCanPickup(ctx, pickup, timeSec);
        } else {
          drawMercedesLogoPickup(ctx, pickup, timeSec);
        }
      }

      // Draw all 9 AI F1 cars (with live boost flames!) & then the player car on top
      for (const entry of aiCars) {
        drawF1Car(ctx, entry.car, entry.livery, entry.car.isBoosting, false);
      }
      if (pCar.isBoosting) {
        // Dramatic glowing energy aura around the boosting player car
        ctx.save();
        ctx.translate(pCar.x, pCar.y);
        ctx.rotate(pCar.angle);
        const auraGrad = ctx.createRadialGradient(-8, 0, 6, -8, 0, 56);
        auraGrad.addColorStop(0, `${playerDriver.accentHex}70`);
        auraGrad.addColorStop(0.6, 'rgba(255, 255, 255, 0.22)');
        auraGrad.addColorStop(1, 'transparent');
        ctx.fillStyle = auraGrad;
        ctx.beginPath();
        ctx.arc(-8, 0, 56, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }
      drawF1Car(ctx, pCar, playerLivery, pCar.isBoosting, keysRef.current.down && pCar.speed > 20);

      // Overhead Start/Finish gantry drawn over cars so they drive underneath it
      drawStartGantry(ctx, geom, litCountRef.current, isLightsOutRef.current, phaseRef.current);

      ctx.restore();

      // Radial warp speed-lines overlay while boosting!
      if (pCar.isBoosting && phaseRef.current === 'RACING') {
        const cx = w * 0.5;
        const cy = h * 0.5;
        const maxR = Math.hypot(cx, cy);
        ctx.save();
        ctx.lineCap = 'round';
        for (let i = 0; i < 28; i++) {
          const ang = (i / 28) * Math.PI * 2 + Math.sin(timeSec * 14 + i) * 0.04;
          const rStart = maxR * (0.48 + ((timeSec * 3.8 + i * 0.29) % 0.26));
          const rEnd = rStart + maxR * (0.14 + (i % 3) * 0.05);
          ctx.strokeStyle =
            i % 3 === 0 ? 'rgba(255, 255, 255, 0.55)' : `${playerDriver.accentHex}88`;
          ctx.lineWidth = i % 2 === 0 ? 2.4 : 1.4;
          ctx.beginPath();
          ctx.moveTo(cx + Math.cos(ang) * rStart, cy + Math.sin(ang) * rStart);
          ctx.lineTo(cx + Math.cos(ang) * rEnd, cy + Math.sin(ang) * rEnd);
          ctx.stroke();
        }
        ctx.restore();
      }

      // Rain overlay streaks if weather === 'kisa'
      if (weather === 'kisa') {
        ctx.save();
        ctx.strokeStyle = 'rgba(190, 218, 250, 0.25)';
        ctx.lineWidth = 1.4;
        ctx.beginPath();
        for (const drop of rainDropsRef.current) {
          ctx.moveTo(drop.x, drop.y);
          ctx.lineTo(drop.x - 5, drop.y + drop.len);
          if (phaseRef.current === 'RACING') {
            drop.x -= drop.speed * 0.005;
            drop.y += drop.speed * 0.016;
            if (drop.y > h) {
              drop.y = -20;
              drop.x = Math.random() * w;
            }
          }
        }
        ctx.stroke();
        ctx.restore();
      }
    }

    function drawMinimap() {
      const mCanvas = minimapCanvasRef.current;
      const geom = geomRef.current;
      const pCar = playerCarRef.current;
      const aiCars = aiCarsRef.current;
      if (!mCanvas || !geom || !pCar) return;

      const mCtx = mCanvas.getContext('2d');
      if (!mCtx) return;

      const mw = mCanvas.width;
      const mh = mCanvas.height;
      mCtx.clearRect(0, 0, mw, mh);

      const pad = 16;
      const bw = Math.max(1, geom.bounds.maxX - geom.bounds.minX);
      const bh = Math.max(1, geom.bounds.maxY - geom.bounds.minY);
      const s = Math.min((mw - pad * 2) / bw, (mh - pad * 2) / bh);
      const ox = (mw - bw * s) / 2 - geom.bounds.minX * s;
      const oy = (mh - bh * s) / 2 - geom.bounds.minY * s;

      mCtx.strokeStyle = 'rgba(244, 245, 247, 0.45)';
      mCtx.lineWidth = 4;
      mCtx.lineJoin = 'round';
      mCtx.beginPath();
      geom.samples.forEach((pt, idx) => {
        const x = pt.x * s + ox;
        const y = pt.y * s + oy;
        if (idx === 0) mCtx.moveTo(x, y);
        else mCtx.lineTo(x, y);
      });
      mCtx.closePath();
      mCtx.stroke();

      // Start marker
      const sf = geom.samples[0];
      mCtx.fillStyle = '#FFFFFF';
      mCtx.fillRect(sf.x * s + ox - 2, sf.y * s + oy - 2, 4, 4);

      // AI rival dots (all 9 F1 rivals)
      for (const entry of aiCars) {
        mCtx.fillStyle = entry.livery.primary;
        mCtx.beginPath();
        mCtx.arc(entry.car.x * s + ox, entry.car.y * s + oy, 3.2, 0, Math.PI * 2);
        mCtx.fill();
      }

      // Player dot highlighted on top
      mCtx.fillStyle = playerDriver.accentHex;
      mCtx.strokeStyle = '#FFFFFF';
      mCtx.lineWidth = 1.6;
      mCtx.beginPath();
      mCtx.arc(pCar.x * s + ox, pCar.y * s + oy, 5.2, 0, Math.PI * 2);
      mCtx.fill();
      mCtx.stroke();
    }

    function frame(now: number) {
      const dt = Math.min(0.05, Math.max(0.001, (now - lastTime) / 1000));
      lastTime = now;

      const canvas = canvasRef.current;
      if (canvas) {
        const dpr = Math.min(window.devicePixelRatio || 1, 2);
        const cssW = canvas.clientWidth;
        const cssH = canvas.clientHeight;
        if (canvas.width !== Math.round(cssW * dpr) || canvas.height !== Math.round(cssH * dpr)) {
          canvas.width = Math.round(cssW * dpr);
          canvas.height = Math.round(cssH * dpr);
        }
        const ctx = canvas.getContext('2d');
        if (ctx) {
          stepPhysics(dt);
          ctx.save();
          ctx.scale(dpr, dpr);
          drawTrackScene(ctx, cssW, cssH);
          ctx.restore();
          drawMinimap();
        }
      }

      if (phaseRef.current === 'RACING' && now - lastHudUpdate > 70) {
        lastHudUpdate = now;
        const pCar = playerCarRef.current;
        const aiCars = aiCarsRef.current;
        if (pCar && aiCars.length > 0) {
          let aheadCount = 0;
          let leaderProgress = pCar.progress;
          for (const entry of aiCars) {
            if (entry.car.progress > pCar.progress) aheadCount++;
            if (entry.car.progress > leaderProgress) leaderProgress = entry.car.progress;
          }
          const position = aheadCount + 1;
          const gapSec = (pCar.progress - leaderProgress) * 18.5;
          const kmh = Math.round(Math.abs(pCar.speed) / WORLD_UNITS_PER_KMH);
          const gSpec = GEAR_SPECS[Math.max(0, Math.min(5, gearRef.current - 1))];
          setHud((prev) => ({
            ...prev,
            position,
            totalCars: aiCars.length + 1,
            lap: Math.min(totalLaps, pCar.lap),
            speedKmh: kmh,
            raceTimeMs: elapsedRaceMsRef.current,
            currentLapMs: Math.max(0, elapsedRaceMsRef.current - pCar.lapStartMs),
            bestLapMs: pCar.bestLapMs,
            gapSeconds: gapSec,
            drsCharge: pCar.drsCharge,
            isBoosting: pCar.isBoosting,
            offTrack: pCar.offTrack,
            isSlipping: slippingRef.current,
            hearts: heartsRef.current,
            gear: gearRef.current,
            inRedline: kmh >= gSpec.redlineStartKmh,
            startGridPos: currentGridPosRef.current,
          }));
        }
      }

      rafId = window.requestAnimationFrame(frame);
    }

    rafId = window.requestAnimationFrame(frame);
    return () => {
      window.cancelAnimationFrame(rafId);
    };
  }, [track, playerDriver, rivalDriver, totalLaps, weather, playerLivery, activeDifficulty]);

  const touchBind = (key: keyof typeof keysRef.current) => ({
    onPointerDown: (e: React.PointerEvent) => {
      e.preventDefault();
      keysRef.current[key] = true;
    },
    onPointerUp: () => {
      keysRef.current[key] = false;
    },
    onPointerLeave: () => {
      keysRef.current[key] = false;
    },
    onPointerCancel: () => {
      keysRef.current[key] = false;
    },
  });

  return (
    <div className="fixed inset-0 z-40 bg-[#0B0D12] overflow-hidden select-none">
      {/* Full-screen live race canvas */}
      <canvas ref={canvasRef} className="w-full h-full block" />

      {/* Top broadcast HUD */}
      <header className="fixed top-0 inset-x-0 z-20 px-4 sm:px-6 pt-3 sm:pt-4 flex items-start justify-between gap-4 pointer-events-none">
        {/* Left: Position, Lap, Track */}
        <div className="pointer-events-auto flex items-center gap-4 px-4 py-2.5 rounded-lg bg-[#0B0D12]/88 border border-[#272C38] backdrop-blur-sm">
          <div>
            <div className="text-[10px] font-medium text-[#9BA3B0]">Pozicija</div>
            <div
              className="font-display text-3xl font-extrabold leading-none tabular-nums"
              style={{ color: hud.position === 1 ? '#33D9CB' : '#F4F5F7' }}
            >
              P{hud.position}
              <span className="text-sm font-semibold text-[#9BA3B0]">/{hud.totalCars}</span>
            </div>
          </div>

          <div className="w-px h-8 bg-[#272C38]" />

          <div>
            <div className="text-[10px] font-medium text-[#9BA3B0]">Krug</div>
            <div className="font-mono tabular-nums text-lg font-semibold text-[#F4F5F7] leading-none">
              {hud.lap} / {totalLaps}
            </div>
          </div>

          <div className="hidden sm:block w-px h-8 bg-[#272C38]" />

          <div className="hidden sm:block">
            <div className="text-[10px] font-medium text-[#9BA3B0]">
              {isTournament
                ? `${tournamentName ? `${tournamentName} · ` : ''}${tournamentRound}/${tournamentTotal} · `
                : `${activeDifficulty.label} · `}
              {track.name} · Start P{hud.startGridPos}
            </div>
            <div className="font-mono tabular-nums text-sm font-medium text-[#E6E9EF] leading-none mt-0.5">
              {hud.position === 1 ? 'LIDER' : `${hud.gapSeconds.toFixed(2)}s`}
            </div>
          </div>
        </div>

        {/* Right: Timer, Controls */}
        <div className="pointer-events-auto flex items-center gap-2 sm:gap-3">
          <div className="hidden md:flex items-center gap-4 px-4 py-2.5 rounded-lg bg-[#0B0D12]/88 border border-[#272C38] backdrop-blur-sm">
            <div className="text-right">
              <div className="text-[10px] font-medium text-[#9BA3B0]">Vreme</div>
              <div className="font-mono tabular-nums text-lg font-semibold text-[#F4F5F7] leading-none">
                {formatTime(hud.raceTimeMs)}
              </div>
            </div>
          </div>

          <button
            type="button"
            onClick={onOpenCreator}
            aria-label="Ključić"
            title="Ključić"
            className="p-2.5 rounded-lg bg-[#0B0D12]/88 border border-[#272C38] text-[#9BA3B0] hover:text-[#F5B400] hover:bg-[#1A1F29] cursor-pointer"
          >
            <KeyRound className="w-4 h-4" />
          </button>

          <button
            type="button"
            onClick={onToggleMute}
            aria-label={muted ? 'Uključi zvuk' : 'Isključi zvuk'}
            className="p-2.5 rounded-lg bg-[#0B0D12]/88 border border-[#272C38] text-[#E6E9EF] hover:bg-[#1A1F29] cursor-pointer"
          >
            {muted ? <VolumeX className="w-4 h-4" /> : <Volume2 className="w-4 h-4" />}
          </button>

          <button
            type="button"
            onClick={handleTogglePause}
            aria-label={hud.phase === 'PAUSED' ? 'Nastavi' : 'Pauza'}
            disabled={hud.phase === 'COUNTDOWN' || hud.phase === 'FINISHED' || hud.phase === 'DSQ'}
            className="p-2.5 rounded-lg bg-[#0B0D12]/88 border border-[#272C38] text-[#E6E9EF] hover:bg-[#1A1F29] disabled:opacity-40 cursor-pointer disabled:cursor-not-allowed"
          >
            {hud.phase === 'PAUSED' ? <Play className="w-4 h-4" /> : <Pause className="w-4 h-4" />}
          </button>
        </div>
      </header>

      {/* High-speed red radial edge vignette effect */}
      {hud.phase === 'RACING' && (hud.speedKmh >= 245 || hud.isBoosting) && (
        <div
          aria-hidden="true"
          className="pointer-events-none fixed inset-0 z-10 transition-opacity duration-150"
          style={{
            background:
              'radial-gradient(ellipse at center, transparent 58%, rgba(239, 38, 45, 0.34) 100%)',
            opacity: hud.isBoosting ? 0.95 : Math.min(0.85, (hud.speedKmh - 245) / 85),
          }}
        />
      )}

      {/* Collision red flash overlay when losing a heart */}
      {collisionFlash && (
        <div
          aria-hidden="true"
          className="pointer-events-none fixed inset-0 z-20 border-8 border-[#EF4444]/85 bg-[#EF4444]/18"
        />
      )}

      {/* Formula 1 Five-Red-Lights Starting Sequence */}
      {(hud.phase === 'COUNTDOWN' || showGoFlash) && (
        <StartLights litCount={litCount} isLightsOut={isLightsOut} showGoFlash={showGoFlash} />
      )}

      {/* Bottom Left: Minimap + Driver legend */}
      <div className="fixed bottom-4 left-4 z-20 hidden sm:flex flex-col gap-2 pointer-events-none">
        <div className="rounded-lg bg-[#0B0D12]/86 border border-[#272C38] p-2.5 backdrop-blur-sm">
          <canvas ref={minimapCanvasRef} width={156} height={116} className="block" />
          <div className="flex items-center justify-between text-[11px] mt-1.5 px-1 text-[#C3C9D4]">
            <span className="flex items-center gap-1.5">
              <span
                className="w-2 h-2 rounded-full inline-block"
                style={{ backgroundColor: playerDriver.accentHex }}
              />
              {playerDriver.firstName} #{playerDriver.number}
            </span>
            <span className="text-[#9BA3B0]">10 bolida</span>
          </div>
        </div>
      </div>

      {/* Bottom Right: Driver-specific boost bar + Shift hint (desktop) */}
      <div className="fixed bottom-4 right-4 z-20 hidden md:flex flex-col items-end gap-2 pointer-events-none">
        {pickupFlash && (
          <div
            className="text-xs font-bold tracking-wide px-3 py-1.5 rounded-md bg-[#0B0D12]/92 border logo-pop"
            style={{ color: playerDriver.accentHex, borderColor: playerDriver.accentHex }}
          >
            {pickupFlash}
          </div>
        )}
        <div className="w-64 rounded-lg bg-[#0B0D12]/88 border border-[#272C38] p-3 backdrop-blur-sm">
          <div className="flex items-center justify-between text-xs mb-1.5">
            <span className="inline-flex items-center gap-1 font-semibold text-[#E6E9EF]">
              <Zap className="w-3.5 h-3.5" style={{ color: playerDriver.accentHex }} />
              {playerDriver.id === 'max' ? 'Red Bull Boost' : 'Mercedes Boost'}
            </span>
            <span className="font-mono tabular-nums text-[#C3C9D4]">
              {Math.round(hud.drsCharge)}%
            </span>
          </div>
          <div className="h-2.5 rounded-full bg-[#1E232F] overflow-hidden">
            <div
              className="h-full rounded-full transition-transform duration-100 origin-left"
              style={{
                backgroundColor: hud.isBoosting ? '#FFFFFF' : playerDriver.accentHex,
                transform: `scaleX(${hud.drsCharge / 100})`,
              }}
            />
          </div>
          <div className="text-[11px] text-[#9BA3B0] mt-2 text-right">
            <strong className="text-[#E6E9EF]">A/D</strong> Menjač ·{' '}
            <strong className="text-[#E6E9EF]">Space</strong> Koč. ·{' '}
            <strong className="text-[#E6E9EF]">Shift</strong> Boost
          </div>
        </div>
      </div>

      {/* Bottom Center: Fiery digital speedometer + 6-gear manual RPM zone */}
      {(hud.phase === 'RACING' || hud.phase === 'COUNTDOWN') && (() => {
        const gSpec = GEAR_SPECS[Math.max(0, Math.min(5, hud.gear - 1))];
        const isHighSpeed = hud.speedKmh >= 245 || hud.isBoosting || hud.inRedline;
        const speedPct = Math.min(100, (hud.speedKmh / gSpec.capKmh) * 100);
        const redlinePct = Math.min(100, (gSpec.redlineStartKmh / gSpec.capKmh) * 100);
        return (
          <div className="fixed bottom-20 md:bottom-4 left-1/2 -translate-x-1/2 z-20 pointer-events-none">
            <div
              className={`min-w-[186px] sm:min-w-[236px] px-4 py-2.5 rounded-2xl border-2 backdrop-blur-md transition-all duration-150 ${
                isHighSpeed
                  ? 'bg-[#2A060B]/92 border-[#FF2D3A] shadow-[0_0_34px_rgba(255,45,58,0.7)] scale-[1.04]'
                  : 'bg-[#0B0D12]/88 border-[#272C38] shadow-xl'
              }`}
            >
              <div className="flex items-baseline justify-center gap-2.5">
                <span
                  className={`font-display text-4xl sm:text-5xl font-black leading-none tabular-nums transition-colors duration-150 ${
                    isHighSpeed
                      ? 'text-[#FF4D58] drop-shadow-[0_0_16px_rgba(255,45,58,0.9)]'
                      : 'text-[#F4F5F7]'
                  }`}
                >
                  {hud.speedKmh}
                </span>
                <div className="flex flex-col items-start leading-none">
                  <span
                    className={`text-[11px] font-black font-mono ${
                      isHighSpeed ? 'text-[#FCA5A5]' : 'text-[#9BA3B0]'
                    }`}
                  >
                    KM/H
                  </span>
                  <span
                    className={`mt-1 px-1.5 py-0.5 rounded text-[11px] font-mono font-black ${
                      hud.inRedline
                        ? 'bg-[#FF2D3A] text-white animate-pulse'
                        : isHighSpeed
                          ? 'bg-[#991B1B] text-[#FECACA]'
                          : 'bg-[#1E232F] text-[#38BDF8]'
                    }`}
                  >
                    {hud.gear}/6
                  </span>
                </div>
              </div>
              {/* Gear RPM bar with redline marker */}
              <div className="relative mt-2 h-2.5 w-full rounded-full bg-[#1E232F] overflow-hidden">
                <div
                  className="absolute top-0 bottom-0 right-0 bg-[#FF2D3A]/35"
                  style={{ left: `${redlinePct}%` }}
                />
                <div
                  className="h-full rounded-full transition-all duration-75 relative z-10"
                  style={{
                    width: `${speedPct}%`,
                    background: hud.inRedline
                      ? 'linear-gradient(90deg, #F97316, #FF2D3A, #FFFFFF)'
                      : isHighSpeed
                        ? 'linear-gradient(90deg, #F97316, #EF4444)'
                        : 'linear-gradient(90deg, #00C4B4, #FACC15)',
                  }}
                />
              </div>
              <div className="mt-1 flex items-center justify-between text-[10px] font-mono font-bold">
                <span className="text-[#94A3B8]">A − / D +</span>
                <span className={hud.inRedline ? 'text-[#FF6B73]' : 'text-[#94A3B8]'}>
                  {hud.inRedline && hud.gear < 6
                    ? 'CRVENA ZONA · D!'
                    : `max ${gSpec.capKmh} km/h`}
                </span>
              </div>
            </div>
          </div>
        );
      })()}

      {/* Touch Controls (shown on smaller screens) */}
      {hud.phase !== 'FINISHED' && hud.phase !== 'PAUSED' && hud.phase !== 'DSQ' && (
        <div className="fixed bottom-4 inset-x-4 z-20 flex md:hidden items-end justify-between gap-2 pointer-events-none">
          <div className="flex items-center gap-1.5 pointer-events-auto">
            <button
              type="button"
              {...touchBind('left')}
              className="w-12 h-12 rounded-xl bg-[#0B0D12]/80 border border-[#323A4A] text-lg font-bold text-[#F4F5F7] active:bg-[#1D2432]"
            >
              ←
            </button>
            <button
              type="button"
              {...touchBind('right')}
              className="w-12 h-12 rounded-xl bg-[#0B0D12]/80 border border-[#323A4A] text-lg font-bold text-[#F4F5F7] active:bg-[#1D2432]"
            >
              →
            </button>
            <button
              type="button"
              onClick={() => shiftGear(-1)}
              className="w-10 h-12 rounded-xl bg-[#0B0D12]/80 border border-[#323A4A] text-sm font-black text-[#CBD5E1]"
            >
              A-
            </button>
            <button
              type="button"
              onClick={() => shiftGear(1)}
              className="w-10 h-12 rounded-xl bg-[#0B0D12]/80 border border-[#323A4A] text-sm font-black text-[#38BDF8]"
            >
              D+
            </button>
          </div>

          <div className="flex items-center gap-1.5 pointer-events-auto">
            <button
              type="button"
              {...touchBind('boost')}
              className="px-2.5 h-12 rounded-xl bg-[#0B0D12]/80 border border-[#323A4A] text-[11px] font-semibold text-[#33D9CB] active:bg-[#1D2432]"
            >
              DRS
            </button>
            <button
              type="button"
              {...touchBind('down')}
              className="px-2.5 h-12 rounded-xl bg-[#0B0D12]/80 border border-[#323A4A] text-[11px] font-semibold text-[#FF5A60] active:bg-[#1D2432]"
            >
              Koč.
            </button>
            <button
              type="button"
              {...touchBind('up')}
              className="w-14 h-12 rounded-xl text-xs font-bold text-[#0E1014] active:opacity-90"
              style={{ backgroundColor: playerDriver.accentHex }}
            >
              GAS
            </button>
          </div>
        </div>
      )}

      {/* Racing warnings: Collision, Slipping in Corner, Off-Track */}
      <div className="fixed top-20 inset-x-0 z-20 flex flex-col items-center gap-1.5 pointer-events-none">
        {collisionFlash && (
          <span className="inline-flex items-center gap-1.5 px-4 py-1.5 rounded-full bg-[#7F1D1D]/95 border border-[#FF4D4F] text-xs sm:text-sm font-black tracking-wide text-white shadow-xl animate-bounce">
            <AlertTriangle className="w-4 h-4 text-[#FDE047]" />
            {collisionFlash}
          </span>
        )}
        {hud.isSlipping && hud.phase === 'RACING' && (
          <span className="px-3.5 py-1 rounded-full bg-[#451A03]/90 border border-[#FB923C] text-[11px] font-black tracking-wider text-[#FDE047] shadow-lg">
            PROKLIZAVANJE! Ne koristi boost u krivini!
          </span>
        )}
        {hud.offTrack && hud.phase === 'RACING' && (
          <span className="text-xs font-semibold tracking-wider text-[#FACC15] drop-shadow-[0_2px_6px_rgba(0,0,0,0.9)]">
            VAN STAZE
          </span>
        )}
      </div>

      {/* Pause Modal */}
      {hud.phase === 'PAUSED' && (
        <div className="fixed inset-0 z-30 bg-[#0B0D12]/75 backdrop-blur-sm flex items-center justify-center p-5">
          <div className="w-full max-w-sm rounded-xl bg-[#161920] border border-[#272C38] p-6 text-center space-y-5">
            <div>
              <p className="text-xs text-[#9BA3B0] mb-1">{track.name}</p>
              <h2 className="font-display text-4xl font-bold text-[#F4F5F7]">Pauza</h2>
            </div>

            <div className="flex flex-col gap-2.5">
              <button
                type="button"
                onClick={handleTogglePause}
                className="w-full py-2.5 px-4 rounded-md text-sm font-semibold text-[#0E1014] bg-[#F4F5F7] hover:bg-white cursor-pointer"
              >
                Nastavi trku
              </button>
              <button
                type="button"
                onClick={() => handleRestart(currentGridPosRef.current)}
                className="w-full py-2.5 px-4 rounded-md text-sm font-medium text-[#E6E9EF] bg-[#1D212B] hover:bg-[#252B38] border border-[#2C3342] cursor-pointer"
              >
                Ponovo od startnih svetala
              </button>
              <button
                type="button"
                onClick={onExitToTrack}
                className="w-full py-2.5 px-4 rounded-md text-sm font-medium text-[#A3AAB7] hover:text-[#F4F5F7] cursor-pointer"
              >
                Promeni stazu
              </button>
              <button
                type="button"
                onClick={onExitToDriver}
                className="w-full py-2 px-4 rounded-md text-xs font-medium text-[#9BA3B0] hover:text-[#F4F5F7] cursor-pointer"
              >
                Promeni vozača
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Disqualified Modal (after 2 collisions = 0 hearts) */}
      {hud.phase === 'DSQ' && (
        <div className="fixed inset-0 z-40 bg-[#1A0507]/88 backdrop-blur-sm flex items-center justify-center p-5">
          <div className="w-full max-w-md rounded-2xl bg-[#161217] border-2 border-[#EF4444] p-6 sm:p-7 space-y-5 text-center shadow-[0_0_50px_rgba(239,68,68,0.35)]">
            <div className="inline-flex items-center justify-center w-14 h-14 rounded-full bg-[#450A0A] border-2 border-[#EF4444] mx-auto">
              <AlertTriangle className="w-7 h-7 text-[#FCA5A5]" />
            </div>
            <div>
              <p className="text-xs font-black uppercase tracking-[0.2em] text-[#FCA5A5]">
                Crna zastava · 3 sudara
              </p>
              <h2 className="font-display text-5xl font-black text-white mt-1 leading-none">
                DISKVALIFIKOVANA
              </h2>
              <p className="text-sm font-semibold text-[#FECACA] mt-2">
                Izgubila si sva 3 srca zbog sudara sa rivalima! Sledeću stazu krećeš sa začelja (P10).
              </p>
            </div>

            <div className="space-y-2.5 pt-1">
              {isTournament && tournamentRound < tournamentTotal && onTournamentNext && (
                <button
                  type="button"
                  onClick={() => onTournamentNext(false)}
                  className="w-full inline-flex items-center justify-center gap-2 py-3.5 px-5 rounded-xl bg-[#EF4444] hover:bg-[#DC2626] text-sm font-black text-white cursor-pointer"
                >
                  Sledeća staza (sa začelja P10)
                </button>
              )}
              <button
                type="button"
                onClick={() => handleRestart(10)}
                className="w-full inline-flex items-center justify-center gap-2 py-3.5 px-5 rounded-xl text-sm font-black text-[#0E1014] cursor-pointer"
                style={{ backgroundColor: playerDriver.accentHex }}
              >
                <RotateCcw className="w-4 h-4" />
                Ponovi stazu sa začelja (P10)
              </button>
              <div className="grid grid-cols-2 gap-2.5">
                <button
                  type="button"
                  onClick={onExitToTrack}
                  className="py-2.5 px-3 rounded-lg text-xs font-medium text-[#E6E9EF] bg-[#1D212B] hover:bg-[#252B38] border border-[#2C3342] cursor-pointer"
                >
                  Druga staza
                </button>
                <button
                  type="button"
                  onClick={onExitToDriver}
                  className="py-2.5 px-3 rounded-lg text-xs font-medium text-[#E6E9EF] bg-[#1D212B] hover:bg-[#252B38] border border-[#2C3342] cursor-pointer"
                >
                  Drugi vozač
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Victory Podium Overlay (ONLY when finishing P1) */}
      {hud.phase === 'FINISHED' && hud.position === 1 && (
        <F1PodiumOverlay
          winnerDriver={playerDriver}
          characterConfig={characterConfig}
          playerName={playerName}
          trackName={track.name}
          isTournament={isTournament}
          isTournamentChampion={Boolean(isTournament && tournamentRound >= tournamentTotal)}
          tournamentName={tournamentName}
          tournamentRound={tournamentRound}
          tournamentTotal={tournamentTotal}
          finishTimeText={formatTime(hud.playerFinishMs)}
          onReplay={() => handleRestart(1)}
          onContinue={() => {
            if (isTournament && tournamentRound < tournamentTotal && onTournamentNext) {
              onTournamentNext(true);
              return;
            }
            onNextGame({
              position: 1,
              finishTimeMs: hud.playerFinishMs,
              bestLapMs: hud.playerBestLapMs,
              totalLaps,
            });
          }}
        />
      )}

      {/* Lost Finish Modal (Must win P1 to advance!) */}
      {hud.phase === 'FINISHED' && hud.position > 1 && (
        <div className="fixed inset-0 z-30 bg-[#0B0D12]/84 backdrop-blur-sm flex items-center justify-center p-5">
          <div className="w-full max-w-md rounded-xl bg-[#161920] border border-[#EF4444]/40 p-6 sm:p-7 space-y-6">
            <div className="text-center">
              <div className="inline-flex items-center justify-center w-12 h-12 rounded-full bg-[#450A0A] border border-[#EF4444]/50 mb-3">
                <Trophy className="w-6 h-6 text-[#FCA5A5]" />
              </div>
              <p className="text-xs font-medium text-[#9BA3B0]">
                Karirana zastava · {track.name} ({totalLaps} krugova)
              </p>
              <h2 className="font-display text-5xl font-bold text-[#F4F5F7] mt-1 leading-none">
                P{hud.position} od {hud.totalCars}
              </h2>
              <p className="text-sm font-semibold text-[#FCA5A5] mt-2">
                Samo pobeda (P1) vodi dalje! Ponovi trku sa {playerDriver.firstName}m.
              </p>
            </div>

            <div className="grid grid-cols-2 gap-4 py-4 border-y border-[#232834] text-sm">
              <div>
                <div className="text-xs text-[#9BA3B0]">Ukupno vreme</div>
                <div className="font-mono tabular-nums text-xl font-semibold text-[#F4F5F7] mt-0.5">
                  {formatTime(hud.playerFinishMs)}
                </div>
              </div>
              <div className="text-right">
                <div className="text-xs text-[#9BA3B0]">Zaostatak</div>
                <div className="font-mono tabular-nums text-xl font-semibold mt-0.5 text-[#FF5A60]">
                  +{Math.abs(hud.gapSeconds).toFixed(2)}s
                </div>
              </div>
              <div>
                <div className="text-xs text-[#9BA3B0]">Najbrži krug</div>
                <div className="font-mono tabular-nums text-base font-medium text-[#E6E9EF] mt-0.5">
                  {hud.playerBestLapMs ? formatTime(hud.playerBestLapMs) : '—'}
                </div>
              </div>
              <div className="text-right">
                <div className="text-xs text-[#9BA3B0]">
                  Rekord staze{hud.newRecord ? ' (Novo!)' : ''}
                </div>
                <div className="font-mono tabular-nums text-base font-medium text-[#FACC15] mt-0.5">
                  {hud.recordLapMs ? formatTime(hud.recordLapMs) : '—'}
                </div>
              </div>
            </div>

            <div className="space-y-2.5">
              {isTournament && tournamentRound < tournamentTotal && onTournamentNext && (
                <button
                  type="button"
                  onClick={() => onTournamentNext(false)}
                  className="w-full inline-flex items-center justify-center gap-2 py-3 px-5 rounded-md text-sm font-bold text-white bg-[#EF4444] hover:bg-[#DC2626] cursor-pointer"
                >
                  Sledeća staza (sa začelja P10)
                </button>
              )}
              <button
                type="button"
                onClick={() => handleRestart(10)}
                className="w-full inline-flex items-center justify-center gap-2 py-3.5 px-5 rounded-md text-sm font-black text-[#0E1014] cursor-pointer transition-opacity hover:opacity-95"
                style={{ backgroundColor: playerDriver.accentHex }}
              >
                <RotateCcw className="w-4 h-4" />
                Ponovi trku (sa začelja P10)
              </button>
              <div className="grid grid-cols-2 gap-2.5">
                <button
                  type="button"
                  onClick={onExitToTrack}
                  className="inline-flex items-center justify-center gap-1.5 py-2.5 px-3 rounded-md text-xs font-medium text-[#E6E9EF] bg-[#1D212B] hover:bg-[#252B38] border border-[#2C3342] cursor-pointer"
                >
                  <ArrowLeft className="w-3.5 h-3.5" />
                  Druga staza
                </button>
                <button
                  type="button"
                  onClick={onExitToDriver}
                  className="py-2.5 px-3 rounded-md text-xs font-medium text-[#E6E9EF] bg-[#1D212B] hover:bg-[#252B38] border border-[#2C3342] cursor-pointer"
                >
                  Drugi vozač
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
