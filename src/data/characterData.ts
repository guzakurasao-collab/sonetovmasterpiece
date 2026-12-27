export type FaceShapeId = 'oval' | 'round' | 'heart';
export type EyeStyleId = 'almond' | 'big' | 'cat' | 'wink';
export type BrowStyleId = 'natural' | 'arched' | 'bold';
export type BlushStyleId = 'none' | 'blush' | 'freckles' | 'both';
export type MakeupStyleId = 'natural' | 'soft_glam' | 'glossy_glam';
export type HeadPoseId =
  | 'upright'
  | 'selfie_tilt'
  | 'mirror_selfie'
  | 'hands_head'
  | 'hand_chin'
  | 'playful_pose'
  | 'walk_pose';
export type LipStyleId = 'smile' | 'pout' | 'lined_pout' | 'smirk' | 'kiss' | 'neutral';
export type AccessoryId =
  | 'none'
  | 'thin_wire_glasses'
  | 'cat_eye_glasses'
  | 'round_glasses'
  | 'rect_glasses'
  | 'gold_rim_glasses'
  | 'tinted_sunglasses'
  | 'oval_sunglasses'
  | 'sunglasses'
  | 'earmuffs'
  | 'hoops'
  | 'ear_piercings'
  | 'gold_watch'
  | 'belly_chain'
  | 'black_nails'
  | 'white_nails'
  | 'silver_pendant'
  | 'necklace'
  | 'choker';

export type HairStyleId =
  | 'signature_waves'
  | 'long_wave'
  | 'straight_long'
  | 'curtain_bangs'
  | 'wolf_cut'
  | 'half_up'
  | 'sleek_bob'
  | 'bob'
  | 'high_bun'
  | 'space_buns'
  | 'ponytail'
  | 'curly'
  | 'braids'
  | 'short_pixie';

export type HairDensityId = 'thin' | 'normal' | 'thick' | 'extra_thick';
export type HairHighlightId =
  | 'none'
  | 'satirana'
  | 'half_half'
  | 'half_satirana'
  | 'blonde_streaks'
  | 'honey_balayage'
  | 'money_piece';

export type TattooId =
  | 'sternum_star'
  | 'shoulder_rose'
  | 'arm_butterfly'
  | 'forearm_stars'
  | 'arm_minimal'
  | 'sleeve_botanical'
  | 'neck_heart'
  | 'thigh_moon';

export type TopStyleId =
  | 'lace_corset'
  | 'lace_sleeve_top'
  | 'sheer_mesh_top'
  | 'cropped_turtleneck'
  | 'leather_crop_white'
  | 'jersey_92'
  | 'off_shoulder'
  | 'tshirt'
  | 'crop_top'
  | 'hoodie'
  | 'sweater'
  | 'leather_jacket'
  | 'racing_jersey'
  | 'dress'
  | 'halter_mini_dress'
  | 'midi_flow_dress'
  | 'wrap_midi_dress'
  | 'lace_midi_dress'
  | 'trench_coat'
  | 'cropped_blazer_dress'
  | 'ruffle_mini_dress';

export type TightsStyleId = 'none' | 'black_sheer' | 'burgundy_lace' | 'black_lace';

export type BottomStyleId =
  | 'jeans'
  | 'baggy_jeans'
  | 'palazzo_pants'
  | 'denim_jorts'
  | 'skirt'
  | 'pleated_skirt'
  | 'mini_skirt'
  | 'midi_skirt'
  | 'satin_skirt'
  | 'cargo'
  | 'shorts'
  | 'joggers';

export type ShoeStyleId =
  | 'sneakers'
  | 'ankle_boots'
  | 'chelsea_boots'
  | 'combat_boots'
  | 'knee_boots'
  | 'knee_heeled'
  | 'buckled_knee'
  | 'overknee_boots'
  | 'overknee_heeled'
  | 'heeled_boots'
  | 'platform_boots'
  | 'sock_boots'
  | 'lace_heel_boots'
  | 'cowboy_boots'
  | 'suede_boots'
  | 'boots'
  | 'heels'
  | 'loafers';

export type BootDetailId =
  | 'none'
  | 'white_socks'
  | 'buckles'
  | 'chains'
  | 'zipper'
  | 'pearls'
  | 'fur_trim'
  | 'straps';

export type BagStyleId =
  | 'none'
  | 'crossbody'
  | 'shoulder'
  | 'canvas_tote'
  | 'tote'
  | 'clutch'
  | 'mini_bag'
  | 'backpack'
  | 'heart_bag';

export function isDressTop(topStyle: TopStyleId): boolean {
  return (
    topStyle === 'dress' ||
    topStyle === 'halter_mini_dress' ||
    topStyle === 'midi_flow_dress' ||
    topStyle === 'wrap_midi_dress' ||
    topStyle === 'lace_midi_dress' ||
    topStyle === 'trench_coat' ||
    topStyle === 'cropped_blazer_dress' ||
    topStyle === 'ruffle_mini_dress'
  );
}

export function isGlassesAccessory(id: AccessoryId): boolean {
  return (
    id === 'thin_wire_glasses' ||
    id === 'cat_eye_glasses' ||
    id === 'round_glasses' ||
    id === 'rect_glasses' ||
    id === 'gold_rim_glasses' ||
    id === 'tinted_sunglasses' ||
    id === 'oval_sunglasses' ||
    id === 'sunglasses'
  );
}

export function isSkirtBottom(bottomStyle: BottomStyleId): boolean {
  return (
    bottomStyle === 'skirt' ||
    bottomStyle === 'pleated_skirt' ||
    bottomStyle === 'mini_skirt' ||
    bottomStyle === 'midi_skirt' ||
    bottomStyle === 'satin_skirt'
  );
}

export function isBootShoe(shoeStyle: ShoeStyleId): boolean {
  return shoeStyle !== 'sneakers' && shoeStyle !== 'heels' && shoeStyle !== 'loafers';
}

export type CatSpeciesId =
  | 'domaca'
  | 'british'
  | 'persian'
  | 'siamese_type'
  | 'mainecoon'
  | 'sphinx'
  | 'ragdoll'
  | 'bengal';

export type CatBreedId =
  | 'calico'
  | 'orange_tabby'
  | 'tuxedo'
  | 'siamese'
  | 'black'
  | 'white'
  | 'gray_tabby'
  | 'ginger_cream'
  | 'brown_spotted'
  | 'pink_sphinx';

