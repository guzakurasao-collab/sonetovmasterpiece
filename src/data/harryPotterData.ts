export interface HpQuestion {
  id: number;
  question: string;
  options: [string, string, string, string];
  correctIndex: 0 | 1 | 2 | 3;
}

export interface RedBullFlavor {
  id: string;
  name: string;
  color: string;
  accent: string;
  sparkle?: boolean;
}

export interface ShopOptionItem {
  id: string;
  name: string;
  detail: string;
  badge?: string;
}

export type HpShopItemKind =
  | 'cat_food'
  | 'hair_tie'
  | 'red_bull'
  | 'trezor_drink'
  | 'cici_trip'
  | 'fake_diploma'
  | 'boots'
  | 'djalovici'
  | 'hp_world'
  | 'restart_kidara';

export interface HpShopItem {
  id: string;
  kind: HpShopItemKind;
  name: string;
  price: number;
  description: string;
  optionPicker?: 'red_bull' | 'cici_trip' | 'boots';
}

export const HP_PRIZE_PER_QUESTION = 200;
export const HP_ROUND_SIZE = 10;

export const HP_QUESTIONS: HpQuestion[] = [
  {
    id: 1,
    question: 'U koju kuću na Hogvortsu Šešir za razvrstavanje stavlja Harija Potera?',
    options: ['Sliterin', 'Grifindor', 'Haflepaf', 'Rejvenklo'],
    correctIndex: 1,
  },
  {
    id: 2,
    question: 'Kako se zove snežna sova koja pripada Hariju Poteru?',
    options: ['Pigvidžn', 'Errol', 'Hedviga', 'Krukšenks'],
    correctIndex: 2,
  },
  {
    id: 3,
    question: 'Sa kog perona kreće Hogvorts ekspres?',
    options: ['Peron 7¾', 'Peron 8½', 'Peron 9¾', 'Peron 10¾'],
    correctIndex: 2,
  },
  {
    id: 4,
    question: 'Koju čaroliju koristiš da razoružaš protivnika?',
    options: ['Ekspelijarmus', 'Lumos', 'Alohomora', 'Vingardijum Leviosa'],
    correctIndex: 0,
  },
  {
    id: 5,
    question: 'Koji je oblik Harijevog Patronusa?',
    options: ['Vuk', 'Vidra', 'Feniks', 'Jelen'],
    correctIndex: 3,
  },
  {
    id: 6,
    question: 'Kako se zove napitak koji donosi neverovatnu sreću?',
    options: ['Amortencija', 'Feliks Felicis', 'Višesokovni napitak', 'Veritaserum'],
    correctIndex: 1,
  },
  {
    id: 7,
    question: 'Koja zver čuva Odaju tajni?',
    options: ['Bazilisk', 'Hipogrif', 'Testral', 'Aragog'],
    correctIndex: 0,
  },
  {
    id: 8,
    question: 'Koliko je horkruksa Voldemort napravio (uključujući i neplaniranog Harija)?',
    options: ['5', '6', '7', '8'],
    correctIndex: 2,
  },
  {
    id: 9,
    question: 'Koji nadimak pripada Sirijusu Bleku među Razbojnicima?',
    options: ['Muni', 'Šaponja', 'Parožak', 'Crvorep'],
    correctIndex: 1,
  },
  {
    id: 10,
    question: 'Od kog drveta i jezgra je napravljen Harijev prvi čarobni štapić?',
    options: [
      'Božikovina i pero feniksa',
      'Zova i dlaka jednoroga',
      'Tisa i srce zmaja',
      'Hrast i pero hipogrifa',
    ],
    correctIndex: 0,
  },
  {
    id: 11,
    question: 'Kako se zove Hermionin riđi mačak?',
    options: ['Misis Noris', 'Krukšenks', 'Skabers', 'Fangs'],
    correctIndex: 1,
  },
  {
    id: 12,
    question: 'Koje ime nosi Dambldorov feniks?',
    options: ['Foks', 'Bikbek', 'Aragog', 'Nagini'],
    correctIndex: 0,
  },
  {
    id: 13,
    question: 'Koji predmet Hari igra u kvidič timu Grifindora?',
    options: ['Gonič', 'Čuvar', 'Udarač', 'Tragač'],
    correctIndex: 3,
  },
  {
    id: 14,
    question: 'Kako se zove banka čarobnjaka u Dijagonskoj aleji?',
    options: ['Gringots', 'Olivanders', 'Probušeni kotao', 'Kod tri metle'],
    correctIndex: 0,
  },
  {
    id: 15,
    question: 'Koja bića čuvaju čarobnjački zatvor Azkaban?',
    options: ['Trolovi', 'Goblini', 'Dementori', 'Vukodlaci'],
    correctIndex: 2,
  },
  {
    id: 16,
    question: 'Kako se zove kuća u kojoj živi porodica Vizli?',
    options: ['Jazbina', 'Vrišteća koliba', 'Grimold Plejs 12', 'Školjkina koliba'],
    correctIndex: 0,
  },
  {
    id: 17,
    question: 'Koja je šifra za otvaranje Mračne mape (Marauder’s Map)?',
    options: [
      'Svečano se zaklinjem da ne smeram ništa dobro',
      'Alohomora mapa',
      'Otkrij sve tajne Hogvortsa',
      'Neka se magija pokaže',
    ],
    correctIndex: 0,
  },
  {
    id: 18,
    question: 'Kako se zove kućni vilenjak kog Hari oslobađa pomoću čarape?',
    options: ['Kričer', 'Vinki', 'Dobi', 'Hoki'],
    correctIndex: 2,
  },
  {
    id: 19,
    question: 'Koji je pun naziv čarolije za stvaranje svetlosti na vrhu štapića?',
    options: ['Noks', 'Lumos', 'Ačio', 'Protego'],
    correctIndex: 1,
  },
  {
    id: 20,
    question: 'Kako se zove ulica u kojoj Hari živi sa porodicom Darsli?',
    options: ['Šimširova ulica broj 4', 'Ulica Nokturn broj 7', 'Kraljevska ulica broj 9', 'Brezova ulica broj 12'],
    correctIndex: 0,
  },
  {
    id: 21,
    question: 'Koji profesor predaje Napitke u Harijevoj prvoj godini na Hogvortsu?',
    options: ['Remus Lupin', 'Alastor Mudi', 'Severus Snejp', 'Horacije Slažhorn'],
    correctIndex: 2,
  },
  {
    id: 22,
    question: 'Koja zver je Baksbik (Buckbeak)?',
    options: ['Zmaj', 'Hipogrif', 'Grifon', 'Jednorog'],
    correctIndex: 1,
  },
  {
    id: 23,
    question: 'Koji je naziv duha kuće Grifindor?',
    options: ['Krvavi Baron', 'Debeli Fratar', 'Siva Dama', 'Gotovo Bezglavi Nik'],
    correctIndex: 3,
  },
  {
    id: 24,
    question: 'Koje su tri Relikvije Smrti?',
    options: [
      'Bazgov štapić, Kamen vaskrsenja i Plašt nevidljivosti',
      'Zlatna skrivalica, Mač Grifindora i Dambldorov štit',
      'Pehar Haflepafa, Dijadema i Ogledalo Erised',
      'Srebrni bodež, Kruna mudrosti i Mračni znak',
    ],
    correctIndex: 0,
  },
  {
    id: 25,
    question: 'Kako se zove selo u blizini Hogvortsa gde učenici idu vikendom?',
    options: ['Godrikova dolina', 'Hogsmid', 'Mali Henglton', 'Oteri Sen Kečpol'],
    correctIndex: 1,
  },
  {
    id: 26,
    question: 'Koje piće je najpoznatije u pabu Kod tri metle?',
    options: ['Vilenjačko vino', 'Krempivo', 'Pelinov čaj', 'Zmajski sok'],
    correctIndex: 1,
  },
  {
    id: 27,
    question: 'Kako se zove Voldemortova ogromna zmija?',
    options: ['Salazar', 'Nagini', 'Bela', 'Kajra'],
    correctIndex: 1,
  },
  {
    id: 28,
    question: 'Koji predmet koristi Dambldor da čuva i pregleda uspomene?',
    options: ['Sito za misli (Penziv)', 'Ogledalo Erised', 'Vremenski okretač', 'Kugla proročanstva'],
    correctIndex: 0,
  },
  {
    id: 29,
    question: 'Koja je boja kuće Rejvenklo?',
    options: ['Zelena i srebrna', 'Žuta i crna', 'Plava i bronzana', 'Crvena i zlatna'],
    correctIndex: 2,
  },
  {
    id: 30,
    question: 'Kako se zove čarobna prodavnica šala blizanaca Freda i Džordža?',
    options: [
      'Vizlijeve čarobne čarolije',
      'Zonkov dućan',
      'Medeno carstvo',
      'Florijan Forteskju',
    ],
    correctIndex: 0,
  },
  {
    id: 31,
    question: 'Koji je nadimak bio za Džejmsa Potera među Razbojnicima?',
    options: ['Muni', 'Šaponja', 'Parožak', 'Crvorep'],
    correctIndex: 2,
  },
  {
    id: 32,
    question: 'Kako se zove čarolija kojom se priziva željeni predmet?',
    options: ['Reparo', 'Akcio (Accio)', 'Ridikus', 'Oblivijate'],
    correctIndex: 1,
  },
];

