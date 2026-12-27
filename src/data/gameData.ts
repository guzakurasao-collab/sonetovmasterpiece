export type DriverId = 'kimi' | 'max';
export type TrackId =
  | 'melbourne'
  | 'shanghai'
  | 'suzuka'
  | 'bahrain'
  | 'jeddah'
  | 'miami'
  | 'montreal'
  | 'monaco'
  | 'barcelona'
  | 'spielberg'
  | 'silverstone'
  | 'spa'
  | 'hungaroring'
  | 'zandvoort'
  | 'monza'
  | 'madrid'
  | 'baku'
  | 'singapore'
  | 'cota'
  | 'mexico'
  | 'interlagos'
  | 'las_vegas'
  | 'lusail'
  | 'yas_marina';

export type TrackCategory = 'klasicna' | 'ulicna';
export type GameStage =
  | 'INTRO'
  | 'CHARACTER_CREATE'
  | 'DRIVER_SELECT'
  | 'TRACK_SELECT'
  | 'RACE_READY'
  | 'RACING'
  | 'NEXT_GAME'
  | 'THIRD_GAME'
  | 'FOURTH_GAME';
export type WeatherCondition = 'suvo' | 'promenljivo' | 'kisa';
export type RaceDifficulty = 'easy' | 'normal' | 'hard' | 'ultra_hard';

export interface DifficultyOption {
  id: RaceDifficulty;
  label: string;
  note: string;
  aiPaceMult: number;
  aiAccelMult: number;
  aiBoostChanceMult: number;
  aiCornerMult: number;
}

export const DIFFICULTY_OPTIONS: DifficultyOption[] = [
  {
    id: 'easy',
    label: 'Lako',
    note: 'Mirniji tempo za zagrevanje',
    aiPaceMult: 0.9,
    aiAccelMult: 0.88,
    aiBoostChanceMult: 0.45,
    aiCornerMult: 0.9,
  },
  {
    id: 'normal',
    label: 'Srednje',
    note: 'Uravnotežena F1 borba',
    aiPaceMult: 0.97,
    aiAccelMult: 0.96,
    aiBoostChanceMult: 0.85,
    aiCornerMult: 0.96,
  },
  {
    id: 'hard',
    label: 'Teško',
    note: 'Agresivni rivali i brz ritam',
    aiPaceMult: 1.03,
    aiAccelMult: 1.05,
    aiBoostChanceMult: 1.25,
    aiCornerMult: 1.02,
  },
  {
    id: 'ultra_hard',
    label: 'ULTRA HARD',
    note: 'Pakleno teško, ali može da se dobije!',
    aiPaceMult: 1.07,
    aiAccelMult: 1.14,
    aiBoostChanceMult: 1.65,
    aiCornerMult: 1.06,
  },
];

export interface DriverStats {
  topSpeed: number;
  acceleration: number;
  handling: number;
  aggression: number;
}

export interface Driver {
  id: DriverId;
  firstName: string;
  lastName: string;
  fullName: string;
  number: string;
  numberNote: string;
  country: string;
  teamName: string;
  teamShortName: string;
  teamStyle: string;
  carName: string;
  drivingStyle: string;
  description: string;
  accentHex: string;
  accentSoft: string;
  accentBorder: string;
  accentText: string;
  imageUrl: string;
  carImageUrl: string;
  stats: DriverStats;
}

export interface BlueprintTheme {
  bgFrom: string;
  bgTo: string;
  glow: string;
}

export interface Track {
  id: TrackId;
  round: number;
  name: string;
  city: string;
  country: string;
  subtitle: string;
  category: TrackCategory;
  isSprint?: boolean;
  description: string;
  lengthKm: string;
  corners: number;
  profile: string;
  defaultWeather: WeatherCondition;
  weatherLabel: string;
  imageUrl?: string;
  blueprintTheme?: BlueprintTheme;
  svgPath: string;
  startPoint: { x: number; y: number };
  recommendedFor: DriverId;
}