export type CatSizeId = 'small' | 'medium' | 'large' | 'chonky';
export type CatMoodId = 'cute' | 'happy' | 'sleepy' | 'sassy';

export type CatAccessoryId =
  | 'none'
  | 'red_collar'
  | 'bell_collar'
  | 'bow_pink'
  | 'glasses'
  | 'crown'
  | 'scarf'
  | 'hat';

export interface CharacterConfig {
  skinTone: string;
  faceShape: FaceShapeId;
  eyeStyle: EyeStyleId;
  eyeColor: string;
  browStyle: BrowStyleId;
  blushStyle: BlushStyleId;
  makeupStyle: MakeupStyleId;
  headPose: HeadPoseId;
  lipStyle: LipStyleId;
  lipColor: string;
  accessories: AccessoryId[];

  hairStyle: HairStyleId;
  hairColor: string;
  hairDensity: HairDensityId;
  hairHighlights: HairHighlightId;

  tattoos: TattooId[];

  topStyle: TopStyleId;
  topColor: string;
  bottomStyle: BottomStyleId;
  bottomColor: string;
  tightsStyle: TightsStyleId;
  shoeStyle: ShoeStyleId;
  shoeColor: string;
  bootDetail: BootDetailId;
  bagStyle: BagStyleId;
  bagColor: string;

  catEnabled: boolean;
  catSpecies: CatSpeciesId;
  catBreed: CatBreedId;
  catSize: CatSizeId;
  catMood: CatMoodId;
  catEyeColor: string;
  catAccessory: CatAccessoryId;
  catName: string;
}

export const CHARACTER_STORAGE_KEY = 'duel_na_stazi_character_v1';

export const DEFAULT_CHARACTER: CharacterConfig = {
  skinTone: '#F1C6A4',
  faceShape: 'heart',
  eyeStyle: 'almond',
  eyeColor: '#5B3A29',
  browStyle: 'arched',
  blushStyle: 'blush',
  makeupStyle: 'natural',
  headPose: 'upright',
  lipStyle: 'smile',
  lipColor: '#C9666A',
  accessories: ['hoops'],

  hairStyle: 'signature_waves',
  hairColor: '#3B261B',
  hairDensity: 'thick',
  hairHighlights: 'none',

  tattoos: ['forearm_stars', 'arm_butterfly'],

  topStyle: 'hoodie',
  topColor: '#B91C2C',
  bottomStyle: 'jeans',
  bottomColor: '#334E70',
  tightsStyle: 'none',
  shoeStyle: 'sneakers',
  shoeColor: '#F3F4F6',
  bootDetail: 'none',
  bagStyle: 'none',
  bagColor: '#141416',

  catEnabled: true,
  catSpecies: 'domaca',
  catBreed: 'orange_tabby',
  catSize: 'medium',
  catMood: 'cute',
  catEyeColor: '#4ADE80',
  catAccessory: 'bell_collar',
  catName: 'Mica',
};

export const SKIN_TONES = [
  { id: 'porcelain', label: 'Svetla', hex: '#FCE2CC' },
  { id: 'ivory', label: 'Topla svetla', hex: '#F1C6A4' },
  { id: 'peach', label: 'Srednja', hex: '#E2A87E' },
  { id: 'olive', label: 'Maslinasta', hex: '#C68A5E' },
  { id: 'caramel', label: 'Karamel', hex: '#9E653E' },
  { id: 'espresso', label: 'Tamna', hex: '#694028' },
];

export const FACE_SHAPES: { id: FaceShapeId; label: string }[] = [
  { id: 'oval', label: 'Ovalno' },
  { id: 'round', label: 'Okruglo' },
  { id: 'heart', label: 'Srcoliko' },
];

export const EYE_STYLES: { id: EyeStyleId; label: string }[] = [
  { id: 'almond', label: 'Bademaste' },
  { id: 'big', label: 'Krupne' },
  { id: 'cat', label: 'Mačkaste' },
  { id: 'wink', label: 'Namig' },
];

export const EYE_COLORS = [
  { id: 'brown', label: 'Braon', hex: '#5B3A29' },
  { id: 'hazel', label: 'Lešnik', hex: '#8A6D3B' },
  { id: 'green', label: 'Zelene', hex: '#3E7B5A' },
  { id: 'blue', label: 'Plave', hex: '#3A74A8' },
  { id: 'gray', label: 'Sive', hex: '#667587' },
  { id: 'violet', label: 'Ljubičaste', hex: '#6E4C9A' },
];

export const BROW_STYLES: { id: BrowStyleId; label: string }[] = [
  { id: 'natural', label: 'Prirodne' },
  { id: 'arched', label: 'Izvijene' },
  { id: 'bold', label: 'Gušće' },
];

export const BLUSH_STYLES: { id: BlushStyleId; label: string }[] = [
  { id: 'none', label: 'Bez' },
  { id: 'blush', label: 'Rumenilo' },
  { id: 'freckles', label: 'Pegice' },
  { id: 'both', label: 'Oba' },
];

export const MAKEUP_STYLES: { id: MakeupStyleId; label: string }[] = [
  { id: 'natural', label: 'Prirodna' },
  { id: 'soft_glam', label: 'Soft glam' },
  { id: 'glossy_glam', label: 'Glam sjaj' },
];

export const HEAD_POSES: { id: HeadPoseId; label: string }[] = [
  { id: 'upright', label: 'Uspravno' },
  { id: 'selfie_tilt', label: 'Nagnuta glava' },
  { id: 'mirror_selfie', label: 'Selfi telefonom' },
  { id: 'hand_chin', label: 'Ruka ispod brade' },
  { id: 'hands_head', label: 'Ruke uz glavu' },
  { id: 'playful_pose', label: 'Razigrana (noga gore)' },
  { id: 'walk_pose', label: 'Šetnja u stranu' },
];

export const LIP_STYLES: { id: LipStyleId; label: string }[] = [
  { id: 'smile', label: 'Osmeh' },
  { id: 'pout', label: 'Pući se' },
  { id: 'lined_pout', label: 'Precrtane napućene' },
  { id: 'smirk', label: 'Šmek' },
  { id: 'kiss', label: 'Poljubac' },
  { id: 'neutral', label: 'Mirno' },
];