export function pickRandomHpQuestions(
  excludeIds: number[] = [],
  count: number = HP_ROUND_SIZE,
): HpQuestion[] {
  const excluded = new Set(excludeIds);
  const fresh = HP_QUESTIONS.filter((q) => !excluded.has(q.id));
  const pool = fresh.length >= count ? [...fresh] : [...HP_QUESTIONS];

  // Fisher-Yates shuffle
  for (let i = pool.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [pool[i], pool[j]] = [pool[j], pool[i]];
  }
  return pool.slice(0, count);
}

export const RED_BULL_FLAVORS: RedBullFlavor[] = [
  { id: 'watermelon', name: 'Lubenica', color: '#E11D48', accent: '#4ADE80', sparkle: true },
  { id: 'classic', name: 'Classic', color: '#1D4ED8', accent: '#FACC15' },
  { id: 'sugarfree', name: 'Sugarfree', color: '#0284C7', accent: '#E2E8F0' },
  { id: 'blueberry', name: 'Borovnica', color: '#1E3A8A', accent: '#60A5FA' },
  { id: 'tropical', name: 'Tropsko voće', color: '#D97706', accent: '#FEF08A' },
  { id: 'coconut', name: 'Kokos i borovnica', color: '#F1F5F9', accent: '#38BDF8' },
  { id: 'juneberry', name: 'Juneberry (Sea Blue)', color: '#0369A1', accent: '#7DD3FC' },
  { id: 'peach', name: 'Breskva i nektarina', color: '#991B1B', accent: '#FDBA74' },
];