export const DRIVERS: Driver[] = [
  {
    id: 'kimi',
    firstName: 'Kimi',
    lastName: 'Antonelli',
    fullName: 'Kimi Antonelli',
    number: '12',
    numberNote: 'Stalni F1 broj',
    country: 'Italija',
    teamName: 'Mercedes-AMG Petronas',
    teamShortName: 'Mercedes',
    teamStyle: 'Mercedes-AMG · Srebrno-tirkizni bolid',
    carName: 'Srebrna strela',
    drivingStyle: 'Precizna linija i mirna kontrola',
    description:
      'Mladi italijanski talenat poznat po izuzetnom osećaju za prianjanje u brzim krivinama i hladnokrvnim preticanjima na kočenju.',
    accentHex: '#00C4B4',
    accentSoft: 'bg-[#00C4B4]/12',
    accentBorder: 'border-[#00C4B4]',
    accentText: 'text-[#33D9CB]',
    imageUrl: '/src/assets/images/driver_kimi_antonelli_1797992578896.jpg',
    carImageUrl: '/src/assets/images/car_kimi_mercedes_1797992784123.jpg',
    stats: {
      topSpeed: 93,
      acceleration: 95,
      handling: 96,
      aggression: 87,
    },
  },
  {
    id: 'max',
    firstName: 'Max',
    lastName: 'Verstappen',
    fullName: 'Max Verstappen',
    number: '3',
    numberNote: 'F1 broj 2026',
    country: 'Holandija',
    teamName: 'Oracle Red Bull Racing',
    teamShortName: 'Red Bull',
    teamStyle: 'Red Bull · Tamnoplavo-crveni bolid',
    carName: 'Red Bull bolid',
    drivingStyle: 'Agresivno kasno kočenje i čista brzina',
    description:
      'Beskompromisni šampion koji napada svaki ivičnjak. Najjači je na promenljivom vremenu i u direktnim duelima točak uz točak.',
    accentHex: '#E1262D',
    accentSoft: 'bg-[#E1262D]/12',
    accentBorder: 'border-[#E1262D]',
    accentText: 'text-[#FF5A60]',
    imageUrl: '/src/assets/images/driver_max_young_1797992784930.jpg',
    carImageUrl: '/src/assets/images/car_max_redbull_1797992785718.jpg',
    stats: {
      topSpeed: 96,
      acceleration: 94,
      handling: 94,
      aggression: 98,
    },
  },
];

