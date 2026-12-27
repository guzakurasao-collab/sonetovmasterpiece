export const WORLD_WIDTH = 1000;
export const WORLD_HEIGHT = 560;

export interface PlatformDef {
  id: string;
  x: number;
  y: number;
  w: number;
  h: number;
  kind: 'solid' | 'collapse_on_trigger' | 'crumble_on_step';
  triggerX?: number;
  crumbleDelaySec?: number;
  tone?: 'stone' | 'warn';
}

export interface SpikeDef {
  id: string;
  x: number;
  y: number; // resting/extended top y
  w: number;
  h: number;
  direction: 'up' | 'down';
  hiddenUntilTrigger?: boolean;
  triggerX?: number;
  slidesDown?: boolean;
}

export interface SawDef {
  id: string;
  x: number;
  y: number;
  radius: number;
  minX: number;
  maxX: number;
  speed: number;
  trollReverseX?: number;
}

export interface CrusherDef {
  id: string;
  x: number;
  y: number;
  w: number;
  h: number;
  triggerX: number;
  floorY: number;
  fallSpeed: number;
}

export interface DoorDef {
  x: number;
  y: number;
  w: number;
  h: number;
  trollSlideTriggerX?: number;
  trollTargetX?: number;
  trollSpeed?: number;
}

export interface RageLevelDef {
  id: number;
  title: string;
  subtitle: string;
  spawnX: number;
  spawnY: number;
  platforms: PlatformDef[];
  spikes: SpikeDef[];
  saws: SawDef[];
  crushers: CrusherDef[];
  door: DoorDef;
}

const WALLS = (prefix: string): PlatformDef[] => [
  { id: `${prefix}_wl`, x: -24, y: 0, w: 24, h: WORLD_HEIGHT, kind: 'solid' },
  { id: `${prefix}_wr`, x: WORLD_WIDTH, y: 0, w: 24, h: WORLD_HEIGHT, kind: 'solid' },
];