export const CICI_TRIPS: ShopOptionItem[] = [
  { id: 'paris', name: 'Pariz', detail: 'Slikanje kod Ajfelove kule i kroasani', badge: 'Romantika' },
  { id: 'malta', name: 'Malta · Paceville', detail: 'Povratak u noćni provod i šetnju pored mora', badge: 'Favorit' },
  { id: 'santorini', name: 'Santorini', detail: 'Plave kupole, zalazak sunca i more' },
  { id: 'kopaonik', name: 'Kopaonik', detail: 'Sneg, čizmice i vruća čokolada na vrhu' },
  { id: 'budva', name: 'Budva', detail: 'Letnji đir, plaža i kokteli do jutra' },
  { id: 'rome', name: 'Rim', detail: 'Fontana di Trevi, pasta i sladoled' },
  { id: 'barcelona', name: 'Barselona', detail: 'Palme, plaža i španski vajb' },
  { id: 'dubai', name: 'Dubai', detail: 'Soliteri, pustinja i luksuzni šoping' },
  { id: 'vienna', name: 'Beč', detail: 'Kafa, Saher torta i božićni vašar' },
  { id: 'zlatibor', name: 'Zlatibor', detail: 'Vikend beg, planinski vazduh i odmor' },
];

export const SHOP_BOOT_STYLES: ShopOptionItem[] = [
  { id: 'brown_buckles', name: 'Braon sa kopčama', detail: 'Visoke čizme do kolena sa srebrnim kopčama', badge: 'Tvoj vajb' },
  { id: 'black_overknee', name: 'Crne preko kolena', detail: 'Elegantan kožni model za sneg i grad' },
  { id: 'beige_suede', name: 'Bež antilop', detail: 'Mekani krem ton uz svaku kombinaciju' },
  { id: 'burgundy_heel', name: 'Bordo na štiklu', detail: 'Za večernji izlazak i brutalne slike' },
  { id: 'combat_black', name: 'Crne combat čizme', detail: 'Debeo đon i opušten street style' },
  { id: 'white_western', name: 'Bele kaubojke', detail: 'Spremne za festivale i sunčane dane' },
  { id: 'ugg_chestnut', name: 'Zimske sa krznom', detail: 'Udobne, tople i pufnaste za hladnoću' },
  { id: 'lacquered_black', name: 'Lakirane crne', detail: 'Sjajne čizmice koje privlače poglede' },
  { id: 'taupe_slouch', name: 'Sivo-braon naborane', detail: 'Moderan ležerni stil za svaki dan' },
  { id: 'espresso_zip', name: 'Espresso na rajsferšlus', detail: 'Tamno braon koža i zlatni detalj' },
];