export const TRACKS: Track[] = [
  {
    id: 'melbourne',
    round: 1,
    name: 'Albert Park',
    city: 'Melburn',
    country: 'Australija',
    subtitle: 'Otvaranje sezone',
    category: 'ulicna',
    description: 'Brza staza oko jezera u srcu Melburna sa mešavinom brzih šikana i nepredvidivog prolećnog vetra.',
    lengthKm: '5.28 km',
    corners: 14,
    profile: 'Brza poluučlična',
    defaultWeather: 'suvo',
    weatherLabel: 'Vedro i prijatno',
    imageUrl: '/src/assets/images/track_melbourne_1797993099317.jpg',
    svgPath:
      'M 20 62 L 42 64 C 52 65, 62 60, 70 52 C 78 44, 84 36, 82 26 C 80 18, 68 18, 62 24 L 54 32 L 42 26 C 32 22, 22 24, 18 34 L 16 48 C 15 56, 17 62, 20 62 Z',
    startPoint: { x: 34, y: 63 },
    recommendedFor: 'kimi',
  },
  {
    id: 'shanghai',
    round: 2,
    name: 'Šangaj',
    city: 'Šangaj',
    country: 'Kina',
    subtitle: 'Međunarodni autodrom',
    category: 'klasicna',
    isSprint: true,
    description: 'Čuvena beskonačna prva krivina, dugačak zadnji pravac i jaka kočenja koja troše prednje gume.',
    lengthKm: '5.45 km',
    corners: 16,
    profile: 'Dugi pravci',
    defaultWeather: 'promenljivo',
    weatherLabel: 'Oblačno i hladnije',
    blueprintTheme: { bgFrom: '#17131A', bgTo: '#111622', glow: '#E1262D' },
    svgPath:
      'M 22 66 L 78 66 C 86 66, 86 58, 76 54 L 46 46 C 36 42, 30 34, 34 26 C 38 18, 52 18, 56 26 C 58 32, 66 32, 72 28 C 78 24, 72 14, 58 14 L 30 16 C 18 18, 12 28, 18 38 L 28 46 L 16 56 C 12 60, 15 66, 22 66 Z',
    startPoint: { x: 52, y: 66 },
    recommendedFor: 'max',
  },
  {
    id: 'suzuka',
    round: 3,
    name: 'Suzuka',
    city: 'Suzuka',
    country: 'Japan',
    subtitle: 'Legendarna osmica',
    category: 'klasicna',
    description: 'Jedina staza u obliku osmice u kalendaru, čuvena po brzim S-krivinama i preciznom ritmu.',
    lengthKm: '5.81 km',
    corners: 18,
    profile: 'Brza i tehnička',
    defaultWeather: 'suvo',
    weatherLabel: 'Suvo i vedro',
    imageUrl: '/src/assets/images/track_suzuka_1797992961720.jpg',
    svgPath:
      'M 18 62 L 42 46 L 64 30 C 72 24, 84 24, 87 34 C 90 44, 82 54, 72 52 L 56 46 L 34 30 C 26 24, 14 26, 12 36 C 10 46, 18 54, 28 52 L 46 46 L 60 56 C 68 62, 62 72, 48 70 L 22 68 C 14 68, 12 65, 18 62 Z',
    startPoint: { x: 64, y: 48 },
    recommendedFor: 'kimi',
  },
  {
    id: 'bahrain',
    round: 4,
    name: 'Bahrein',
    city: 'Sahir',
    country: 'Bahrein',
    subtitle: 'Pustinjska noćna trka',
    category: 'klasicna',
    description: 'Grub pustinjski asfalt pod reflektorima, tri DRS zone i mnoštvo čistih mesta za preticanje.',
    lengthKm: '5.41 km',
    corners: 15,
    profile: 'Kočenje i trakcija',
    defaultWeather: 'suvo',
    weatherLabel: 'Suva pustinjska noć',
    blueprintTheme: { bgFrom: '#211811', bgTo: '#121319', glow: '#F59E0B' },
    svgPath:
      'M 20 66 L 76 66 C 84 66, 86 58, 78 52 L 62 44 C 54 40, 56 30, 66 28 C 74 26, 76 18, 66 16 L 34 16 C 24 16, 20 24, 24 32 L 34 40 C 40 45, 36 52, 26 50 L 18 48 C 12 47, 12 66, 20 66 Z',
    startPoint: { x: 48, y: 66 },
    recommendedFor: 'max',
  },
  {
    id: 'jeddah',
    round: 5,
    name: 'Džeda',
    city: 'Džeda',
    country: 'Saudijska Arabija',
    subtitle: 'Najbrža ulična staza',
    category: 'ulicna',
    description: 'Slepe brze krivine tik uz betonske zidove i Crveno more pod reflektorima.',
    lengthKm: '6.17 km',
    corners: 27,
    profile: 'Ekstremna brzina',
    defaultWeather: 'suvo',
    weatherLabel: 'Topla noć uz more',
    imageUrl: '/src/assets/images/track_jeddah_1797993100549.jpg',
    svgPath:
      'M 24 72 C 30 62, 36 52, 42 40 C 48 28, 56 18, 68 14 C 76 12, 82 18, 78 24 L 68 30 C 60 36, 56 46, 48 56 C 42 64, 34 72, 24 72 Z',
    startPoint: { x: 30, y: 66 },
    recommendedFor: 'max',
  },
  {
    id: 'miami',
    round: 6,
    name: 'Majami',
    city: 'Majami',
    country: 'SAD',
    subtitle: 'Oko stadiona',
    category: 'ulicna',
    isSprint: true,
    description: 'Vrela atmosfera Floride, brzi sektori i tesna šikana koja traži savršen izlaz na dugačak pravac.',
    lengthKm: '5.41 km',
    corners: 19,
    profile: 'Srednja brzina',
    defaultWeather: 'suvo',
    weatherLabel: 'Vruće i sunčano',
    imageUrl: '/src/assets/images/track_miami_1797993100724.jpg',
    svgPath:
      'M 18 58 L 78 58 C 86 58, 88 50, 82 44 L 74 36 C 68 30, 62 32, 56 36 L 44 26 C 36 20, 24 22, 18 32 L 14 44 C 12 52, 14 58, 18 58 Z',
    startPoint: { x: 48, y: 58 },
    recommendedFor: 'max',
  },
  {
    id: 'montreal',
    round: 7,
    name: 'Žil Vilnev',
    city: 'Montreal',
    country: 'Kanada',
    subtitle: 'Zid šampiona',
    category: 'ulicna',
    isSprint: true,
    description: 'Poluučlična staza na ostrvu sa nizom pravaca i oštrih šikana gde se ivičnjaci jašu do maksimuma.',
    lengthKm: '4.36 km',
    corners: 14,
    profile: 'Stani-kreni ritam',
    defaultWeather: 'promenljivo',
    weatherLabel: 'Mogući letnji pljuskovi',
    blueprintTheme: { bgFrom: '#101C19', bgTo: '#11151E', glow: '#00C4B4' },
    svgPath:
      'M 14 58 C 22 48, 36 38, 52 28 C 66 20, 80 14, 86 18 C 90 22, 84 30, 74 36 L 56 48 C 44 56, 32 66, 20 68 C 12 68, 10 62, 14 58 Z',
    startPoint: { x: 64, y: 42 },
    recommendedFor: 'max',
  },
  {
    id: 'monaco',
    round: 8,
    name: 'Monako',
    city: 'Monte Karlo',
    country: 'Monako',
    subtitle: 'Ulična staza',
    category: 'ulicna',
    description: 'Uske gradske ulice između ograda i luke. Svaka greška košta poziciju, a preciznost odlučuje pobednika.',
    lengthKm: '3.34 km',
    corners: 19,
    profile: 'Tehnička kontrola',
    defaultWeather: 'suvo',
    weatherLabel: 'Vedro uz more',
    imageUrl: '/src/assets/images/track_monaco_1797992579600.jpg',
    svgPath:
      'M 18 65 L 34 65 C 40 65, 42 58, 48 56 L 62 56 C 68 56, 72 52, 72 46 C 72 40, 82 38, 86 32 C 90 25, 83 18, 76 22 L 62 32 C 58 35, 53 33, 52 28 C 51 22, 44 19, 39 23 L 32 30 C 28 34, 26 41, 20 44 C 14 47, 12 55, 15 61 C 16 64, 17 65, 18 65 Z',
    startPoint: { x: 26, y: 65 },
    recommendedFor: 'kimi',
  },
  {
    id: 'barcelona',
    round: 9,
    name: 'Barselona-Katalunja',
    city: 'Barselona',
    country: 'Španija',
    subtitle: 'Test aerodinamike',
    category: 'klasicna',
    description: 'Savršeno uravnotežena staza sa dugim brzim krivinama gde se vidi prava snaga bolida i šasije.',
    lengthKm: '4.66 km',
    corners: 14,
    profile: 'Balans i prijanjanje',
    defaultWeather: 'suvo',
    weatherLabel: 'Sunčano i toplo',
    blueprintTheme: { bgFrom: '#221712', bgTo: '#131620', glow: '#F97316' },
    svgPath:
      'M 18 62 L 72 62 C 82 62, 86 52, 80 42 L 68 24 C 62 16, 48 16, 42 26 L 36 36 C 32 42, 24 38, 22 30 C 20 22, 12 24, 12 36 L 12 54 C 12 60, 14 62, 18 62 Z',
    startPoint: { x: 46, y: 62 },
    recommendedFor: 'kimi',
  },
  {
    id: 'spielberg',
    round: 10,
    name: 'Red Bul Ring',
    city: 'Špilberg',
    country: 'Austrija',
    subtitle: 'Planinski sprint',
    category: 'klasicna',
    description: 'Kratak krug u srcu Alpa sa samo deset krivina, tri snažna pravca i brzim preticanjima uzbrdo i nizbrdo.',
    lengthKm: '4.32 km',
    corners: 10,
    profile: 'Kratka i brza',
    defaultWeather: 'suvo',
    weatherLabel: 'Vedro u Alpima',
    imageUrl: '/src/assets/images/track_spielberg_1797992963038.jpg',
    svgPath:
      'M 18 62 L 66 62 C 74 62, 76 54, 72 48 L 54 22 C 50 16, 40 16, 36 22 L 26 36 C 22 42, 28 46, 38 42 L 48 38 C 56 35, 62 42, 56 48 L 28 48 C 18 48, 12 56, 18 62 Z',
    startPoint: { x: 42, y: 62 },
    recommendedFor: 'max',
  },
  {
    id: 'silverstone',
    round: 11,
    name: 'Silverston',
    city: 'Silverston',
    country: 'Velika Britanija',
    subtitle: 'Brze krivine',
    category: 'klasicna',
    isSprint: true,
    description: 'Široki aerodromski asfalt sa povezanim krivinama koje se prolaze na samoj granici prijanjanja.',
    lengthKm: '5.89 km',
    corners: 18,
    profile: 'Aerodinamika',
    defaultWeather: 'promenljivo',
    weatherLabel: 'Oblačno i vetrovito',
    imageUrl: '/src/assets/images/track_silverstone_1797992579555.jpg',
    svgPath:
      'M 20 58 L 46 66 C 53 68, 59 64, 62 58 L 69 47 C 72 42, 79 44, 83 41 C 90 36, 88 26, 80 24 L 63 21 C 57 20, 54 27, 48 28 L 36 22 C 28 19, 21 25, 22 33 L 24 44 C 24 49, 17 51, 16 55 C 16 57, 18 58, 20 58 Z',
    startPoint: { x: 35, y: 63 },
    recommendedFor: 'max',
  },
  {
    id: 'spa',
    round: 12,
    name: 'Spa-Frankoršamp',
    city: 'Spa',
    country: 'Belgija',
    subtitle: 'Planinska staza',
    category: 'klasicna',
    description: 'Najduža i najuzbudljivija staza kroz šumu Ardena, sa strmim usponima i nepredvidivim vremenskim uslovima.',
    lengthKm: '7.00 km',
    corners: 19,
    profile: 'Izazovna i brza',
    defaultWeather: 'kisa',
    weatherLabel: 'Moguća kiša i magla',
    imageUrl: '/src/assets/images/track_spa_1797992580450.jpg',
    svgPath:
      'M 16 62 L 32 68 C 38 70, 41 64, 46 58 L 56 44 C 60 39, 68 37, 74 32 L 84 23 C 89 19, 86 13, 79 14 L 64 19 C 56 22, 48 18, 42 22 C 36 26, 39 34, 34 38 L 22 44 C 15 47, 11 54, 14 60 Z',
    startPoint: { x: 26, y: 66 },
    recommendedFor: 'max',
  },
  {
    id: 'hungaroring',
    round: 13,
    name: 'Hungaroring',
    city: 'Budimpešta',
    country: 'Mađarska',
    subtitle: 'Krivudava arena',
    category: 'klasicna',
    description: 'Uske i povezane krivine u prirodnom amfiteatru pored Budimpešte gde su kvalifikacije i strategija ključni.',
    lengthKm: '4.38 km',
    corners: 14,
    profile: 'Visoko prijanjanje',
    defaultWeather: 'suvo',
    weatherLabel: 'Letnja vrelina',
    blueprintTheme: { bgFrom: '#121E18', bgTo: '#131620', glow: '#22C55E' },
    svgPath:
      'M 22 66 L 68 66 C 78 66, 84 58, 80 48 L 72 34 C 68 26, 58 22, 50 28 C 44 33, 38 28, 42 20 C 46 12, 30 12, 24 22 L 18 36 C 14 46, 22 52, 32 48 L 46 44 C 54 42, 56 54, 46 56 L 24 56 C 16 56, 14 66, 22 66 Z',
    startPoint: { x: 46, y: 66 },
    recommendedFor: 'kimi',
  },
  {
    id: 'zandvoort',
    round: 14,
    name: 'Zandvort',
    city: 'Zandvort',
    country: 'Holandija',
    subtitle: 'Staza među dinama',
    category: 'klasicna',
    isSprint: true,
    description: 'Strme nagnute krivine uz obalu Severnog mora i domaća publika Maxa Verstappena.',
    lengthKm: '4.26 km',
    corners: 14,
    profile: 'Nagnute krivine',
    defaultWeather: 'suvo',
    weatherLabel: 'Vetrovito uz more',
    imageUrl: '/src/assets/images/track_zandvoort_1797992964268.jpg',
    svgPath:
      'M 20 64 L 54 64 C 66 64, 72 54, 66 44 C 62 36, 74 32, 82 28 C 90 24, 86 14, 76 16 L 56 22 C 48 24, 46 36, 38 38 L 24 38 C 14 38, 12 50, 16 58 C 17 62, 18 64, 20 64 Z',
    startPoint: { x: 38, y: 64 },
    recommendedFor: 'max',
  },
  {
    id: 'monza',
    round: 15,
    name: 'Monca',
    city: 'Monca',
    country: 'Italija',
    subtitle: 'Hram brzine',
    category: 'klasicna',
    description: 'Najduži pravci u sezoni, nagla kočenja u šikanama i vožnja pod punim gasom kroz kraljevski park.',
    lengthKm: '5.79 km',
    corners: 11,
    profile: 'Maksimalna brzina',
    defaultWeather: 'suvo',
    weatherLabel: 'Suvo i sunčano',
    imageUrl: '/src/assets/images/track_monza_1797992578347.jpg',
    svgPath:
      'M 22 68 L 78 68 C 86 68, 90 62, 87 54 L 82 44 C 79 39, 73 39, 69 42 L 58 49 C 53 52, 47 50, 44 45 L 40 34 C 38 27, 31 24, 24 27 L 18 30 C 12 33, 12 42, 16 48 L 16 61 C 16 65, 19 68, 22 68 Z',
    startPoint: { x: 48, y: 68 },
    recommendedFor: 'kimi',
  },
  {
    id: 'madrid',
    round: 16,
    name: 'Madrid',
    city: 'Madrid',
    country: 'Španija',
    subtitle: 'Nova staza 2026',
    category: 'ulicna',
    description: 'Moderna hibridna ulična i klasična staza oko sajamskog kompleksa IFEMA sa nagnutom krivinom.',
    lengthKm: '5.47 km',
    corners: 22,
    profile: 'Hibridna ulična',
    defaultWeather: 'suvo',
    weatherLabel: 'Suvo i sunčano',
    blueprintTheme: { bgFrom: '#241418', bgTo: '#131520', glow: '#EF4444' },
    svgPath:
      'M 18 60 L 52 60 C 62 60, 70 64, 78 58 C 86 52, 86 38, 76 32 L 62 24 C 54 20, 46 28, 40 32 C 32 36, 28 24, 20 26 C 12 28, 12 42, 14 52 C 15 58, 16 60, 18 60 Z',
    startPoint: { x: 36, y: 60 },
    recommendedFor: 'kimi',
  },
  {
    id: 'baku',
    round: 17,
    name: 'Baku',
    city: 'Baku',
    country: 'Azerbejdžan',
    subtitle: 'Stari grad i pravac',
    category: 'ulicna',
    description: 'Najuski prolaz pored srednjovekovne tvrđave i najduži puni gas uz Kaspijsko more.',
    lengthKm: '6.00 km',
    corners: 20,
    profile: 'Pravac i 90° krivine',
    defaultWeather: 'suvo',
    weatherLabel: 'Vetrovito i vedro',
    imageUrl: '/src/assets/images/track_baku_1797993100580.jpg',
    svgPath:
      'M 16 64 L 78 64 L 84 52 L 68 52 L 68 38 L 48 38 L 48 24 L 28 24 L 24 38 L 16 44 Z',
    startPoint: { x: 46, y: 64 },
    recommendedFor: 'max',
  },
  {
    id: 'singapore',
    round: 18,
    name: 'Marina Bej',
    city: 'Singapur',
    country: 'Singapur',
    subtitle: 'Noćna ulična trka',
    category: 'ulicna',
    isSprint: true,
    description: 'Spektakularna trka pod hiljadama reflektora u srcu grada sa vlažnim vazduhom i zidovima uz asfalt.',
    lengthKm: '4.94 km',
    corners: 19,
    profile: 'Noćna izdržljivost',
    defaultWeather: 'promenljivo',
    weatherLabel: 'Noć i visoka vlažnost',
    imageUrl: '/src/assets/images/track_singapore_1797992962528.jpg',
    svgPath:
      'M 18 58 L 36 58 L 36 44 L 52 44 L 52 56 L 72 56 C 82 56, 86 48, 82 38 L 76 26 C 72 18, 60 18, 54 24 L 40 24 L 30 32 L 16 32 C 12 32, 12 58, 18 58 Z',
    startPoint: { x: 26, y: 58 },
    recommendedFor: 'kimi',
  },
  {
    id: 'cota',
    round: 19,
    name: 'Ostin (COTA)',
    city: 'Ostin',
    country: 'SAD',
    subtitle: 'Teksas uspon',
    category: 'klasicna',
    description: 'Strmi uspon u prvu krivinu, brze kombinacije inspirisane klasicima i dugačak zadnji pravac.',
    lengthKm: '5.51 km',
    corners: 20,
    profile: 'Kompletna staza',
    defaultWeather: 'suvo',
    weatherLabel: 'Toplo i sunčano',
    imageUrl: '/src/assets/images/track_cota_1797993101071.jpg',
    svgPath:
      'M 16 64 L 68 64 L 84 36 C 88 28, 82 20, 72 22 L 56 30 L 44 20 L 32 32 L 22 44 L 16 64 Z',
    startPoint: { x: 42, y: 64 },
    recommendedFor: 'max',
  },
  {
    id: 'mexico',
    round: 20,
    name: 'Meksiko Siti',
    city: 'Meksiko Siti',
    country: 'Meksiko',
    subtitle: 'Velika nadmorska visina',
    category: 'klasicna',
    description: 'Preko 2.200 m nadmorske visine donosi redak vazduh, rekordne brzine na pravcu i stadion Foro Sol.',
    lengthKm: '4.30 km',
    corners: 17,
    profile: 'Redak vazduh i brzina',
    defaultWeather: 'suvo',
    weatherLabel: 'Sunčano u planini',
    blueprintTheme: { bgFrom: '#1C1524', bgTo: '#12161E', glow: '#A855F7' },
    svgPath:
      'M 18 64 L 78 64 C 86 64, 86 54, 78 52 L 62 50 L 54 34 L 40 22 C 32 16, 22 18, 20 28 L 28 38 L 16 48 C 12 52, 12 64, 18 64 Z',
    startPoint: { x: 48, y: 64 },
    recommendedFor: 'max',
  },
  {
    id: 'interlagos',
    round: 21,
    name: 'Interlagos',
    city: 'Sao Paulo',
    country: 'Brazil',
    subtitle: 'Klasik pun drame',
    category: 'klasicna',
    isSprint: true,
    description: 'Kratka, valovita staza poznata po kišnim dramama, odličnim mestima za preticanje i glasnim tribinama.',
    lengthKm: '4.31 km',
    corners: 15,
    profile: 'Visinske promene',
    defaultWeather: 'promenljivo',
    weatherLabel: 'Promenljivo i olujno',
    imageUrl: '/src/assets/images/track_interlagos_1797992962758.jpg',
    svgPath:
      'M 24 68 L 68 68 C 78 68, 86 60, 84 48 C 82 36, 72 30, 62 36 C 55 40, 48 34, 52 26 C 56 18, 44 12, 34 18 L 22 26 C 14 32, 16 44, 24 46 C 32 48, 36 56, 26 60 C 18 63, 18 68, 24 68 Z',
    startPoint: { x: 46, y: 68 },
    recommendedFor: 'max',
  },
  {
    id: 'las_vegas',
    round: 22,
    name: 'Las Vegas',
    city: 'Las Vegas',
    country: 'SAD',
    subtitle: 'Bulevar pod svetlima',
    category: 'ulicna',
    description: 'Noćni sprint niz čuveni Strip sa hladnim pustinjskim asfaltom i preticanjima preko 340 km/h.',
    lengthKm: '6.20 km',
    corners: 17,
    profile: 'Ekstremni pravac',
    defaultWeather: 'suvo',
    weatherLabel: 'Hladna pustinjska noć',
    imageUrl: '/src/assets/images/track_las_vegas_1797993100681.jpg',
    svgPath:
      'M 16 58 L 80 58 C 86 58, 86 44, 78 40 L 66 34 C 58 30, 48 22, 36 22 C 24 22, 14 30, 14 42 L 16 58 Z',
    startPoint: { x: 46, y: 58 },
    recommendedFor: 'max',
  },
  {
    id: 'lusail',
    round: 23,
    name: 'Lusail',
    city: 'Lusail',
    country: 'Katar',
    subtitle: 'Noćni ritam pustinje',
    category: 'klasicna',
    isSprint: true,
    description: 'Glatka staza prepuna brzih srednjih krivina pod moćnim reflektorima sa jakim opterećenjem na gume.',
    lengthKm: '5.42 km',
    corners: 16,
    profile: 'Brze povezane krivine',
    defaultWeather: 'suvo',
    weatherLabel: 'Toplo noću',
    blueprintTheme: { bgFrom: '#1E121B', bgTo: '#11141E', glow: '#D946EF' },
    svgPath:
      'M 18 64 L 78 64 C 86 64, 86 52, 76 48 L 62 44 C 54 42, 54 32, 64 28 C 72 24, 68 14, 56 16 L 32 20 C 20 22, 14 34, 22 44 L 30 50 L 18 54 C 12 56, 12 64, 18 64 Z',
    startPoint: { x: 48, y: 64 },
    recommendedFor: 'kimi',
  },
  {
    id: 'yas_marina',
    round: 24,
    name: 'Yas Marina',
    city: 'Abu Dabi',
    country: 'Abu Dabi',
    subtitle: 'Finale u sumrak',
    category: 'ulicna',
    description: 'Trka koja počinje u zalazak sunca i završava pod reflektorima pored marine i osvetljenog hotela.',
    lengthKm: '5.28 km',
    corners: 16,
    profile: 'Sumrak i noć',
    defaultWeather: 'suvo',
    weatherLabel: 'Suvo i toplo veče',
    imageUrl: '/src/assets/images/track_yas_marina_1797992964000.jpg',
    svgPath:
      'M 20 56 L 58 56 C 68 56, 76 52, 82 44 C 88 36, 86 24, 76 22 L 60 22 L 54 32 L 38 32 L 34 22 L 20 22 C 13 22, 12 34, 16 42 L 16 52 C 16 54, 18 56, 20 56 Z',
    startPoint: { x: 40, y: 56 },
    recommendedFor: 'kimi',
  },
];

export const WEATHER_OPTIONS: { id: WeatherCondition; label: string; note: string }[] = [
  { id: 'suvo', label: 'Suvo', note: 'Maksimalno prijanjanje' },
  { id: 'promenljivo', label: 'Promenljivo', note: 'Oblačno i hladniji asfalt' },
  { id: 'kisa', label: 'Kiša', note: 'Klizava staza i sprej' },
];

export const LAP_OPTIONS = [3, 5, 10] as const;

export function isTrackId(value: unknown): value is TrackId {
  return typeof value === 'string' && TRACKS.some((t) => t.id === value);
}

export function getDriverById(id: DriverId | null): Driver | null {
  return DRIVERS.find((d) => d.id === id) ?? null;
}

export function getTrackById(id: TrackId | null): Track | null {
  return TRACKS.find((t) => t.id === id) ?? null;
}