export const LIP_COLORS = [
  { id: 'nude_gloss', label: 'Nud roze sjaj', hex: '#C9858A' },
  { id: 'soft_mauve', label: 'Puna ružičasta', hex: '#C2737A' },
  { id: 'nude', label: 'Prirodna', hex: '#C6857D' },
  { id: 'rose', label: 'Roze', hex: '#C9666A' },
  { id: 'coral', label: 'Koral', hex: '#D45A4F' },
  { id: 'berry', label: 'Višnja', hex: '#8B263E' },
  { id: 'plum', label: 'Šljiva', hex: '#692C44' },
];

export const GLASSES_OPTIONS: { id: AccessoryId; label: string }[] = [
  { id: 'thin_wire_glasses', label: 'Tanke okrugle' },
  { id: 'cat_eye_glasses', label: 'Mačkaste' },
  { id: 'round_glasses', label: 'Okrugle' },
  { id: 'rect_glasses', label: 'Pravougaone' },
  { id: 'gold_rim_glasses', label: 'Zlatni okvir' },
  { id: 'tinted_sunglasses', label: 'Braon ovalne' },
  { id: 'oval_sunglasses', label: 'Crne ovalne' },
  { id: 'sunglasses', label: 'Za sunce' },
];

export const JEWELRY_OPTIONS: { id: AccessoryId; label: string }[] = [
  { id: 'earmuffs', label: 'Grejači za uši' },
  { id: 'gold_watch', label: 'Zlatni sat i prstenje' },
  { id: 'belly_chain', label: 'Lančić na struku' },
  { id: 'white_nails', label: 'Beli špicasti nokti' },
  { id: 'black_nails', label: 'Crni špicasti nokti' },
  { id: 'ear_piercings', label: 'Pirsing na uhu' },
  { id: 'silver_pendant', label: 'Srebrna ogrlica' },
  { id: 'necklace', label: 'Zlatna ogrlica' },
  { id: 'hoops', label: 'Alke minđuše' },
  { id: 'choker', label: 'Čoker' },
];

export const FACE_ACCESSORIES: { id: AccessoryId; label: string }[] = [
  ...GLASSES_OPTIONS,
  ...JEWELRY_OPTIONS,
];

export const HAIR_STYLES: { id: HairStyleId; label: string }[] = [
  { id: 'signature_waves', label: 'Duge lokne uz lice' },
  { id: 'long_wave', label: 'Duga talasasta' },
  { id: 'straight_long', label: 'Duga ravna' },
  { id: 'curtain_bangs', label: 'Zavesa šiške' },
  { id: 'wolf_cut', label: 'Volf kat' },
  { id: 'half_up', label: 'Pola puštena' },
  { id: 'sleek_bob', label: 'Dugi ravni bob' },
  { id: 'bob', label: 'Kratki bob' },
  { id: 'high_bun', label: 'Visoka punđa' },
  { id: 'space_buns', label: 'Dve punđice' },
  { id: 'ponytail', label: 'Visoki rep' },
  { id: 'curly', label: 'Kovrdžava' },
  { id: 'braids', label: 'Pletenice' },
  { id: 'short_pixie', label: 'Kratka piksi' },
];

export const HAIR_DENSITIES: { id: HairDensityId; label: string }[] = [
  { id: 'thin', label: 'Tanka' },
  { id: 'normal', label: 'Normalna' },
  { id: 'thick', label: 'Gusta' },
  { id: 'extra_thick', label: 'Baš gusta' },
];

export const HAIR_HIGHLIGHTS: { id: HairHighlightId; label: string }[] = [
  { id: 'none', label: 'Bez pramenova' },
  { id: 'satirana', label: 'Šatirana (crna + plava)' },
  { id: 'half_half', label: 'Polu crna / polu plava' },
  { id: 'half_satirana', label: 'Polu crna / polu šatirana' },
  { id: 'blonde_streaks', label: 'Plavi pramenovi' },
  { id: 'honey_balayage', label: 'Med balajaž' },
  { id: 'money_piece', label: 'Prednji pramenovi' },
];

export const HAIR_COLORS: {
  id: string;
  label: string;
  hex: string;
  recommended?: boolean;
  note?: string;
}[] = [
  { id: 'jet_black', label: 'Skroz crna', hex: '#080808', recommended: true, note: 'ovo je najbolje' },
  { id: 'ash_brown', label: 'Pepeljasto smeđa', hex: '#8A7968' },
  { id: 'bronde_roots', label: 'Tamni koren + plava', hex: '#A89476' },
  { id: 'dark_brown', label: 'Tamno braon', hex: '#3B261B' },
  { id: 'chestnut', label: 'Kesten', hex: '#6E412A' },
  { id: 'blonde', label: 'Plava', hex: '#C99C54' },
  { id: 'bleached_blonde', label: 'Blajhana plavuša', hex: '#F5ECCE' },
  { id: 'ginger', label: 'Riđa', hex: '#B44B28' },
  { id: 'burgundy', label: 'Bordo', hex: '#6D1D2B' },
  { id: 'pink', label: 'Roze', hex: '#D66D8B' },
  { id: 'teal', label: 'Tirkiz', hex: '#1E8A86' },
];

export const TATTOO_OPTIONS: { id: TattooId; label: string; spot: string }[] = [
  { id: 'sternum_star', label: 'Zvezda između grudi', spot: 'Grudi / dekolte' },
  { id: 'arm_minimal', label: 'Minimalna „III”', spot: 'Unutrašnja ruka' },
  { id: 'shoulder_rose', label: 'Ruža', spot: 'Rame' },
  { id: 'arm_butterfly', label: 'Leptir', spot: 'Nadlaktica' },
  { id: 'forearm_stars', label: 'Zvezdice', spot: 'Podlaktica' },
  { id: 'sleeve_botanical', label: 'Lišće i cvet', spot: 'Ceo rukav' },
  { id: 'neck_heart', label: 'Malo srce', spot: 'Ključna kost' },
  { id: 'thigh_moon', label: 'Mesec', spot: 'Noga' },
];