export const HP_SHOP_ITEMS: HpShopItem[] = [
  {
    id: 'cat_food',
    kind: 'cat_food',
    name: 'Hrana za mačke',
    price: 200,
    description: 'Najukusniji paket za tvoju macu da uvek prede od sreće.',
  },
  {
    id: 'hair_tie',
    kind: 'hair_tie',
    name: 'Gumica za kosu',
    price: 400,
    description: 'Svilena gumica koja se nikad ne gubi (možda).',
  },
  {
    id: 'red_bull',
    kind: 'red_bull',
    name: 'Red Bull',
    price: 600,
    description: 'Izaberi svoj omiljeni ukus — jedan posebno svetluca!',
    optionPicker: 'red_bull',
  },
  {
    id: 'trezor_drink',
    kind: 'trezor_drink',
    name: 'Piće u trezoru',
    price: 800,
    description: 'Red Bull i votka — hladno, jako i spremno za žurku.',
  },
  {
    id: 'cici_trip',
    kind: 'cici_trip',
    name: 'Putovanje sa CICI',
    price: 1000,
    description: 'Izaberi jednu od 10 destinacija za najbolji provod.',
    optionPicker: 'cici_trip',
  },
  {
    id: 'fake_diploma',
    kind: 'fake_diploma',
    name: 'Kupljena diploma nezavršenog fakulteta',
    price: 1200,
    description: 'Zvaničan papir sa pečatom — važi samo za hvaljenje!',
  },
  {
    id: 'boots',
    kind: 'boots',
    name: 'Čizmice',
    price: 1400,
    description: 'Biraj između 10 modela čizmica za svaki autfit.',
    optionPicker: 'boots',
  },
  {
    id: 'djalovici',
    kind: 'djalovici',
    name: 'Karta do mesta Đalovići (Crna Gora)',
    price: 1600,
    description: 'U jednom pravcu, livada, mir i društvo dve krave.',
  },
  {
    id: 'hp_world',
    kind: 'hp_world',
    name: 'Putovanje u Hari Poter zemlju',
    price: 1800,
    description: 'Pravi voz, dvorac, krempivo i tvoj štapić!',
  },
  {
    id: 'restart_kidara',
    kind: 'restart_kidara',
    name: 'Počni ispočetka sa kidarom',
    price: 2000,
    description: 'Vrati vreme unazad kad smo se poznali da krenemo ispočetka.',
  },
];