export const RAGE_LEVELS: RageLevelDef[] = [
  // Nivo 1 — uvodni trollovi
  {
    id: 1,
    title: 'Ma lagano...',
    subtitle: 'Samo dođi do vrata. Šta može da pođe po zlu?',
    spawnX: 66,
    spawnY: 382,
    platforms: [
      { id: 'l1_p1', x: 0, y: 430, w: 280, h: 160, kind: 'solid' },
      {
        id: 'l1_trap_pit',
        x: 280,
        y: 430,
        w: 105,
        h: 160,
        kind: 'collapse_on_trigger',
        triggerX: 215,
        tone: 'warn',
      },
      { id: 'l1_p2', x: 385, y: 430, w: 615, h: 160, kind: 'solid' },
      ...WALLS('l1'),
    ],
    spikes: [
      {
        id: 'l1_sp1',
        x: 515,
        y: 406,
        w: 48,
        h: 24,
        direction: 'up',
        hiddenUntilTrigger: true,
        triggerX: 455,
      },
      {
        id: 'l1_sp_door',
        x: 805,
        y: 406,
        w: 36,
        h: 24,
        direction: 'up',
        hiddenUntilTrigger: true,
        triggerX: 735,
      },
    ],
    saws: [],
    crushers: [],
    door: {
      x: 800,
      y: 356,
      w: 48,
      h: 74,
      trollSlideTriggerX: 735,
      trollTargetX: 912,
      trollSpeed: 420,
    },
  },

  // Nivo 2 — most koji se ruši + blok sa plafona
  {
    id: 2,
    title: 'Siguran most',
    subtitle: 'Ne zadržavaj se previše na pločama.',
    spawnX: 58,
    spawnY: 382,
    platforms: [
      { id: 'l2_p1', x: 0, y: 430, w: 185, h: 160, kind: 'solid' },
      {
        id: 'l2_c1',
        x: 232,
        y: 416,
        w: 92,
        h: 26,
        kind: 'crumble_on_step',
        crumbleDelaySec: 0.3,
        tone: 'warn',
      },
      {
        id: 'l2_c2',
        x: 370,
        y: 404,
        w: 92,
        h: 26,
        kind: 'crumble_on_step',
        crumbleDelaySec: 0.28,
        tone: 'warn',
      },
      {
        id: 'l2_c3',
        x: 508,
        y: 416,
        w: 92,
        h: 26,
        kind: 'crumble_on_step',
        crumbleDelaySec: 0.28,
        tone: 'warn',
      },
      { id: 'l2_p2', x: 650, y: 430, w: 350, h: 160, kind: 'solid' },
      ...WALLS('l2'),
    ],
    spikes: [
      {
        id: 'l2_sp1',
        x: 830,
        y: 406,
        w: 36,
        h: 24,
        direction: 'up',
        hiddenUntilTrigger: true,
        triggerX: 775,
      },
    ],
    saws: [],
    crushers: [
      {
        id: 'l2_cr1',
        x: 718,
        y: 78,
        w: 58,
        h: 58,
        triggerX: 660,
        floorY: 430,
        fallSpeed: 640,
      },
    ],
    door: { x: 912, y: 356, w: 48, h: 74 },
  },

  // Nivo 3 — testera + šiljci sa plafona
  {
    id: 3,
    title: 'Pazi glavu',
    subtitle: 'Ono što se vrti ne voli da te vidi.',
    spawnX: 54,
    spawnY: 382,
    platforms: [
      { id: 'l3_p1', x: 0, y: 430, w: 225, h: 160, kind: 'solid' },
      { id: 'l3_p2', x: 312, y: 430, w: 252, h: 160, kind: 'solid' },
      {
        id: 'l3_fake',
        x: 604,
        y: 392,
        w: 74,
        h: 24,
        kind: 'crumble_on_step',
        crumbleDelaySec: 0.24,
        tone: 'warn',
      },
      { id: 'l3_p3', x: 700, y: 430, w: 300, h: 160, kind: 'solid' },
      ...WALLS('l3'),
    ],
    spikes: [
      {
        id: 'l3_sp_ceil',
        x: 765,
        y: 96,
        w: 54,
        h: 28,
        direction: 'down',
        hiddenUntilTrigger: false,
        triggerX: 718,
        slidesDown: true,
      },
    ],
    saws: [
      {
        id: 'l3_saw1',
        x: 490,
        y: 412,
        radius: 19,
        minX: 348,
        maxX: 530,
        speed: 175,
        trollReverseX: 340,
      },
    ],
    crushers: [],
    door: { x: 912, y: 356, w: 48, h: 74 },
  },

  // Nivo 4 — duple rupe koje propadaju + ritam šiljaka
  {
    id: 4,
    title: 'Ne veruj podu',
    subtitle: 'Dva koraka napred, jedna rupa dole.',
    spawnX: 52,
    spawnY: 382,
    platforms: [
      { id: 'l4_p1', x: 0, y: 430, w: 165, h: 160, kind: 'solid' },
      {
        id: 'l4_pit1',
        x: 165,
        y: 430,
        w: 96,
        h: 160,
        kind: 'collapse_on_trigger',
        triggerX: 118,
        tone: 'warn',
      },
      { id: 'l4_p2', x: 261, y: 430, w: 225, h: 160, kind: 'solid' },
      {
        id: 'l4_pit2',
        x: 486,
        y: 430,
        w: 100,
        h: 160,
        kind: 'collapse_on_trigger',
        triggerX: 438,
        tone: 'warn',
      },
      { id: 'l4_p3', x: 586, y: 430, w: 414, h: 160, kind: 'solid' },
      ...WALLS('l4'),
    ],
    spikes: [
      {
        id: 'l4_sp1',
        x: 350,
        y: 406,
        w: 44,
        h: 24,
        direction: 'up',
        hiddenUntilTrigger: true,
        triggerX: 295,
      },
      {
        id: 'l4_sp2',
        x: 695,
        y: 406,
        w: 42,
        h: 24,
        direction: 'up',
        hiddenUntilTrigger: true,
        triggerX: 635,
      },
      {
        id: 'l4_sp3',
        x: 825,
        y: 406,
        w: 38,
        h: 24,
        direction: 'up',
        hiddenUntilTrigger: true,
        triggerX: 760,
      },
    ],
    saws: [],
    crushers: [],
    door: {
      x: 820,
      y: 356,
      w: 48,
      h: 74,
      trollSlideTriggerX: 758,
      trollTargetX: 916,
      trollSpeed: 450,
    },
  },

  // Nivo 5 — stepenice koje se ruše + spuštanje
  {
    id: 5,
    title: 'Stepenice smrti',
    subtitle: 'Brzo gore, još brže dole.',
    spawnX: 52,
    spawnY: 382,
    platforms: [
      { id: 'l5_p1', x: 0, y: 430, w: 160, h: 160, kind: 'solid' },
      {
        id: 'l5_s1',
        x: 210,
        y: 368,
        w: 88,
        h: 24,
        kind: 'crumble_on_step',
        crumbleDelaySec: 0.28,
        tone: 'warn',
      },
      {
        id: 'l5_s2',
        x: 352,
        y: 304,
        w: 88,
        h: 24,
        kind: 'crumble_on_step',
        crumbleDelaySec: 0.26,
        tone: 'warn',
      },
      {
        id: 'l5_top',
        x: 492,
        y: 256,
        w: 180,
        h: 28,
        kind: 'solid',
      },
      {
        id: 'l5_s3',
        x: 720,
        y: 344,
        w: 78,
        h: 24,
        kind: 'crumble_on_step',
        crumbleDelaySec: 0.24,
        tone: 'warn',
      },
      { id: 'l5_end', x: 830, y: 430, w: 170, h: 160, kind: 'solid' },
      ...WALLS('l5'),
    ],
    spikes: [
      {
        id: 'l5_sp_top',
        x: 562,
        y: 232,
        w: 40,
        h: 24,
        direction: 'up',
        hiddenUntilTrigger: true,
        triggerX: 510,
      },
    ],
    saws: [],
    crushers: [
      {
        id: 'l5_cr1',
        x: 608,
        y: 36,
        w: 48,
        h: 48,
        triggerX: 538,
        floorY: 256,
        fallSpeed: 640,
      },
    ],
    door: { x: 912, y: 356, w: 48, h: 74 },
  },

  // Nivo 6 — dve testere sa obrtanjem + vrata koja beže
  {
    id: 6,
    title: 'Testera party',
    subtitle: 'Dve se vrte, a nijedna te ne voli.',
    spawnX: 50,
    spawnY: 382,
    platforms: [
      { id: 'l6_p1', x: 0, y: 430, w: 150, h: 160, kind: 'solid' },
      { id: 'l6_p2', x: 240, y: 430, w: 235, h: 160, kind: 'solid' },
      { id: 'l6_p3', x: 560, y: 430, w: 440, h: 160, kind: 'solid' },
      ...WALLS('l6'),
    ],
    spikes: [
      {
        id: 'l6_sp_end',
        x: 836,
        y: 406,
        w: 38,
        h: 24,
        direction: 'up',
        hiddenUntilTrigger: true,
        triggerX: 774,
      },
    ],
    saws: [
      {
        id: 'l6_saw1',
        x: 425,
        y: 412,
        radius: 19,
        minX: 270,
        maxX: 448,
        speed: 190,
        trollReverseX: 255,
      },
      {
        id: 'l6_saw2',
        x: 755,
        y: 412,
        radius: 19,
        minX: 590,
        maxX: 785,
        speed: 205,
        trollReverseX: 600,
      },
    ],
    crushers: [],
    door: {
      x: 832,
      y: 356,
      w: 48,
      h: 74,
      trollSlideTriggerX: 772,
      trollTargetX: 922,
      trollSpeed: 480,
    },
  },

  // Nivo 7 — uski blokovi + dva padajuća kamena
  {
    id: 7,
    title: 'Brzi refleksi',
    subtitle: 'Tajming je sve. Nema stajanja!',
    spawnX: 48,
    spawnY: 382,
    platforms: [
      { id: 'l7_p1', x: 0, y: 430, w: 155, h: 160, kind: 'solid' },
      {
        id: 'l7_c1',
        x: 205,
        y: 410,
        w: 74,
        h: 24,
        kind: 'crumble_on_step',
        crumbleDelaySec: 0.24,
        tone: 'warn',
      },
      { id: 'l7_p2', x: 332, y: 430, w: 190, h: 160, kind: 'solid' },
      {
        id: 'l7_c2',
        x: 572,
        y: 404,
        w: 74,
        h: 24,
        kind: 'crumble_on_step',
        crumbleDelaySec: 0.22,
        tone: 'warn',
      },
      { id: 'l7_p3', x: 694, y: 430, w: 306, h: 160, kind: 'solid' },
      ...WALLS('l7'),
    ],
    spikes: [
      {
        id: 'l7_sp_ceil',
        x: 816,
        y: 86,
        w: 52,
        h: 28,
        direction: 'down',
        hiddenUntilTrigger: false,
        triggerX: 758,
        slidesDown: true,
      },
    ],
    saws: [],
    crushers: [
      {
        id: 'l7_cr1',
        x: 386,
        y: 64,
        w: 52,
        h: 52,
        triggerX: 330,
        floorY: 430,
        fallSpeed: 680,
      },
      {
        id: 'l7_cr2',
        x: 734,
        y: 64,
        w: 52,
        h: 52,
        triggerX: 684,
        floorY: 430,
        fallSpeed: 720,
      },
    ],
    door: { x: 916, y: 356, w: 48, h: 74 },
  },

  // Nivo 8 — serija skrivenih šiljaka + lažni završetak
  {
    id: 8,
    title: 'Lažna nada',
    subtitle: 'Sve izgleda ravno. Sve je laž.',
    spawnX: 48,
    spawnY: 382,
    platforms: [
      { id: 'l8_p1', x: 0, y: 430, w: 660, h: 160, kind: 'solid' },
      {
        id: 'l8_pit',
        x: 660,
        y: 430,
        w: 105,
        h: 160,
        kind: 'collapse_on_trigger',
        triggerX: 615,
        tone: 'warn',
      },
      { id: 'l8_p2', x: 765, y: 430, w: 235, h: 160, kind: 'solid' },
      ...WALLS('l8'),
    ],
    spikes: [
      {
        id: 'l8_sp1',
        x: 185,
        y: 406,
        w: 40,
        h: 24,
        direction: 'up',
        hiddenUntilTrigger: true,
        triggerX: 132,
      },
      {
        id: 'l8_sp2',
        x: 345,
        y: 406,
        w: 44,
        h: 24,
        direction: 'up',
        hiddenUntilTrigger: true,
        triggerX: 292,
      },
      {
        id: 'l8_sp3',
        x: 510,
        y: 406,
        w: 44,
        h: 24,
        direction: 'up',
        hiddenUntilTrigger: true,
        triggerX: 455,
      },
      {
        id: 'l8_sp_door',
        x: 842,
        y: 406,
        w: 36,
        h: 24,
        direction: 'up',
        hiddenUntilTrigger: true,
        triggerX: 785,
      },
    ],
    saws: [
      {
        id: 'l8_saw',
        x: 580,
        y: 412,
        radius: 17,
        minX: 240,
        maxX: 625,
        speed: 225,
      },
    ],
    crushers: [],
    door: {
      x: 836,
      y: 356,
      w: 48,
      h: 74,
      trollSlideTriggerX: 785,
      trollTargetX: 924,
      trollSpeed: 510,
    },
  },

  // Nivo 9 — pakleni miks svih zamki
  {
    id: 9,
    title: 'Skoro kraj',
    subtitle: 'Ako stigneš do desetke, svaka čast.',
    spawnX: 46,
    spawnY: 382,
    platforms: [
      { id: 'l9_p1', x: 0, y: 430, w: 145, h: 160, kind: 'solid' },
      {
        id: 'l9_pit1',
        x: 145,
        y: 430,
        w: 96,
        h: 160,
        kind: 'collapse_on_trigger',
        triggerX: 100,
        tone: 'warn',
      },
      { id: 'l9_p2', x: 241, y: 430, w: 205, h: 160, kind: 'solid' },
      {
        id: 'l9_c1',
        x: 492,
        y: 392,
        w: 72,
        h: 24,
        kind: 'crumble_on_step',
        crumbleDelaySec: 0.21,
        tone: 'warn',
      },
      {
        id: 'l9_c2',
        x: 610,
        y: 392,
        w: 72,
        h: 24,
        kind: 'crumble_on_step',
        crumbleDelaySec: 0.21,
        tone: 'warn',
      },
      { id: 'l9_p3', x: 728, y: 430, w: 272, h: 160, kind: 'solid' },
      ...WALLS('l9'),
    ],
    spikes: [
      {
        id: 'l9_sp1',
        x: 315,
        y: 406,
        w: 40,
        h: 24,
        direction: 'up',
        hiddenUntilTrigger: true,
        triggerX: 264,
      },
      {
        id: 'l9_sp_ceil',
        x: 822,
        y: 80,
        w: 50,
        h: 28,
        direction: 'down',
        hiddenUntilTrigger: false,
        triggerX: 775,
        slidesDown: true,
      },
    ],
    saws: [
      {
        id: 'l9_saw1',
        x: 412,
        y: 412,
        radius: 18,
        minX: 268,
        maxX: 425,
        speed: 220,
        trollReverseX: 255,
      },
    ],
    crushers: [
      {
        id: 'l9_cr1',
        x: 752,
        y: 56,
        w: 50,
        h: 50,
        triggerX: 690,
        floorY: 430,
        fallSpeed: 740,
      },
    ],
    door: { x: 922, y: 356, w: 48, h: 74 },
  },

  // Nivo 10 — pakleno finale živaca (posle 20 smrti ide ultimatum: Sone ili Počni opet!)
  {
    id: 10,
    title: 'Kralj živaca',
    subtitle: 'Skoro nemoguće. Posle 20 smrti videćemo istinu...',
    spawnX: 40,
    spawnY: 382,
    platforms: [
      { id: 'l10_p1', x: 0, y: 430, w: 112, h: 160, kind: 'solid' },
      {
        id: 'l10_pit1',
        x: 112,
        y: 430,
        w: 92,
        h: 160,
        kind: 'collapse_on_trigger',
        triggerX: 74,
        tone: 'warn',
      },
      { id: 'l10_p2', x: 204, y: 430, w: 140, h: 160, kind: 'solid' },
      {
        id: 'l10_c1',
        x: 384,
        y: 384,
        w: 62,
        h: 22,
        kind: 'crumble_on_step',
        crumbleDelaySec: 0.16,
        tone: 'warn',
      },
      {
        id: 'l10_c2',
        x: 488,
        y: 342,
        w: 60,
        h: 22,
        kind: 'crumble_on_step',
        crumbleDelaySec: 0.15,
        tone: 'warn',
      },
      { id: 'l10_p3', x: 596, y: 430, w: 200, h: 160, kind: 'solid' },
      {
        id: 'l10_pit2',
        x: 796,
        y: 430,
        w: 80,
        h: 160,
        kind: 'collapse_on_trigger',
        triggerX: 746,
        tone: 'warn',
      },
      { id: 'l10_p4', x: 876, y: 430, w: 124, h: 160, kind: 'solid' },
      ...WALLS('l10'),
    ],
    spikes: [
      // Ambush spike right on landing spot of Platform 2
      {
        id: 'l10_sp1',
        x: 238,
        y: 406,
        w: 34,
        h: 24,
        direction: 'up',
        hiddenUntilTrigger: true,
        triggerX: 178,
      },
      // Ceiling spike dropping straight onto crumbling Tile B
      {
        id: 'l10_sp_ceil_b',
        x: 494,
        y: 64,
        w: 48,
        h: 28,
        direction: 'down',
        hiddenUntilTrigger: false,
        triggerX: 438,
        slidesDown: true,
      },
      // Sneaky pop-up spike between the two saws on Platform 3
      {
        id: 'l10_sp_mid',
        x: 688,
        y: 406,
        w: 34,
        h: 24,
        direction: 'up',
        hiddenUntilTrigger: true,
        triggerX: 628,
      },
      // Final ambush spike revealed when the door bolts to the right edge
      {
        id: 'l10_sp_door',
        x: 880,
        y: 406,
        w: 30,
        h: 24,
        direction: 'up',
        hiddenUntilTrigger: true,
        triggerX: 816,
      },
    ],
    saws: [
      {
        id: 'l10_saw1',
        x: 695,
        y: 412,
        radius: 17,
        minX: 616,
        maxX: 706,
        speed: 270,
        trollReverseX: 575,
      },
      {
        id: 'l10_saw2',
        x: 758,
        y: 412,
        radius: 17,
        minX: 704,
        maxX: 782,
        speed: 255,
      },
    ],
    crushers: [
      {
        id: 'l10_cr1',
        x: 286,
        y: 52,
        w: 48,
        h: 48,
        triggerX: 228,
        floorY: 430,
        fallSpeed: 880,
      },
      {
        id: 'l10_cr2',
        x: 742,
        y: 52,
        w: 48,
        h: 48,
        triggerX: 676,
        floorY: 430,
        fallSpeed: 910,
      },
    ],
    door: {
      x: 884,
      y: 356,
      w: 46,
      h: 74,
      trollSlideTriggerX: 816,
      trollTargetX: 936,
      trollSpeed: 580,
    },
  },
];