export const TOP_STYLES: { id: TopStyleId; label: string }[] = [
  { id: 'lace_corset', label: 'Čipkasti korset' },
  { id: 'lace_sleeve_top', label: 'Čipkasti rukavi' },
  { id: 'sheer_mesh_top', label: 'Providni rukavi' },
  { id: 'cropped_turtleneck', label: 'Kratka rolka' },
  { id: 'leather_crop_white', label: 'Kožna jakna + beli top' },
  { id: 'jersey_92', label: 'Dres 92 (krop)' },
  { id: 'off_shoulder', label: 'Spuštena ramena' },
  { id: 'tshirt', label: 'Majica' },
  { id: 'crop_top', label: 'Krop top' },
  { id: 'hoodie', label: 'Duks' },
  { id: 'sweater', label: 'Džemper' },
  { id: 'leather_jacket', label: 'Kožna jakna' },
  { id: 'racing_jersey', label: 'F1 dres' },
];

export const DRESS_STYLES: { id: TopStyleId; label: string }[] = [
  { id: 'halter_mini_dress', label: 'Crna mini oko vrata' },
  { id: 'trench_coat', label: 'Bež mantil + crna mini' },
  { id: 'cropped_blazer_dress', label: 'Kratki sako + crna mini' },
  { id: 'ruffle_mini_dress', label: 'Crna mini na karmere' },
  { id: 'midi_flow_dress', label: 'Lepršava do kolena' },
  { id: 'wrap_midi_dress', label: 'Na preklop do kolena' },
  { id: 'lace_midi_dress', label: 'Čipkasta do kolena' },
  { id: 'dress', label: 'Kratka haljina' },
];

export const TIGHTS_STYLES: { id: TightsStyleId; label: string }[] = [
  { id: 'none', label: 'Bez' },
  { id: 'burgundy_lace', label: 'Bordo čipka' },
  { id: 'black_lace', label: 'Crna čipka' },
  { id: 'black_sheer', label: 'Crne providne' },
];

export const TOP_COLORS = [
  { id: 'black', label: 'Crna', hex: '#141418' },
  { id: 'forest', label: 'Tamno zelena', hex: '#1E4032' },
  { id: 'crimson', label: 'Crvena', hex: '#B91C2C' },
  { id: 'cream', label: 'Krem', hex: '#ECE5D8' },
  { id: 'burgundy', label: 'Bordo', hex: '#6D1D2B' },
  { id: 'teal', label: 'Tirkiz', hex: '#0F766E' },
  { id: 'mustard', label: 'Senf', hex: '#C78F23' },
  { id: 'rose', label: 'Roze', hex: '#C4627D' },
  { id: 'navy', label: 'Teget', hex: '#1E3A5F' },
  { id: 'sage', label: 'Žalfija', hex: '#5D7A62' },
];

export const SKIRT_STYLES: { id: BottomStyleId; label: string }[] = [
  { id: 'pleated_skirt', label: 'Plisirana suknja' },
  { id: 'mini_skirt', label: 'Mini suknja' },
  { id: 'midi_skirt', label: 'Suknja do kolena' },
  { id: 'satin_skirt', label: 'Satenska suknja' },
  { id: 'skirt', label: 'A-kroj suknja' },
];

export const PANTS_STYLES: { id: BottomStyleId; label: string }[] = [
  { id: 'jeans', label: 'Farmerke' },
  { id: 'baggy_jeans', label: 'Široke farmerke' },
  { id: 'palazzo_pants', label: 'Široke palaco' },
  { id: 'denim_jorts', label: 'Teksas bermude' },
  { id: 'cargo', label: 'Kargo' },
  { id: 'shorts', label: 'Šorts' },
  { id: 'joggers', label: 'Trenerka' },
];

export const BOTTOM_STYLES: { id: BottomStyleId; label: string }[] = [
  ...SKIRT_STYLES,
  ...PANTS_STYLES,
];

export const BOTTOM_COLORS = [
  { id: 'black', label: 'Crna', hex: '#17181C' },
  { id: 'denim', label: 'Teksas', hex: '#334E70' },
  { id: 'light_denim', label: 'Svetli teksas', hex: '#6886A8' },
  { id: 'ice_wash', label: 'Isprane svetle', hex: '#B6C4D1' },
  { id: 'cream', label: 'Krem', hex: '#F2EBE0' },
  { id: 'burgundy', label: 'Bordo', hex: '#6F2634' },
  { id: 'khaki', label: 'Bež', hex: '#A99272' },
  { id: 'olive', label: 'Maslina', hex: '#4B5B44' },
  { id: 'brown', label: 'Braon', hex: '#5E3A26' },
  { id: 'rose', label: 'Roze', hex: '#BA657B' },
  { id: 'white', label: 'Bela', hex: '#E8E4DC' },
];

export const BOOT_STYLES_OVERKNEE: { id: ShoeStyleId; label: string }[] = [
  { id: 'overknee_boots', label: 'Preko kolena ravne' },
  { id: 'overknee_heeled', label: 'Preko kolena štikla' },
];

export const BOOT_STYLES_KNEE: { id: ShoeStyleId; label: string }[] = [
  { id: 'knee_boots', label: 'Do kolena ravne' },
  { id: 'knee_heeled', label: 'Do kolena štikla' },
  { id: 'buckled_knee', label: 'Sa kaiševima' },
];

export const BOOT_STYLES_SHORT: { id: ShoeStyleId; label: string }[] = [
  { id: 'heeled_boots', label: 'Kratke na štiklu' },
  { id: 'platform_boots', label: 'Platforma čizme' },
  { id: 'sock_boots', label: 'Čarapa čizme' },
  { id: 'lace_heel_boots', label: 'Pertlane štikle' },
  { id: 'ankle_boots', label: 'Gležnjače' },
  { id: 'chelsea_boots', label: 'Čelsi čizme' },
  { id: 'combat_boots', label: 'Martinke' },
  { id: 'cowboy_boots', label: 'Kaubojske' },
  { id: 'suede_boots', label: 'Antilop čizme' },
  { id: 'boots', label: 'Klasične čizme' },
];

export const BOOT_STYLES: { id: ShoeStyleId; label: string }[] = [
  ...BOOT_STYLES_OVERKNEE,
  ...BOOT_STYLES_KNEE,
  ...BOOT_STYLES_SHORT,
];

export const BOOT_DETAILS: { id: BootDetailId; label: string }[] = [
  { id: 'none', label: 'Bez detalja' },
  { id: 'white_socks', label: 'Bele čarape' },
  { id: 'buckles', label: 'Srebrne kopče' },
  { id: 'chains', label: 'Lančići' },
  { id: 'zipper', label: 'Rajferšlus' },
  { id: 'pearls', label: 'Biseri' },
  { id: 'fur_trim', label: 'Krzno na vrhu' },
  { id: 'straps', label: 'Kaiševi' },
];

export const OTHER_SHOE_STYLES: { id: ShoeStyleId; label: string }[] = [
  { id: 'sneakers', label: 'Patike' },
  { id: 'heels', label: 'Štikle' },
  { id: 'loafers', label: 'Mokasine' },
];

export const SHOE_STYLES: { id: ShoeStyleId; label: string }[] = [
  ...BOOT_STYLES,
  ...OTHER_SHOE_STYLES,
];

export const SHOE_COLORS = [
  { id: 'black', label: 'Crna', hex: '#141414' },
  { id: 'dark_brown', label: 'Tamno braon', hex: '#4A2C1D' },
  { id: 'brown', label: 'Kesten braon', hex: '#7A4928' },
  { id: 'cognac', label: 'Konjak', hex: '#A66335' },
  { id: 'camel', label: 'Kamel', hex: '#C19A6B' },
  { id: 'beige', label: 'Bež', hex: '#D8C3A5' },
  { id: 'cream', label: 'Krem', hex: '#EFE6D8' },
  { id: 'white', label: 'Bela', hex: '#F5F6F8' },
  { id: 'burgundy', label: 'Bordo', hex: '#6D1D2B' },
  { id: 'cherry', label: 'Trešnja', hex: '#9E1F31' },
  { id: 'red', label: 'Crvena', hex: '#B91C2C' },
  { id: 'olive', label: 'Maslina', hex: '#4B5B44' },
  { id: 'forest', label: 'Tamno zelena', hex: '#1E4032' },
  { id: 'navy', label: 'Teget', hex: '#1E3252' },
  { id: 'gray', label: 'Siva', hex: '#6C727F' },
  { id: 'taupe', label: 'Taupe', hex: '#8C7B70' },
];

export const BAG_STYLES: { id: BagStyleId; label: string }[] = [
  { id: 'none', label: 'Bez torbice' },
  { id: 'crossbody', label: 'Preko ramena' },
  { id: 'shoulder', label: 'Mala uz rame' },
  { id: 'canvas_tote', label: 'Platneni ceger' },
  { id: 'tote', label: 'Velika kožna' },
  { id: 'clutch', label: 'Klač torbica' },
  { id: 'mini_bag', label: 'Mini torbica' },
  { id: 'heart_bag', label: 'Torbica srce' },
  { id: 'backpack', label: 'Mini ranac' },
];

export const BAG_COLORS = [
  { id: 'black', label: 'Crna', hex: '#141416' },
  { id: 'white', label: 'Bela', hex: '#F5F4F0' },
  { id: 'cream', label: 'Krem', hex: '#EAE0CF' },
  { id: 'beige', label: 'Bež', hex: '#D2B89A' },
  { id: 'dark_brown', label: 'Tamno braon', hex: '#4A2C1D' },
  { id: 'cognac', label: 'Konjak', hex: '#9E5A2E' },
  { id: 'burgundy', label: 'Bordo', hex: '#6D1D2B' },
  { id: 'red', label: 'Crvena', hex: '#B91C2C' },
  { id: 'pink', label: 'Roze', hex: '#D67B98' },
  { id: 'gold', label: 'Zlatna', hex: '#C9A44C' },
  { id: 'silver', label: 'Srebrna', hex: '#B8BEC9' },
  { id: 'olive', label: 'Maslina', hex: '#4B5B44' },
  { id: 'navy', label: 'Teget', hex: '#1E3252' },
];

export const CAT_NAME_SUGGESTIONS = [
  'Mica',
  'Luna',
  'Bella',
  'Nala',
  'Kira',
  'Cicko',
  'Maza',
  'Garfild',
];

export const CAT_SPECIES: { id: CatSpeciesId; label: string }[] = [
  { id: 'domaca', label: 'Domaća' },
  { id: 'british', label: 'Britanska' },
  { id: 'persian', label: 'Persijska (čupava)' },
  { id: 'mainecoon', label: 'Mejn Kun' },
  { id: 'siamese_type', label: 'Sijamska' },
  { id: 'ragdoll', label: 'Ragdol' },
  { id: 'bengal', label: 'Bengalska' },
  { id: 'sphinx', label: 'Sfinks (bez dlake)' },
];

export const CAT_BREEDS: { id: CatBreedId; label: string; swatch: string }[] = [
  { id: 'orange_tabby', label: 'Žuta tigrasta', swatch: '#E08B3C' },
  { id: 'calico', label: 'Trobojna', swatch: '#F3ECE2' },
  { id: 'tuxedo', label: 'Crno-bela', swatch: '#282C34' },
  { id: 'siamese', label: 'Sijamska maska', swatch: '#E2D0B8' },
  { id: 'ginger_cream', label: 'Krem-narandžasta', swatch: '#F2C18D' },
  { id: 'brown_spotted', label: 'Braon pegava', swatch: '#9E6E46' },
  { id: 'gray_tabby', label: 'Siva tigrasta', swatch: '#8A939E' },
  { id: 'black', label: 'Crna', swatch: '#1F2329' },
  { id: 'white', label: 'Bela', swatch: '#F5F3EF' },
  { id: 'pink_sphinx', label: 'Breskva (sfinks)', swatch: '#E4B8A8' },
];

export const CAT_SIZES: { id: CatSizeId; label: string }[] = [
  { id: 'small', label: 'Mala' },
  { id: 'medium', label: 'Srednja' },
  { id: 'large', label: 'Velika' },
  { id: 'chonky', label: 'Buca' },
];

export const CAT_MOODS: { id: CatMoodId; label: string }[] = [
  { id: 'cute', label: 'Umiljata' },
  { id: 'happy', label: 'Srećna' },
  { id: 'sleepy', label: 'Pospana' },
  { id: 'sassy', label: 'Namrštena' },
];

export const CAT_EYE_COLORS = [
  { id: 'green', label: 'Zelene', hex: '#4ADE80' },
  { id: 'gold', label: 'Zlatne', hex: '#FACC15' },
  { id: 'blue', label: 'Plave', hex: '#60A5FA' },
  { id: 'amber', label: 'Ćilibar', hex: '#F59E0B' },
  { id: 'aqua', label: 'Tirkizne', hex: '#2DD4BF' },
  { id: 'violet', label: 'Ljubičaste', hex: '#A78BFA' },
];

export const CAT_ACCESSORIES: { id: CatAccessoryId; label: string }[] = [
  { id: 'none', label: 'Ništa' },
  { id: 'bell_collar', label: 'Zvonce' },
  { id: 'red_collar', label: 'Crvena ogrlica' },
  { id: 'bow_pink', label: 'Mašnica' },
  { id: 'scarf', label: 'Zimski šal' },
  { id: 'hat', label: 'Kapica' },
  { id: 'glasses', label: 'Naočare' },
  { id: 'crown', label: 'Krunica' },
];

export function loadSavedCharacter(): CharacterConfig {
  try {
    const raw = localStorage.getItem(CHARACTER_STORAGE_KEY);
    if (!raw) return DEFAULT_CHARACTER;
    const parsed = JSON.parse(raw) as Partial<CharacterConfig>;
    return {
      ...DEFAULT_CHARACTER,
      ...parsed,
      accessories: Array.isArray(parsed.accessories)
        ? parsed.accessories
        : DEFAULT_CHARACTER.accessories,
      tattoos: Array.isArray(parsed.tattoos) ? parsed.tattoos : DEFAULT_CHARACTER.tattoos,
      catName:
        typeof parsed.catName === 'string'
          ? parsed.catName.slice(0, 14)
          : DEFAULT_CHARACTER.catName,
    };
  } catch {
    return DEFAULT_CHARACTER;
  }
}

export function saveCharacter(cfg: CharacterConfig): void {
  try {
    localStorage.setItem(CHARACTER_STORAGE_KEY, JSON.stringify(cfg));
  } catch {
    // Ignore storage errors
  }
}

function pick<T>(arr: readonly T[]): T {
  return arr[Math.floor(Math.random() * arr.length)];
}

export function randomizeCharacter(
  current: CharacterConfig,
  keepOutfit = false,
): CharacterConfig {
  const randomTattoos = TATTOO_OPTIONS.filter(() => Math.random() < 0.35).map((t) => t.id);
  const randomAcc: AccessoryId[] = [];
  if (Math.random() < 0.5) randomAcc.push(pick(GLASSES_OPTIONS).id);
  if (Math.random() < 0.6) randomAcc.push('hoops');
  if (Math.random() < 0.45) randomAcc.push(pick(['silver_pendant', 'necklace', 'choker'] as const));

  const allTops = [...TOP_STYLES, ...DRESS_STYLES];

  return {
    ...current,
    skinTone: pick(SKIN_TONES).hex,
    faceShape: pick(FACE_SHAPES).id,
    eyeStyle: pick(EYE_STYLES).id,
    eyeColor: pick(EYE_COLORS).hex,
    browStyle: pick(BROW_STYLES).id,
    blushStyle: pick(BLUSH_STYLES).id,
    makeupStyle: pick(MAKEUP_STYLES).id,
    headPose: Math.random() < 0.25 ? 'selfie_tilt' : 'upright',
    lipStyle: pick(LIP_STYLES).id,
    lipColor: pick(LIP_COLORS).hex,
    accessories: randomAcc,
    hairStyle: pick(HAIR_STYLES).id,
    hairColor: pick(HAIR_COLORS).hex,
    hairDensity: pick(HAIR_DENSITIES).id,
    hairHighlights: pick(HAIR_HIGHLIGHTS).id,
    tattoos: randomTattoos,
    ...(keepOutfit
      ? {}
      : {
          topStyle: pick(allTops).id,
          topColor: pick(TOP_COLORS).hex,
          bottomStyle: pick(BOTTOM_STYLES).id,
          bottomColor: pick(BOTTOM_COLORS).hex,
          tightsStyle: pick(TIGHTS_STYLES).id,
          shoeStyle: pick(SHOE_STYLES).id,
          shoeColor: pick(SHOE_COLORS).hex,
          bootDetail: pick(BOOT_DETAILS).id,
          bagStyle: pick(BAG_STYLES).id,
          bagColor: pick(BAG_COLORS).hex,
        }),
    catEnabled: Math.random() < 0.9,
    catSpecies: pick(CAT_SPECIES).id,
    catBreed: pick(CAT_BREEDS).id,
    catSize: pick(CAT_SIZES).id,
    catMood: pick(CAT_MOODS).id,
    catEyeColor: pick(CAT_EYE_COLORS).hex,
    catAccessory: pick(CAT_ACCESSORIES).id,
  };
}

export type OutfitFields = Pick<
  CharacterConfig,
  | 'topStyle'
  | 'topColor'
  | 'bottomStyle'
  | 'bottomColor'
  | 'tightsStyle'
  | 'shoeStyle'
  | 'shoeColor'
  | 'bootDetail'
  | 'bagStyle'
  | 'bagColor'
>;

export type LookFields = Pick<
  CharacterConfig,
  | 'hairStyle'
  | 'hairColor'
  | 'hairDensity'
  | 'hairHighlights'
  | 'makeupStyle'
  | 'lipStyle'
  | 'lipColor'
  | 'headPose'
  | 'accessories'
>;

export interface ReadyLookPreset {
  id: string;
  label: string;
  description: string;
  swatches: string[];
  look: Partial<LookFields>;
  outfit: Partial<OutfitFields>;
}

export const READY_LOOK_PRESETS: ReadyLookPreset[] = [
  {
    id: 'paceville_corset_cream',
    label: 'Izlasci — korset + krem mini suknja',
    description: 'Duga ravna kosa, tanke naočare, zlatni sat i bela klač torbica',
    swatches: ['#141418', '#F2EBE0', '#F5F4F0', '#D4AF37'],
    look: {
      hairStyle: 'straight_long',
      hairColor: '#3B261B',
      hairDensity: 'thick',
      hairHighlights: 'none',
      makeupStyle: 'soft_glam',
      lipStyle: 'lined_pout',
      lipColor: '#C9858A',
      headPose: 'selfie_tilt',
      accessories: ['thin_wire_glasses', 'gold_watch', 'silver_pendant'],
    },
    outfit: {
      topStyle: 'lace_corset',
      topColor: '#141418',
      bottomStyle: 'mini_skirt',
      bottomColor: '#F2EBE0',
      tightsStyle: 'none',
      bagStyle: 'clutch',
      bagColor: '#F5F4F0',
      shoeStyle: 'heels',
      shoeColor: '#EFE6D8',
      bootDetail: 'none',
    },
  },
  {
    id: 'mountain_snow_earmuffs',
    label: 'Zimski stil — planina + grejači za uši',
    description: 'Kratka crna rolka, plisirana mini, hulahopke, čizme preko kolena + bele čarape',
    swatches: ['#141418', '#6D1D2B', '#F5F4F0', '#141414'],
    look: {
      hairStyle: 'ponytail',
      hairColor: '#3B261B',
      hairDensity: 'thick',
      hairHighlights: 'none',
      makeupStyle: 'natural',
      lipStyle: 'smile',
      lipColor: '#C9666A',
      headPose: 'hands_head',
      accessories: ['earmuffs', 'tinted_sunglasses'],
    },
    outfit: {
      topStyle: 'cropped_turtleneck',
      topColor: '#141418',
      bottomStyle: 'pleated_skirt',
      bottomColor: '#17181C',
      tightsStyle: 'black_sheer',
      shoeStyle: 'overknee_boots',
      shoeColor: '#141414',
      bootDetail: 'white_socks',
      bagStyle: 'crossbody',
      bagColor: '#6D1D2B',
    },
  },
  {
    id: 'cozy_lace_hand_chin',
    label: 'Čipkasti rukavi + ruka ispod brade',
    description: 'Beli špicasti nokti, zlatni sat, precrtane napućene usne i tanke naočare',
    swatches: ['#141418', '#F5F4F0', '#D4AF37', '#C9858A'],
    look: {
      hairStyle: 'signature_waves',
      hairColor: '#3B261B',
      hairDensity: 'thick',
      hairHighlights: 'none',
      makeupStyle: 'soft_glam',
      lipStyle: 'lined_pout',
      lipColor: '#C9858A',
      headPose: 'hand_chin',
      accessories: ['thin_wire_glasses', 'white_nails', 'gold_watch'],
    },
    outfit: {
      topStyle: 'lace_sleeve_top',
      topColor: '#141418',
      bottomStyle: 'baggy_jeans',
      bottomColor: '#B6C4D1',
      tightsStyle: 'none',
      bagStyle: 'none',
      bagColor: '#141416',
      shoeStyle: 'sneakers',
      shoeColor: '#F5F6F8',
      bootDetail: 'none',
    },
  },
  {
    id: 'garage_halter_dress',
    label: 'Crna mini oko vrata + štikle',
    description: 'Duge lokne sa balajažem, širok osmeh, zlatni sat i crna klač torbica',
    swatches: ['#141418', '#C99C54', '#141414', '#D4AF37'],
    look: {
      hairStyle: 'signature_waves',
      hairColor: '#3B261B',
      hairDensity: 'thick',
      hairHighlights: 'honey_balayage',
      makeupStyle: 'glossy_glam',
      lipStyle: 'smile',
      lipColor: '#C9666A',
      headPose: 'walk_pose',
      accessories: ['thin_wire_glasses', 'gold_watch'],
    },
    outfit: {
      topStyle: 'halter_mini_dress',
      topColor: '#141418',
      tightsStyle: 'none',
      shoeStyle: 'heels',
      shoeColor: '#141414',
      bootDetail: 'none',
      bagStyle: 'clutch',
      bagColor: '#141416',
    },
  },
  {
    id: 'street_jersey_92',
    label: 'Dres 92 + teksas bermude (razigrana)',
    description: 'Lančić na struku, pola puštena kosa, braon naočare, zelene patike i noga gore',
    swatches: ['#1E4032', '#6886A8', '#F5F6F8', '#D4AF37'],
    look: {
      hairStyle: 'half_up',
      hairColor: '#3B261B',
      hairDensity: 'thick',
      hairHighlights: 'none',
      makeupStyle: 'soft_glam',
      lipStyle: 'smile',
      lipColor: '#C9858A',
      headPose: 'playful_pose',
      accessories: ['tinted_sunglasses', 'belly_chain', 'gold_watch'],
    },
    outfit: {
      topStyle: 'jersey_92',
      topColor: '#1E4032',
      bottomStyle: 'denim_jorts',
      bottomColor: '#6886A8',
      tightsStyle: 'none',
      shoeStyle: 'sneakers',
      shoeColor: '#1E4032',
      bootDetail: 'none',
      bagStyle: 'shoulder',
      bagColor: '#141416',
    },
  },
  {
    id: 'bridge_leather_palazzo',
    label: 'Kožna jakna + beli top + široke palaco',
    description: 'Crne ovalne naočare, alke, tamno zelena torbica, zelene patike i šetnja',
    swatches: ['#141418', '#F5F4F0', '#1E4032', '#D4AF37'],
    look: {
      hairStyle: 'half_up',
      hairColor: '#3B261B',
      hairDensity: 'thick',
      hairHighlights: 'none',
      makeupStyle: 'soft_glam',
      lipStyle: 'smile',
      lipColor: '#C9858A',
      headPose: 'walk_pose',
      accessories: ['oval_sunglasses', 'hoops', 'silver_pendant'],
    },
    outfit: {
      topStyle: 'leather_crop_white',
      topColor: '#141418',
      bottomStyle: 'palazzo_pants',
      bottomColor: '#17181C',
      tightsStyle: 'none',
      shoeStyle: 'sneakers',
      shoeColor: '#1E4032',
      bootDetail: 'none',
      bagStyle: 'shoulder',
      bagColor: '#0F766E',
    },
  },
  {
    id: 'minimal_bw_tee',
    label: 'Minimalistički — crna majica + naočare',
    description: 'Vezana kosa, tanke okrugle naočare i prirodna šminka',
    swatches: ['#141418', '#17181C', '#7D838E', '#C6857D'],
    look: {
      hairStyle: 'ponytail',
      hairColor: '#080808',
      hairDensity: 'normal',
      hairHighlights: 'none',
      makeupStyle: 'natural',
      lipStyle: 'neutral',
      lipColor: '#C6857D',
      headPose: 'selfie_tilt',
      accessories: ['thin_wire_glasses'],
    },
    outfit: {
      topStyle: 'tshirt',
      topColor: '#141418',
      bottomStyle: 'jeans',
      bottomColor: '#17181C',
      tightsStyle: 'none',
      bagStyle: 'none',
      bagColor: '#141416',
      shoeStyle: 'sneakers',
      shoeColor: '#141414',
      bootDetail: 'none',
    },
  },
  {
    id: 'trench_white_socks',
    label: 'Bež mantil + crna mini + bele čarape',
    description: 'Visoki rep, tanke naočare, selfi telefonom, čizme preko kolena i crna torbica',
    swatches: ['#D2B89A', '#141418', '#F5F4F0', '#141414'],
    look: {
      hairStyle: 'ponytail',
      hairColor: '#3B261B',
      hairDensity: 'thick',
      hairHighlights: 'none',
      makeupStyle: 'soft_glam',
      lipStyle: 'smile',
      lipColor: '#C9858A',
      headPose: 'mirror_selfie',
      accessories: ['thin_wire_glasses', 'hoops'],
    },
    outfit: {
      topStyle: 'trench_coat',
      topColor: '#141418',
      tightsStyle: 'none',
      shoeStyle: 'overknee_boots',
      shoeColor: '#141414',
      bootDetail: 'white_socks',
      bagStyle: 'crossbody',
      bagColor: '#141416',
    },
  },
  {
    id: 'lace_corset_baggy',
    label: 'Čipkasti korset + široke farmerke',
    description: 'Duga ravna kosa, selfi telefonom, isprane farmerke, mala crna torbica uz rame',
    swatches: ['#141418', '#B6C4D1', '#141416', '#3B261B'],
    look: {
      hairStyle: 'straight_long',
      hairColor: '#3B261B',
      hairDensity: 'thick',
      hairHighlights: 'none',
      makeupStyle: 'soft_glam',
      lipStyle: 'lined_pout',
      lipColor: '#C9858A',
      headPose: 'mirror_selfie',
      accessories: ['thin_wire_glasses', 'black_nails'],
    },
    outfit: {
      topStyle: 'lace_corset',
      topColor: '#141418',
      bottomStyle: 'baggy_jeans',
      bottomColor: '#B6C4D1',
      tightsStyle: 'none',
      bagStyle: 'shoulder',
      bagColor: '#141416',
      shoeStyle: 'sneakers',
      shoeColor: '#F5F6F8',
      bootDetail: 'none',
    },
  },
  {
    id: 'cropped_blazer_burgundy',
    label: 'Kratki sako + bordo čipkaste hulahopke',
    description: 'Talasasta kosa sa balajažem, braon čizme na štiklu i bordo klač torbica',
    swatches: ['#141418', '#6D1D2B', '#4A2C1D', '#C99C54'],
    look: {
      hairStyle: 'signature_waves',
      hairColor: '#3B261B',
      hairDensity: 'thick',
      hairHighlights: 'honey_balayage',
      makeupStyle: 'soft_glam',
      lipStyle: 'lined_pout',
      lipColor: '#C9858A',
      headPose: 'mirror_selfie',
      accessories: ['thin_wire_glasses', 'ear_piercings'],
    },
    outfit: {
      topStyle: 'cropped_blazer_dress',
      topColor: '#141418',
      tightsStyle: 'burgundy_lace',
      shoeStyle: 'knee_heeled',
      shoeColor: '#4A2C1D',
      bootDetail: 'buckles',
      bagStyle: 'clutch',
      bagColor: '#6D1D2B',
    },
  },
  {
    id: 'ruffle_mini_tote',
    label: 'Crna mini na karmere + platneni ceger',
    description: 'Duga ravna kosa, prirodna šminka, tanke naočare i krem platneni ceger',
    swatches: ['#141418', '#F3ECE0', '#141414', '#C9666A'],
    look: {
      hairStyle: 'straight_long',
      hairColor: '#3B261B',
      hairDensity: 'thick',
      hairHighlights: 'none',
      makeupStyle: 'natural',
      lipStyle: 'smile',
      lipColor: '#C9666A',
      headPose: 'upright',
      accessories: ['thin_wire_glasses'],
    },
    outfit: {
      topStyle: 'ruffle_mini_dress',
      topColor: '#141418',
      tightsStyle: 'none',
      shoeStyle: 'knee_boots',
      shoeColor: '#141414',
      bootDetail: 'none',
      bagStyle: 'canvas_tote',
      bagColor: '#F3ECE0',
    },
  },
  {
    id: 'off_shoulder_waves',
    label: 'Beli top spuštenih ramena + lokne',
    description: 'Duge lokne uz lice, tanke naočare, srebrna ogrlica i nežan sjaj na usnama',
    swatches: ['#ECE5D8', '#334E70', '#B8BEC9', '#C9858A'],
    look: {
      hairStyle: 'signature_waves',
      hairColor: '#3B261B',
      hairDensity: 'thick',
      hairHighlights: 'none',
      makeupStyle: 'soft_glam',
      lipStyle: 'smile',
      lipColor: '#C9858A',
      headPose: 'selfie_tilt',
      accessories: ['thin_wire_glasses', 'silver_pendant'],
    },
    outfit: {
      topStyle: 'off_shoulder',
      topColor: '#ECE5D8',
      bottomStyle: 'jeans',
      bottomColor: '#334E70',
      tightsStyle: 'none',
      shoeStyle: 'sneakers',
      shoeColor: '#F5F6F8',
      bootDetail: 'none',
      bagStyle: 'none',
      bagColor: '#141416',
    },
  },
  {
    id: 'sheer_mesh_selfie',
    label: 'Providni rukavi + pućenje (selfi)',
    description: 'Tamni koren + plava, nagnuta glava, pirsing, crni špicasti nokti i crni top',
    swatches: ['#141418', '#A89476', '#17181C', '#C9858A'],
    look: {
      hairStyle: 'straight_long',
      hairColor: '#A89476',
      hairDensity: 'thick',
      hairHighlights: 'none',
      makeupStyle: 'soft_glam',
      lipStyle: 'lined_pout',
      lipColor: '#C9858A',
      headPose: 'selfie_tilt',
      accessories: ['thin_wire_glasses', 'ear_piercings', 'black_nails'],
    },
    outfit: {
      topStyle: 'sheer_mesh_top',
      topColor: '#141418',
      bottomStyle: 'mini_skirt',
      bottomColor: '#17181C',
      tightsStyle: 'none',
      shoeStyle: 'knee_heeled',
      shoeColor: '#141414',
      bootDetail: 'none',
      bagStyle: 'shoulder',
      bagColor: '#141416',
    },
  },
];

