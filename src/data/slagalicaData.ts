export type SkockoSymbolId = 'skocko' | 'tref' | 'pik' | 'herc' | 'karo' | 'zvezda';

export const SKOCKO_SYMBOLS: { id: SkockoSymbolId; label: string; color: string; bg: string }[] = [
  { id: 'skocko', label: 'Skočko', color: '#EAB308', bg: '#FEF9C3' },
  { id: 'tref', label: 'Tref', color: '#111827', bg: '#E5E7EB' },
  { id: 'pik', label: 'Pik', color: '#111827', bg: '#E5E7EB' },
  { id: 'herc', label: 'Srce', color: '#E11D48', bg: '#FFE4E6' },
  { id: 'karo', label: 'Karo', color: '#DC2626', bg: '#FEF2F2' },
  { id: 'zvezda', label: 'Zvezda', color: '#F59E0B', bg: '#FEF3C7' },
];

/** Exact requested secret code for her Skočko round: Srce, Skočko, Srce, Zvezda */
export const HER_SKOCKO_SECRET: SkockoSymbolId[] = ['herc', 'skocko', 'herc', 'zvezda'];

/** Main word for Šone's Slagalica round (+2 random letters added at runtime) */
export const SONE_SLAGALICA_WORD = 'POLUPANAC';

/** Curated pool of exact 11-letter Serbian Latin words for her Slagalica round */
export const ELEVEN_LETTER_WORDS: string[] = [
  'BIBLIOTEKAR',
  'FOTOGRAFIJA',
  'INFORMATIKA',
  'TEMPERATURA',
  'PREDSEDNICA',
  'UNIVERZITET',
  'PROGRAMERKA',
  'KALKULATORI',
  'MATEMATICAR',
  'RESTORANIMA',
];

/** Useful random extra letters for POLUPANAC + 2 letters so extra real Serbian words can be formed */
export const EXTRA_LETTER_POOL = ['R', 'S', 'T', 'K', 'M', 'I', 'E', 'D', 'B', 'V', 'J', 'Z'];

/** Normalize Serbian diacritics to plain uppercase Latin for comparison */
export function normalizeSerbianWord(raw: string): string {
  return raw
    .trim()
    .toUpperCase()
    .replace(/Č|Ć/g, 'C')
    .replace(/Š/g, 'S')
    .replace(/Ž/g, 'Z')
    .replace(/Đ/g, 'D')
    .replace(/[^A-Z]/g, '');
}

/** Generate shuffled array of letters from target word + extraCount random letters */
export function buildLetterRack(targetWord: string, extraLetters: string[] = []): string[] {
  const letters = [...normalizeSerbianWord(targetWord).split(''), ...extraLetters];
  for (let i = letters.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [letters[i], letters[j]] = [letters[j], letters[i]];
  }
  return letters;
}

export function pickTwoExtraLetters(): string[] {
  const copy = [...EXTRA_LETTER_POOL];
  const a = copy.splice(Math.floor(Math.random() * copy.length), 1)[0];
  const b = copy.splice(Math.floor(Math.random() * copy.length), 1)[0];
  return [a, b];
}

/** Check if word can be constructed using available rack letters (respecting multiplicity) */
export function canFormFromRack(rawWord: string, rack: string[]): { ok: boolean; missing?: string } {
  const word = normalizeSerbianWord(rawWord);
  if (!word) return { ok: false };
  const counts: Record<string, number> = {};
  for (const ch of rack) {
    counts[ch] = (counts[ch] ?? 0) + 1;
  }
  for (const ch of word) {
    if (!counts[ch]) {
      return { ok: false, missing: ch };
    }
    counts[ch] -= 1;
  }
  return { ok: true };
}

/**
 * STRICT curated dictionary of REAL Serbian words (nouns, verbs, adjectives, adverbs, common inflections).
 * Random gibberish letter combinations are strictly rejected!
 */
const VALID_WORDS_RAW = [
  // POLUPANAC i glavne reči iz ponuđenih slova (+ R, S, T, K, M, I, E, D, B, V, J, Z)
  'POLUPANAC', 'OLUPANAC', 'POLUPANA', 'POLUPANO', 'POLUPAN', 'OLUPANA', 'OLUPANO', 'OLUPAN',
  'PALAC', 'PALACA', 'PALACU', 'PLAC', 'PLACA', 'PLACU', 'PLAN', 'PLANA', 'PLANO', 'PLANU',
  'PUNA', 'PUNO', 'PUN', 'PUNI', 'PUNAC', 'PULA', 'PULAC', 'PUPA', 'PUPAC', 'PUPAK',
  'PALA', 'PALO', 'PALE', 'PALU', 'PALI', 'PAO', 'PAPA', 'PAPE', 'PAPU', 'POLA', 'POLU', 'POLO',
  'POP', 'POPA', 'POPU', 'PUCA', 'PUCAN', 'PUCAO', 'PUCALA', 'PUCALO', 'LUPA', 'LUPAO', 'LUPALA',
  'LUPALO', 'LUPAN', 'LUPANA', 'LUPANO', 'LUNA', 'LUNE', 'LUNI', 'LAN', 'LANA', 'LANU', 'LANAC',
  'LONAC', 'LONCA', 'LONCU', 'LOLA', 'NULA', 'NULE', 'NULI', 'NULU', 'ONA', 'ONO', 'ON', 'OPAL',
  'OPALA', 'OPALO', 'OPALE', 'OPAO', 'OPANAK', 'UPALA', 'UPALO', 'UPALE', 'UPAO', 'UPALAC',
  'AULA', 'AULE', 'AULU', 'CLAN', 'CLANA', 'CLANU', 'COLA', 'CULA', 'CULO', 'CULI', 'CULE',
  'CUP', 'CUPA', 'CUPU', 'CUPAN', 'CUPANA', 'CUPAO', 'CUPALA', 'CALA', 'PAUN', 'PAUNA', 'PAUNE',
  'PAUNU', 'PLUCA', 'PAN', 'PANA', 'PANU', 'PULPA', 'PULPE', 'UNCA', 'UNCE', 'POLA', 'PLACAN',
  'PLACALA', 'OLUPINA', 'NAUC', 'OPACA', 'PAC', 'CAP', 'CAPA', 'CAPE', 'CAPU', 'PANJ', 'PANJA',

  // POLUPANAC + R
  'PAR', 'PARA', 'PARAN', 'PARE', 'PARI', 'PARO', 'PARU', 'PRAN', 'PRANA', 'PRANO', 'PRANE',
  'PRAT', 'PRATI', 'PRAV', 'PRAVA', 'PRAVO', 'PRAVE', 'PRAVI', 'PRUT', 'PRUTA', 'PURAN', 'PURA',
  'PURE', 'PURU', 'RANA', 'RANE', 'RANI', 'RANO', 'RANU', 'RAN', 'RULA', 'RUPA', 'RUPE', 'RUPI',
  'RUPU', 'ROLA', 'ROLE', 'ROLAN', 'ORAN', 'ORANA', 'ORAO', 'ORALA', 'ORALO', 'ORAL', 'AURA',
  'AURE', 'CRN', 'CRNA', 'CRNO', 'CRNI', 'CRNE', 'CURA', 'CURE', 'CURI', 'CURU', 'CAR', 'CARA',
  'CARI', 'CARU', 'PORA', 'PORE', 'PORU', 'OPARA', 'PARAC', 'LARA', 'RUCA', 'RUCAN', 'RUCAO',
  'RUCALA', 'RUNA', 'RUNE', 'RUNO', 'RALO', 'RUCNA', 'RUCNO', 'PAROLA', 'PAROLE', 'PLANAR',
  'PROPAN', 'RACUN', 'RACUNA', 'RACUNU', 'LONCAR', 'NAPOR', 'NAPORA', 'NAPORU', 'OPRAN', 'OPRANA',
  'OPRANO', 'ORAC', 'ORACA', 'POLAR', 'POLARA', 'RANAC', 'PROLAZ', 'PRALJA', 'PROBA', 'PRACEN',
  'PROPAO', 'PROPALA', 'PROPALO', 'OPERA', 'OPERE', 'OPERU', 'PERA', 'PERO', 'KORA', 'KORE',
  'CORA', 'PORAN', 'URNA', 'URNE', 'URNU', 'PURA', 'CURAN', 'UPOR', 'UPORA',

  // POLUPANAC + S
  'PAS', 'PASA', 'PASU', 'PASULJ', 'POSAO', 'POSLA', 'POSLU', 'POSAN', 'POSNA', 'POSNO', 'PUST',
  'PUSTA', 'PUSTO', 'PUSTI', 'SPAS', 'SPASA', 'SPASU', 'SPOR', 'SPORA', 'SPORO', 'SPORI', 'SPOL',
  'SPOLA', 'SPONA', 'SPONE', 'SPONU', 'SUNCE', 'SUPA', 'SUPE', 'SUPI', 'SUPU', 'SAPA', 'SAPE',
  'SAPI', 'SAPU', 'SAN', 'SANA', 'SANU', 'SAO', 'SALA', 'SALE', 'SALI', 'SALO', 'SALU', 'SOL',
  'SOLA', 'SOLI', 'SOLAN', 'SOLANA', 'SLAN', 'SLANA', 'SLANO', 'SLANI', 'SLAP', 'SLAPA', 'SLON',
  'SLONA', 'SLONU', 'OS', 'OSA', 'OSE', 'OSI', 'OSU', 'OSLA', 'USNA', 'USNE', 'USNI', 'AS', 'ASA',
  'CAS', 'CASA', 'CASU', 'CASAN', 'CASNA', 'CASNO', 'COP', 'COPA', 'LASO', 'LOS', 'LOSA', 'LOSO',
  'LOSI', 'NASA', 'NAS', 'NASI', 'NASU', 'NOS', 'NOSA', 'NOSAC', 'NOSU', 'OPASAN', 'OPASNA',
  'OPASNO', 'OPUS', 'OPUSA', 'PAUS', 'PULS', 'PULSA', 'SALON', 'SALONA', 'SAPUN', 'SAPUNA',
  'SAUNA', 'SAUNE', 'SLUSA', 'SNOP', 'SNOPA', 'SPALA', 'SPALO', 'SPAO', 'SUCAN', 'SUCA', 'SUPLJA',
  'SUPLJ', 'USAO', 'USLA', 'USLO', 'USPON', 'USPOR', 'PASUS', 'POSLAN', 'POSNA', 'SALPA', 'SPANAC',
  'SPAN', 'USPAO', 'USPALA', 'USPALO', 'OSLAN', 'SOLNA', 'SOLNO', 'SLANA', 'SPASA', 'SPASAO',
  'SPASLA', 'SPASLO', 'SPUST', 'PUSA', 'PUSAC', 'PUSTIN', 'PLAS', 'PONS',

  // POLUPANAC + T
  'PAT', 'PATA', 'PATAC', 'PATO', 'PATU', 'PATKA', 'PET', 'PETA', 'PITA', 'PITE', 'PITU',
  'PLATA', 'PLATE', 'PLATI', 'PLATO', 'PLOT', 'PLOTA', 'PORT', 'PORTA', 'POT', 'POTA', 'PUT',
  'PUTA', 'PUTU', 'PUTAN', 'TAPA', 'TAPE', 'TAPU', 'TALO', 'TAO', 'TON', 'TONA', 'TONE', 'TONU',
  'TOP', 'TOPA', 'TOPLA', 'TOPLO', 'TOPLI', 'TOPAO', 'TOPU', 'TUNA', 'TUNE', 'TUNU', 'TUP',
  'TUPA', 'TUPO', 'TUPI', 'TUCA', 'TUCAN', 'TUCAO', 'TUCALA', 'TUCALO', 'LATA', 'LATE', 'LATU',
  'LUTA', 'LUTAO', 'LUTALA', 'LUTALO', 'NOTA', 'NOTE', 'NOTU', 'OTAC', 'OTCA', 'AUTO', 'AUTA',
  'TACA', 'TACE', 'TACNA', 'TACNO', 'TACAN', 'TATA', 'TATE', 'TATU', 'ALAT', 'ALATA', 'ALATU',
  'ATOL', 'ATOLA', 'CUTA', 'CUTAO', 'CUTALA', 'CUTALO', 'LOPTA', 'LOPTE', 'LOPATU', 'LOPATA',
  'NATA', 'NATO', 'OPAT', 'OPLATA', 'OPLATE', 'OTPAO', 'OTPALA', 'OTPALO', 'PATOS', 'PLAT',
  'PLUTA', 'PLUTAO', 'PLUTALA', 'PONT', 'PONTA', 'PULT', 'PULTA', 'PUNAT', 'PUNTA', 'PUNTO',
  'TAKT', 'TAKTA', 'TALON', 'TAPAN', 'TOPAL', 'TOPAZ', 'TULPAN', 'UPLATA', 'UPLATE', 'UPLATU',
  'PATNA', 'PUTNA', 'PUTNO', 'POLAT', 'TONAL',

  // POLUPANAC + K
  'KUP', 'KUPA', 'KUPE', 'KUPU', 'KUPAC', 'KUPCA', 'KULA', 'KULE', 'KULI', 'KULU', 'KUNA', 'KUNE',
  'KOLA', 'KOLE', 'KOLAC', 'KOLCA', 'KOLCU', 'KAPA', 'KAPE', 'KAPU', 'KANA', 'KANE', 'KANAP',
  'KAO', 'KAP', 'KAPI', 'KLAN', 'KLANA', 'KLANU', 'KLUPA', 'KLUPE', 'KLUPU', 'KONAC', 'KONCA',
  'KOPA', 'KOPAN', 'KOPAC', 'KOPAO', 'KOPALA', 'KOPALO', 'PUKA', 'PUKAO', 'PUKLA', 'PUKLO', 'PUKLI',
  'KUL', 'LUK', 'LUKA', 'LUKE', 'LUKU', 'LOKAL', 'KUCA', 'KUCE', 'KUCI', 'KUCU', 'KUCAN', 'KUCAO',
  'KUCALA', 'KUPON', 'PAKAO', 'KUPALA', 'KUPAO', 'KUPAN', 'KAPUN', 'PLAKAO', 'PLAKALA', 'PLAKALO',
  'PLACAN', 'PLACALA', 'PLACALO', 'AKO', 'ALKA', 'ALKE', 'CAK', 'CAKA', 'CAKAN', 'CAKLA', 'CAKLO',
  'CLANAK', 'CUK', 'CUKA', 'CUKAO', 'KAKO', 'KAL', 'KALA', 'KALAC', 'KALUP', 'KAN', 'KANAL',
  'KANALA', 'KANU', 'KAPAO', 'KAPUT', 'KLAPA', 'KLAPE', 'KLAPNA', 'KLON', 'KLONA', 'KLOPA',
  'KLOPAN', 'KLUC', 'KNAP', 'KOKA', 'KONA', 'KONOP', 'KOP', 'KULP', 'KULT', 'KULTA', 'KUPOLA',
  'KUPOLE', 'LAK', 'LAKA', 'LAKO', 'LAKU', 'LOKNA', 'LOKNE', 'OKA', 'OKO', 'OKUP', 'OKUPAN',
  'OKUPAC', 'OPAK', 'OPAKA', 'OPAKO', 'PACK', 'PACKA', 'PACKE', 'PAK', 'PAKA', 'PAKLA', 'PAKLO',
  'PANIKA', 'PANIKE', 'PAUK', 'PAUKA', 'PLAKA', 'PLAKE', 'PLAKAT', 'POKUP', 'POLAK', 'POLKA',
  'POLKE', 'PUKNE', 'PUKNO', 'UKLOP', 'UKOP', 'UKOPAN', 'UKUPAN', 'UKUPNA', 'UKUPNO', 'PANK',
  'KUPANJ', 'PUKLA', 'PUKLO', 'KLANAC', 'KOPNO', 'KOPNA', 'OKLOP',

  // POLUPANAC + M
  'MAPA', 'MAPE', 'MAPI', 'MAPU', 'MAMA', 'MAME', 'MAMI', 'MAMU', 'MANA', 'MANE', 'MANI', 'MANU',
  'MAN', 'MALA', 'MALE', 'MALI', 'MALO', 'MALU', 'MAL', 'MOL', 'MOLA', 'MOLU', 'MULA', 'MULE',
  'MULU', 'MUCA', 'MUCAN', 'MUCAO', 'MUCALA', 'NAM', 'NAMA', 'NEMA', 'NEBO', 'UM', 'UMA', 'UMU',
  'UMAN', 'UMNA', 'UMNO', 'PLAM', 'PLAMA', 'PUMA', 'PUME', 'PUMU', 'LAMA', 'LAME', 'LAMU',
  'LAMPA', 'LAMPE', 'LAMPU', 'LOM', 'LOMA', 'LOMU', 'PALMA', 'PALME', 'PALMU', 'MALAC', 'MORA',
  'MORE', 'MIRA', 'MIR', 'ALMA', 'AMPULA', 'AMPULE', 'CAMA', 'LOMAC', 'LOMAN', 'MAC', 'MACA',
  'MACU', 'MACAN', 'MACAO', 'MAK', 'MAMAC', 'MANO', 'MAUNA', 'MAUNE', 'MLACAN', 'MLACO', 'MOC',
  'MOCAN', 'MOLAC', 'MONA', 'MONAC', 'MOPA', 'MUNJA', 'NOL', 'NOMA', 'OMAC', 'OMAN', 'PAMUK',
  'PAMUKA', 'PLUMA', 'POLOM', 'POMAC', 'POMPA', 'PUMPA', 'PUMPE', 'PUMPU', 'COMA', 'LUMA',

  // POLUPANAC + I
  'PICA', 'PICE', 'PICI', 'PICU', 'PILA', 'PILE', 'PILI', 'PILU', 'PILAC', 'PIN', 'PINA', 'PIPA',
  'PIPE', 'PIPU', 'POLI', 'PUNI', 'PANI', 'PALI', 'PLIN', 'PLINA', 'LIPA', 'LIPE', 'LIPI', 'LIPU',
  'LICA', 'LICE', 'LICU', 'LICI', 'NICA', 'NIC', 'ULICA', 'ULICE', 'ULICI', 'ULICU', 'ANI', 'API',
  'CAPI', 'CILA', 'CILO', 'CIN', 'CINA', 'CINI', 'CINU', 'CIP', 'CIPA', 'CIPU', 'ILI', 'IMA',
  'INA', 'ION', 'IONA', 'LAIK', 'LANI', 'LICAN', 'LIN', 'LINA', 'LION', 'LUPIN', 'NACI', 'NAIL',
  'NALI', 'NANI', 'NINA', 'NINO', 'ONI', 'OPALI', 'OPALIO', 'OPIUM', 'OPILA', 'OPILO', 'PACI',
  'PALIC', 'PANCI', 'PANIC', 'PAUNI', 'PIANO', 'PILA', 'PILULA', 'PILULE', 'PION', 'PIONA',
  'PIPAC', 'PULI', 'UCI', 'UCIO', 'ULIC', 'UNI', 'UNIO', 'UPALI', 'UPALIO', 'UPIL', 'LUNA',
  'ULICNA', 'ULICNO', 'PINC', 'PIPA', 'CUN',

  // POLUPANAC + E
  'PENA', 'PENE', 'PENU', 'PENAL', 'PERA', 'PERO', 'PECA', 'PECAN', 'PECAO', 'PELA', 'PELE',
  'PLEN', 'PLENA', 'PLENU', 'LEP', 'LEPA', 'LEPO', 'LEPI', 'LEPE', 'LEO', 'NE', 'ELAN', 'ELANA',
  'PANE', 'POEN', 'POENA', 'POENE', 'POENU', 'PONE', 'POLEN', 'LENE', 'CEPO', 'CEP', 'CEPA',
  'CEPAN', 'CEPAO', 'CEPL', 'CEPU', 'CELA', 'CELE', 'CELI', 'CELO', 'CELU', 'CENA', 'CENE',
  'CENI', 'CENU', 'CEN', 'ALE', 'APEL', 'APELA', 'APELU', 'CALE', 'CANE', 'CAPE', 'CEAO',
  'CELAC', 'CULEN', 'CUPE', 'EON', 'EONA', 'LANCE', 'LANE', 'LEN', 'LENA', 'LENAC', 'LENO',
  'LUCE', 'LUNE', 'LUPE', 'NACE', 'NALEP', 'NANE', 'NAPE', 'NAUCE', 'NEC', 'NECA', 'NECAO',
  'NELA', 'NEN', 'NENA', 'NEO', 'NEON', 'NEONA', 'NEPAL', 'NOCE', 'NOE', 'NOEL', 'OCEAN',
  'OLE', 'ONE', 'OPALE', 'OPEL', 'OPLEN', 'PALE', 'PALEN', 'PANEL', 'PANELA', 'PEAN', 'PECAL',
  'PECEN', 'PECENA', 'PECENO', 'PELEN', 'PEON', 'PEONA', 'PLACE', 'PLANE', 'PLENO', 'POCE',
  'POCEL', 'POCNE', 'POLE', 'POLENA', 'POPEL', 'POUCAN', 'POUCNA', 'POUCNO', 'PUCE', 'PULEN',
  'PUNE', 'UCE', 'UCEN', 'UCENA', 'UCENO', 'ULEN', 'ULEP', 'UNCE', 'UNEO', 'UPALE', 'UPECA',
  'UPECAO', 'OPERA',

  // POLUPANAC + D
  'DAN', 'DANA', 'DANU', 'DANAS', 'DAO', 'DAR', 'DARA', 'DNO', 'DNA', 'DNU', 'DON', 'DONA', 'DONU',
  'PAD', 'PADA', 'PADAO', 'PADALA', 'PADALO', 'PADU', 'POD', 'PODA', 'PODAN', 'PODANA', 'PODANO',
  'PODU', 'LADA', 'LADE', 'LADU', 'LUD', 'LUDA', 'LUDO', 'LUDI', 'LUDE', 'NAD', 'NADA', 'NADAO',
  'NADALA', 'NADALO', 'OD', 'ODA', 'ODE', 'ODU', 'UD', 'UDA', 'UDU', 'UDAR', 'UPAD', 'UPADA',
  'UPADAO', 'UPADALA', 'CADA', 'CUDO', 'CUDA', 'CUDU', 'CUDAN', 'CUDNA', 'CUDNO', 'ADA', 'ADE',
  'ADU', 'ALUD', 'ALUDA', 'CUD', 'DAC', 'DACA', 'DALA', 'DALO', 'DALI', 'DLAN', 'DLANA', 'DLANU',
  'DOL', 'DOLA', 'DOLU', 'DUAL', 'DUNA', 'DUNE', 'DUNU', 'DUPLA', 'DUPLO', 'DUPLI', 'LADAN',
  'LADO', 'LANDO', 'LAPAD', 'LAUDA', 'LUDAC', 'NADO', 'ODAL', 'ODAN', 'ODANA', 'ODANO', 'ODLA',
  'OPAD', 'OPADA', 'OPADAO', 'OPADALA', 'PADAC', 'PADNE', 'PANDA', 'PANDE', 'PLOD', 'PLODA',
  'PLODAN', 'PLODNA', 'PLODNO', 'PLODU', 'PODAC', 'PODAL', 'PODAO', 'PODLA', 'PODLO', 'PODLI',
  'PODNA', 'PODNO', 'PONUDA', 'PONUDE', 'PONUDU', 'PUDAR', 'PUDLA', 'PUDLE', 'UDAL', 'UDAN',
  'UDANA', 'UDANO', 'UDAO', 'UDNO', 'UPADNE', 'UPAD', 'NAPAD', 'NAPADA', 'DAMA',

  // POLUPANAC + B
  'BABA', 'BABE', 'BABU', 'BAL', 'BALA', 'BALE', 'BALU', 'BAN', 'BANA', 'BANU', 'BAO', 'BAR',
  'BARA', 'BOLA', 'BOLE', 'BOLU', 'BOL', 'BULA', 'BULE', 'BULU', 'BUNA', 'BUNE', 'BUNU', 'BUCA',
  'BUCAN', 'BUCAO', 'BUCALA', 'OBA', 'OBU', 'UBAC', 'UBACA', 'BLAG', 'BLOK', 'ALBA', 'BA', 'BACA',
  'BACAN', 'BACAO', 'BALAC', 'BALAN', 'BALON', 'BALONA', 'BALONU', 'BANAL', 'BAUL', 'BOB', 'BOBA',
  'BOCA', 'BOCU', 'BOLAC', 'BOLAN', 'BOLNA', 'BOLNO', 'BOLO', 'BON', 'BONA', 'BUBA', 'BUBE',
  'BUBU', 'BUCAL', 'BULO', 'BUN', 'BUNAC', 'LAB', 'LABA', 'LABU', 'LOB', 'LOBA', 'LOBU', 'LUB',
  'LUBA', 'LUBU', 'OBAL', 'OBAN', 'OBAO', 'OBLA', 'OBLO', 'OBLI', 'OBUC', 'PABLO', 'POBUNA',
  'POBUNE', 'POBUNU', 'PUB', 'PUBA', 'BLAC', 'BLAN', 'BLANC', 'BUBAN', 'OBLUP', 'UBAO', 'OBLANA',

  // POLUPANAC + V
  'VAN', 'VANA', 'VANI', 'VANU', 'VAO', 'VUNA', 'VUNE', 'VUNU', 'VUCA', 'VUCAN', 'VUCAO',
  'VUCALA', 'LAV', 'LAVA', 'LAVE', 'LAVU', 'LOV', 'LOVA', 'LOVU', 'LOVAC', 'LOVCA', 'OVAL',
  'OVALA', 'OVAN', 'OVAJ', 'PLAV', 'PLAVA', 'PLAVO', 'PLAVI', 'PLAVE', 'VLAK', 'VAL', 'VALA',
  'VALU', 'CUVA', 'CUVAN', 'CUVAO', 'CUVAR', 'UVA', 'UVALA', 'UVALE', 'UVALU', 'AVAL', 'AVAN',
  'CAVA', 'LAVAC', 'LAVAN', 'NOVA', 'NOVO', 'NOV', 'NOVAC', 'NOVCA', 'NOVCU', 'OV', 'OVA', 'OVO',
  'OVAC', 'OVCA', 'PAVA', 'PLAVAC', 'PLOV', 'PLOVA', 'PLOVAN', 'POVAL', 'POVUC', 'PUVA', 'PUVAO',
  'VALAC', 'VALAN', 'VOL', 'VOLA', 'VOLAN', 'VOLANA', 'VOLU', 'VUNAC', 'PLAVAN', 'OPALOV', 'NOVALA',

  // POLUPANAC + J
  'JA', 'JACA', 'JACAN', 'JACAO', 'JAN', 'JANA', 'JANU', 'JAO', 'JUNA', 'JUN', 'JUNU', 'JUNAK',
  'JUNAKA', 'JUPA', 'JUPE', 'JUPU', 'LAJA', 'LAJAO', 'LAJALA', 'LOJ', 'LOJA', 'LOJU', 'NAJ',
  'NOJ', 'NOJA', 'NOJU', 'CAJ', 'CAJA', 'CAJU', 'CUJ', 'CUJAN', 'CUJNA', 'CUJNO', 'CUO', 'ALJA',
  'ANJA', 'CUNJ', 'CUNJA', 'CUNJAO', 'JAPA', 'JAPAC', 'JAPAN', 'JOLA', 'JONA', 'JOPA', 'JUC',
  'JUL', 'JULA', 'JULU', 'JUNAC', 'JUPAN', 'JUPON', 'LAJ', 'LANJ', 'LANJA', 'LOJAN', 'LUNJA',
  'LUNJAO', 'OLUJA', 'OLUJE', 'OLUJU', 'ONAJ', 'PAJAC', 'PAJCA', 'PALJA', 'PANJ', 'PANJA',
  'PANJU', 'PJAN', 'PLJUC', 'POJ', 'POJA', 'POJAN', 'POJAO', 'POLJA', 'PONJ', 'PUJA', 'PUJAO',
  'PUJALA', 'PUNJ', 'PUNJA', 'PUNJAO', 'UJA', 'UJAC', 'UJAL', 'UJAN', 'UJAO', 'UJO', 'ULJA',
  'ULJAN', 'ULJAO', 'UNJA', 'UPALJ', 'UPALJA', 'JAJA', 'JAPANA',

  // POLUPANAC + Z
  'ZAL', 'ZALA', 'ZALU', 'ZAO', 'ZLA', 'ZLO', 'ZLI', 'ZLE', 'ZONA', 'ZONE', 'ZONU', 'ZUB', 'ZUBA',
  'ZUBU', 'ZUPA', 'ZUPE', 'ZUPU', 'ZUPAN', 'ZUPANA', 'LAZ', 'LAZA', 'LAZI', 'LAZU', 'LOZ', 'LOZA',
  'LOZE', 'LOZU', 'PAZ', 'PAZA', 'PAZI', 'POZA', 'POZE', 'POZU', 'PUZ', 'PUZA', 'PUZI', 'PUZU',
  'ZA', 'ZAPAL', 'ZAPAO', 'ZAPALA', 'ZAPALO', 'ZALAC', 'ZANAT', 'ZAPUN', 'ZLOB', 'ZOL', 'ZUBAC',
  'ZUC', 'ZULA', 'ZUPA', 'ZUPANJ', 'LUZA', 'NAZAO', 'NAZLA', 'NAZLO', 'NOZ', 'NOZA', 'NOZU',
  'OZNA', 'PLAZA', 'PLAZU', 'POZAN', 'POZNA', 'POZNO', 'POZNI', 'PUZAC', 'PUZAN', 'PUZAO',
  'PUZALA', 'UZ', 'UZA', 'UZAL', 'UZAN', 'UZAO', 'UZLA', 'UZLO', 'UZNA', 'UZNO',

  // Česte opšte srpske reči
  'GOL', 'GOLA', 'GOLO', 'LUG', 'GLAVA', 'GRANA', 'GORA', 'GORE', 'GRAD', 'IGRA', 'KRAJ', 'MAJKA',
  'MREZA', 'NOGA', 'OKNO', 'PIVO', 'RUKA', 'SRECA', 'STOL', 'SVET', 'VODA', 'VREME', 'ZENA',
  'ZIMA', 'ZIVOT', 'ZVEZDA', 'LJUBAV', 'SRCE', 'DA', 'PA', 'PO', 'NA', 'NO', 'ON', 'OD', 'DO',
  'UZ', 'SA', 'KO', 'SO', 'TI', 'MI', 'VI', 'NI', 'LI', 'BI', 'SI', 'JE', 'SE', 'SU', 'TU', 'JA',
  'TO', 'TA', 'TE', 'NE', 'ZA', 'AL', 'MA', 'ME', 'MU', 'GA', 'GO', 'IM', 'IN', 'IZ', 'OJ', 'OK',

  // Svih 11-slovnih reči + bogate prave srpske podreči za svaku od njih
  ...ELEVEN_LETTER_WORDS,

  // 1) BIBLIOTEKAR (A, B, B, E, I, I, K, L, O, R, T)
  'BIBLIOTEKA', 'BIKA', 'BIKE', 'BILA', 'BILE', 'BILI', 'BILO', 'BIRA', 'BIRO', 'BIT', 'BITA',
  'BITE', 'BITI', 'BITKA', 'BLOK', 'BLOKA', 'BOBA', 'BOBE', 'BOK', 'BOKA', 'BOKAL', 'BOKER',
  'BOL', 'BOLA', 'BOLE', 'BOLI', 'BOR', 'BORA', 'BORBA', 'BORBE', 'BORE', 'BORI', 'BRAT', 'BRATA',
  'BRATE', 'BRATI', 'BRAK', 'BRAKA', 'BRALI', 'BRIK', 'BRIO', 'BRK', 'BRKA', 'BRKE', 'BROJ',
  'EKO', 'ERA', 'ETIK', 'ETIKA', 'ETIKO', 'IKAR', 'IKO', 'IKRA', 'IKRE', 'ILIR', 'ILOK', 'IRAK',
  'ITAK', 'KABEL', 'KABL', 'KABLI', 'KAKO', 'KAL', 'KALA', 'KALE', 'KALI', 'KALO', 'KAO', 'KAR',
  'KARA', 'KARE', 'KARI', 'KARO', 'KART', 'KARTA', 'KARTE', 'KARTI', 'KAT', 'KATE', 'KATI',
  'KELT', 'KELTI', 'KER', 'KERA', 'KERI', 'KILA', 'KILE', 'KILI', 'KILO', 'KIRA', 'KITA', 'KITE',
  'KITI', 'KIT', 'KLATI', 'KLEK', 'KLER', 'KLET', 'KLETI', 'KLIK', 'KOB', 'KOBA', 'KOBE', 'KOBI',
  'KOBRA', 'KOLA', 'KOLE', 'KOLI', 'KORA', 'KORE', 'KORI', 'KOT', 'KOTA', 'KOTE', 'KOTI',
  'KRAB', 'KRAO', 'KRET', 'KRIO', 'KRIT', 'KRITA', 'KRITI', 'KROT', 'KROTA', 'KROTI', 'LAB',
  'LAIK', 'LAK', 'LAKA', 'LAKE', 'LAKI', 'LAKO', 'LAKTI', 'LAR', 'LARA', 'LAT', 'LATA', 'LATE',
  'LATI', 'LEK', 'LEKA', 'LEP', 'LETA', 'LETE', 'LETI', 'LETO', 'LIBER', 'LIBRA', 'LIK', 'LIKA',
  'LIKE', 'LIKI', 'LIKO', 'LILA', 'LIRA', 'LIRE', 'LIRI', 'LIT', 'LITA', 'LITE', 'LITI', 'LOB',
  'LOBA', 'LOK', 'LOKA', 'LORA', 'LOT', 'LOTA', 'OBEL', 'OBIL', 'OBILAT', 'OBLA', 'OBLE', 'OBLI',
  'OBLIK', 'OBOL', 'OBRE', 'OBROK', 'OBRT', 'OKA', 'OKE', 'OKRA', 'OLIK', 'ORA', 'ORAT', 'ORATI',
  'ORBA', 'ORBIT', 'ORBITA', 'ORE', 'ORI', 'ORK', 'ORKA', 'OTEL', 'OTKA', 'RABA', 'RABE', 'RABI',
  'RABIT', 'RAK', 'RAKA', 'RAKE', 'RAKI', 'RALO', 'RAT', 'RATA', 'RATE', 'RATI', 'RATO', 'REKA',
  'REKLA', 'REKLO', 'REKLI', 'RELI', 'RIBA', 'RIBE', 'RIBI', 'RIK', 'RIKA', 'RIKE', 'RIL', 'RILA',
  'RILO', 'RIT', 'RITA', 'RITE', 'RITI', 'ROB', 'ROBA', 'ROBE', 'ROBI', 'ROBIT', 'ROBOT', 'ROK',
  'ROKA', 'ROKE', 'ROKI', 'ROL', 'ROLA', 'ROLE', 'ROLI', 'ROTA', 'ROTE', 'ROTI', 'TABOR', 'TAK',
  'TAKA', 'TAKE', 'TAKI', 'TAKO', 'TAL', 'TALA', 'TALE', 'TALI', 'TALO', 'TAR', 'TARA', 'TARE',
  'TARI', 'TARO', 'TART', 'TEK', 'TEKA', 'TEKLA', 'TEKLI', 'TEKLO', 'TEL', 'TELA', 'TELO', 'TER',
  'TERA', 'TERI', 'TERO', 'TIK', 'TIKA', 'TIKE', 'TIKI', 'TIKO', 'TIL', 'TILA', 'TILE', 'TIR',
  'TIRA', 'TIRE', 'TIRI', 'TIRO', 'TIROL', 'TKO', 'TOK', 'TOKA', 'TOKE', 'TOKI', 'TOL', 'TOLA',
  'TOR', 'TORA', 'TORE', 'TORI', 'TORBA', 'TORBE', 'TORBI', 'TREBA', 'TRIK', 'TRIO', 'TRK', 'TRKA',
  'TRKE', 'TRKI', 'TROL', 'TROLA', 'TROLE', 'TROT', 'KORBA', 'KABIR', 'OTIRK', 'KOBIL', 'TABEL',

  // 2) FOTOGRAFIJA (A, A, F, F, G, I, J, O, O, R, T)
  'FOTOGRAF', 'FOTO', 'GRAFIJA', 'GRAF', 'GRAFIT', 'GRAFITA', 'GRAFO', 'AGAR', 'AGORA', 'AORTA',
  'ARFA', 'ARFI', 'ARGO', 'ARTA', 'FAGOT', 'FAJT', 'FAR', 'FARA', 'FARI', 'FARO', 'FIGA', 'FIGO',
  'FIR', 'FIRA', 'FIT', 'FOR', 'FORA', 'FORTA', 'FRAT', 'FRIT', 'FRITA', 'GAF', 'GAFA', 'GAJ',
  'GAJA', 'GAJI', 'GAR', 'GARA', 'GARI', 'GARO', 'GAT', 'GATA', 'GIRA', 'GIRO', 'GITA', 'GO',
  'GOJ', 'GOJA', 'GOJI', 'GOR', 'GORA', 'GORI', 'GOT', 'GOTA', 'GOTI', 'GROF', 'GROFA', 'GROT',
  'GROTA', 'IGRA', 'IGRAT', 'IGRO', 'JAG', 'JAJ', 'JAJA', 'JAR', 'JARA', 'JAT', 'JATA', 'JATO',
  'JOGA', 'JOGI', 'JOTA', 'OJ', 'ORA', 'ORAT', 'ORATI', 'ORT', 'ORTA', 'RAF', 'RAFA', 'RAFT',
  'RAGA', 'RAJ', 'RAJA', 'RAJI', 'RAT', 'RATA', 'RATI', 'RATO', 'RIFT', 'RIGA', 'RIGO', 'RIO',
  'RIT', 'RITA', 'RITI', 'ROG', 'ROGA', 'ROGI', 'ROJ', 'ROJA', 'ROJI', 'ROT', 'ROTA', 'ROTI',
  'TAG', 'TARA', 'TARI', 'TARO', 'TIFO', 'TIG', 'TIR', 'TIRA', 'TIRO', 'TOG', 'TOGA', 'TOR',
  'TORA', 'TORI', 'TORT', 'TORTA', 'TORTI', 'TRAG', 'TRAGA', 'TRAGAJ', 'TRIO', 'TROJA',

  // 3) INFORMATIKA (A, A, F, I, I, K, M, N, O, R, T)
  'INFO', 'FORMA', 'FORMAT', 'FORMATI', 'MATIKA', 'AKRON', 'AMOR', 'AMORA', 'ANION', 'ANTI',
  'ANTIK', 'ANTIKA', 'AROMA', 'AROMI', 'ATOM', 'ATOMI', 'ATON', 'FAKT', 'FAKTI', 'FAKTOR', 'FAMA',
  'FAMI', 'FAN', 'FANA', 'FARA', 'FARMA', 'FARMI', 'FIKA', 'FIN', 'FINA', 'FINI', 'FINO', 'FIRMA',
  'FIRMI', 'FOKA', 'FON', 'FONA', 'FONT', 'FOR', 'FORA', 'FORT', 'FORTA', 'FOT', 'FRAK', 'FRAN',
  'FRANK', 'FRAT', 'FRIT', 'FRONT', 'FRONTA', 'IKAR', 'IKON', 'IKONA', 'IKRA', 'IMA', 'IMAN',
  'IMAT', 'IMATI', 'INO', 'ION', 'IONA', 'IONI', 'IRAK', 'IRAN', 'IRON', 'ITAK', 'KAIN', 'KAIRO',
  'KAMA', 'KAMAT', 'KAMEN', 'KAMI', 'KAMO', 'KAN', 'KANA', 'KANI', 'KANT', 'KANTA', 'KANTI', 'KAO',
  'KAR', 'KARA', 'KARAT', 'KARI', 'KARMA', 'KARMI', 'KART', 'KARTA', 'KARTI', 'KAT', 'KATA',
  'KATI', 'KINA', 'KINI', 'KINO', 'KIRA', 'KIRI', 'KIT', 'KITA', 'KITI', 'KOFA', 'KOMA', 'KOMI',
  'KON', 'KONA', 'KORA', 'KORI', 'KORN', 'KOT', 'KOTA', 'KOTI', 'KRAFT', 'KRAN', 'KRIM', 'KRIT',
  'KRITA', 'KROM', 'KRON', 'KROT', 'MAK', 'MAKA', 'MAKI', 'MAKO', 'MAN', 'MANA', 'MANI', 'MANO',
  'MAR', 'MARA', 'MARI', 'MARIN', 'MARK', 'MARKA', 'MARO', 'MART', 'MARTA', 'MAT', 'MATA', 'MATI',
  'MIKA', 'MIN', 'MINA', 'MINI', 'MINO', 'MINT', 'MIO', 'MIR', 'MIRA', 'MIRAN', 'MIRI', 'MIRO',
  'MIT', 'MITA', 'MITO', 'MOKA', 'MOKRA', 'MOKRI', 'MON', 'MONA', 'MONT', 'MOR', 'MORA', 'MORAT',
  'MORATI', 'MORI', 'MOT', 'MOTA', 'NAFTA', 'NAFTI', 'NAKIT', 'NAM', 'NAMA', 'NAN', 'NANA', 'NAR',
  'NARA', 'NARI', 'NARK', 'NAT', 'NATA', 'NATO', 'NIKA', 'NIKO', 'NIT', 'NITA', 'NITI', 'NOM',
  'NOMA', 'NORA', 'NORI', 'NORM', 'NORMA', 'NORMI', 'NOT', 'NOTA', 'NOTI', 'OK', 'OKA', 'OKT',
  'OKTAN', 'OM', 'OMA', 'ON', 'ONA', 'ONI', 'ONO', 'ORA', 'ORAN', 'ORAT', 'ORATI', 'ORT', 'ORTA',
  'OTAR', 'OTIM', 'OTKA', 'RAF', 'RAFA', 'RAFT', 'RAK', 'RAKA', 'RAKI', 'RAM', 'RAMA', 'RAMI',
  'RAMO', 'RAN', 'RANA', 'RANI', 'RANO', 'RANK', 'RANT', 'RAT', 'RATA', 'RATI', 'RATO', 'RIFT',
  'RIKA', 'RIM', 'RIMA', 'RIMI', 'RIMO', 'RINA', 'RINI', 'RIO', 'RIT', 'RITA', 'RITI', 'RITO',
  'ROK', 'ROKA', 'ROKI', 'ROM', 'ROMA', 'ROMAN', 'ROMI', 'RON', 'RONA', 'RONI', 'ROT', 'ROTA',
  'ROTI', 'TAK', 'TAKA', 'TAKO', 'TAM', 'TAMA', 'TAMI', 'TAMO', 'TAN', 'TANA', 'TANI', 'TANK',
  'TAR', 'TARA', 'TARI', 'TARIF', 'TARO', 'TIFO', 'TIK', 'TIKA', 'TIM', 'TIMA', 'TIMO', 'TIN',
  'TINA', 'TINI', 'TIO', 'TIR', 'TIRA', 'TIRO', 'TIT', 'TITA', 'TOK', 'TOKA', 'TOM', 'TOMA',
  'TON', 'TONA', 'TONI', 'TOR', 'TORA', 'TORI', 'TORF', 'TRAM', 'TRIK', 'TRIM', 'TRIO', 'TRKA',
  'TRN', 'TRON', 'TROM', 'TROT', 'AROMA', 'MINT', 'OKIT', 'KRAT', 'FAMA',

  // 4) TEMPERATURA (A, A, E, E, M, P, R, R, T, T, U)
  'TEMPER', 'TEMPERA', 'TEMA', 'TEME', 'TEMU', 'TEMPO', 'TEMP', 'TEMPA', 'RATA', 'RATE', 'RATU',
  'TURA', 'TURE', 'TURU', 'TARA', 'TARE', 'TARU', 'MATER', 'AMAT', 'AMATER', 'AMPER', 'AMP',
  'APARAT', 'AREM', 'ARMA', 'ARME', 'ART', 'ARTA', 'ARTE', 'ATER', 'AURA', 'AURE', 'AURU',
  'EMIR', 'ERA', 'ERE', 'ETA', 'ETAP', 'ETAPA', 'ETAPE', 'ETE', 'ETU', 'MAPA', 'MAPE', 'MAPU',
  'MAR', 'MARA', 'MARE', 'MART', 'MARTA', 'MARTE', 'MARU', 'MAT', 'MATA', 'MATE', 'MATU', 'MER',
  'MERA', 'MERE', 'MERI', 'MERU', 'MET', 'META', 'METAR', 'METE', 'METR', 'METRA', 'METU', 'MUR',
  'MURA', 'MURE', 'MUT', 'MUTA', 'MUTE', 'MUTU', 'PAR', 'PARA', 'PARE', 'PARMA', 'PART', 'PARTA',
  'PARU', 'PAT', 'PATA', 'PATE', 'PATU', 'PER', 'PERA', 'PERE', 'PERU', 'PET', 'PETA', 'PETE',
  'PETR', 'PETRA', 'PETU', 'PRAM', 'PRAT', 'PREM', 'PREMA', 'PRUT', 'PRUTA', 'PUMA', 'PUME',
  'PUPA', 'PUPE', 'PUR', 'PURA', 'PURE', 'PUT', 'PUTA', 'PUTE', 'PUTER', 'RAMA', 'RAME', 'RAMPA',
  'RAMU', 'RAP', 'RAPA', 'RAPE', 'RAPU', 'RAT', 'RATAR', 'RATU', 'REPA', 'REPE', 'REPU', 'RET',
  'RETA', 'RUM', 'RUMA', 'RUME', 'RUPA', 'RUPE', 'RUPU', 'RUTA', 'RUTE', 'RUTU', 'TAM', 'TAMA',
  'TAME', 'TAPA', 'TAPE', 'TAPET', 'TAPU', 'TAR', 'TART', 'TAT', 'TATA', 'TATE', 'TATU', 'TEM',
  'TER', 'TERA', 'TERE', 'TERM', 'TERMA', 'TET', 'TETA', 'TETE', 'TRAMA', 'TRAMP', 'TRAP',
  'TRAPA', 'TRAT', 'TRATE', 'TREM', 'TREMA', 'TRUP', 'TRUPA', 'TRUPE', 'TUMA', 'TUP', 'TUPA',
  'TUPE', 'TUR', 'TURMA', 'TUT', 'TUTA', 'UM', 'UMA', 'UME', 'UMET', 'UPRT', 'URAR', 'URAT',
  'UREA', 'URMA', 'URME', 'UTAR', 'UTER',

  // 5) PREDSEDNICA (A, C, D, D, E, E, I, N, P, R, S)
  'PRED', 'SED', 'SEDA', 'SEDE', 'SEDI', 'SEDNICA', 'SEDNICE', 'SEDNICI', 'DANI', 'DINA',
  'SREDINA', 'SREDINE', 'SRED', 'CENA', 'CENE', 'CENI', 'CER', 'CERA', 'CERI', 'CESA', 'CIJA',
  'CINA', 'CINE', 'CINI', 'CIR', 'CIRA', 'CIRI', 'DAN', 'DANA', 'DANE', 'DANAS', 'DAR', 'DARA',
  'DARE', 'DARI', 'DECA', 'DECE', 'DECI', 'DED', 'DEDA', 'DEDE', 'DEDI', 'DEN', 'DENA', 'DER',
  'DERA', 'DERE', 'DERI', 'DES', 'DESI', 'DESNA', 'DESNI', 'DICA', 'DICE', 'DICI', 'DINE', 'DINI',
  'DIR', 'DIRA', 'DIRE', 'DIRI', 'DREN', 'DRES', 'DRESA', 'EDIP', 'ENA', 'ENE', 'ENI', 'ERA',
  'ERE', 'ERI', 'ID', 'IDA', 'IDE', 'IDI', 'IN', 'INA', 'INE', 'INI', 'IRA', 'IRE', 'IS', 'NAC',
  'NACE', 'NACI', 'NAD', 'NADA', 'NADE', 'NADI', 'NAR', 'NARA', 'NARE', 'NARI', 'NAS', 'NASA',
  'NASE', 'NASI', 'NECA', 'NECE', 'NED', 'NEDA', 'NEDE', 'NEDI', 'NER', 'NERA', 'NICA', 'NICE',
  'NICI', 'NIS', 'NISA', 'NISE', 'NISI', 'PAC', 'PACA', 'PAD', 'PADA', 'PADE', 'PADI', 'PAN',
  'PANA', 'PANE', 'PANI', 'PAR', 'PARA', 'PARE', 'PARI', 'PAS', 'PASA', 'PASE', 'PASI', 'PEC',
  'PECA', 'PECE', 'PECI', 'PED', 'PEDA', 'PEN', 'PENA', 'PENE', 'PENI', 'PER', 'PERA', 'PERE',
  'PERI', 'PES', 'PIC', 'PICA', 'PICE', 'PICI', 'PIN', 'PINA', 'PIR', 'PIRA', 'PIRE', 'PIRI',
  'PIS', 'PISA', 'PISE', 'PISI', 'PISAN', 'PISAC', 'PRAD', 'PRAN', 'PRAS', 'PRE', 'PREC', 'PRECA',
  'PRECI', 'PREDN', 'PREDNI', 'PRES', 'PRESA', 'PRESE', 'PRESI', 'PRICA', 'RAD', 'RADA', 'RADE',
  'RADI', 'RADN', 'RADNI', 'RAN', 'RANA', 'RANE', 'RANI', 'RAP', 'RAPA', 'RAPE', 'RAPI', 'RAS',
  'RASA', 'RASE', 'RASI', 'REC', 'RECA', 'RECE', 'RECI', 'RED', 'REDA', 'REDE', 'REDI', 'REDNI',
  'REN', 'RENA', 'RENE', 'RENI', 'REP', 'REPA', 'REPE', 'REPI', 'RES', 'RESA', 'RESE', 'RESI',
  'RIC', 'RICA', 'RID', 'RIDA', 'RINA', 'RINE', 'RINI', 'RIS', 'RISA', 'RISE', 'RISI', 'SAD',
  'SADA', 'SADE', 'SADI', 'SAN', 'SANA', 'SANE', 'SANI', 'SAPA', 'SAPE', 'SAPI', 'SAR', 'SARA',
  'SARE', 'SARI', 'SE', 'SEC', 'SECA', 'SECE', 'SECI', 'SEN', 'SENA', 'SENE', 'SENI', 'SER',
  'SERA', 'SERE', 'SERI', 'SIC', 'SICA', 'SID', 'SIDA', 'SIDE', 'SIDI', 'SIN', 'SINA', 'SINE',
  'SINI', 'SIP', 'SIPA', 'SIPE', 'SIPI', 'SIR', 'SIRA', 'SIRE', 'SIRI', 'SISA', 'SISE', 'SISI',
  'SRCA', 'SRCE', 'SRDI', 'SREC', 'SRECA', 'SREP', 'SRN', 'SRNA', 'SRNE', 'SRNI', 'SRP', 'SRPA',
  'SRPE',

  // 6) UNIVERZITET (E, E, I, I, N, R, T, T, U, V, Z)
  'UNIVER', 'ZIT', 'VERA', 'VERE', 'VERI', 'VERU', 'VERNI', 'VERN', 'VET', 'VETA', 'VETI',
  'VETER', 'VEZ', 'VEZA', 'VEZE', 'VEZI', 'VEZU', 'VEZIR', 'VINA', 'VINE', 'VINI', 'VINU',
  'VIR', 'VIRA', 'VIRE', 'VIRI', 'VIRT', 'VIRU', 'VIT', 'VITA', 'VITE', 'VITI', 'VITU', 'VIZ',
  'VIZA', 'VIZE', 'VIZI', 'VIZIR', 'VRET', 'VRETI', 'VRI', 'VRIT', 'VRT', 'VRTA', 'VRTE', 'VRTI',
  'VRTU', 'ER', 'ERA', 'ERE', 'ERI', 'ETA', 'ETE', 'ETI', 'EVA', 'EVE', 'EVI', 'IN', 'INA',
  'INE', 'INI', 'IR', 'IRA', 'IRE', 'IRI', 'IT', 'ITA', 'ITE', 'ITI', 'ITU', 'IZ', 'IZU', 'NE',
  'NER', 'NERE', 'NERI', 'NET', 'NETI', 'NEV', 'NI', 'NIN', 'NIT', 'NITE', 'NITI', 'NIZ', 'NIZA',
  'NIZE', 'NIZI', 'NIZU', 'NUTI', 'NUZ', 'NUZI', 'REN', 'RENE', 'RENI', 'RET', 'RETE', 'RETI',
  'REZ', 'REZA', 'REZE', 'REZI', 'REZU', 'RIN', 'RINE', 'RINI', 'RIT', 'RITE', 'RITI', 'RIZ',
  'RIZE', 'RIZI', 'RUN', 'RUNE', 'RUT', 'RUTE', 'RUTI', 'RUZ', 'RUZE', 'RUZI', 'TEN', 'TENE',
  'TENI', 'TER', 'TERE', 'TERI', 'TERN', 'TET', 'TETE', 'TETI', 'TEZ', 'TEZA', 'TEZE', 'TEZI',
  'TEZU', 'TIN', 'TINE', 'TINI', 'TIR', 'TIRE', 'TIRI', 'TIT', 'TITE', 'TITI', 'TIZ', 'TREN',
  'TRN', 'TRNE', 'TRNI', 'TRUN', 'TRUT', 'TUN', 'TUNE', 'TUNI', 'TUR', 'TURE', 'TURI', 'TURN',
  'TUT', 'TUTE', 'TUTI', 'TUZ', 'TUZE', 'TUZI', 'UN', 'UNE', 'UNI', 'UR', 'URE', 'URI', 'UT',
  'UTE', 'UTI', 'UZ', 'UZE', 'UZI', 'VEN', 'VENE', 'VENI', 'VENT', 'VER', 'ZET', 'ZETA', 'ZETE',
  'ZETI', 'ZETU', 'ZEV', 'ZIN', 'ZINE', 'ZINI', 'ZIR', 'ZIRE', 'ZIRI', 'ZIT', 'ZITE', 'ZITI',
  'ZIV', 'ZIVE', 'ZIVI', 'ZIVU', 'ZNA', 'ZRE', 'ZRI', 'ZUB', 'ZUR', 'ZURE', 'ZURI', 'ZUT',
  'ZUTE', 'ZUTI',

  // 7) PROGRAMERKA (A, A, E, G, K, M, O, P, R, R, R)
  'PROGRAM', 'PROGRAMER', 'RAM', 'RAMA', 'RAME', 'RAMO', 'GAMA', 'GAME', 'MERA', 'MERE', 'MERO',
  'KORA', 'KORE', 'KORO', 'ROK', 'ROKA', 'ROKE', 'ROKO', 'AKO', 'AGAR', 'AGOR', 'AGORA', 'AMOR',
  'AMORA', 'ARA', 'ARAK', 'ARE', 'ARGA', 'ARGO', 'ARK', 'ARKA', 'ARKO', 'ARM', 'ARMA', 'ARME',
  'ARMO', 'AROM', 'AROMA', 'EKO', 'EMA', 'EP', 'EPA', 'ERA', 'ERE', 'ERG', 'ERGA', 'ERO', 'GAG',
  'GAGA', 'GAM', 'GAR', 'GARA', 'GARE', 'GARO', 'GEA', 'GEM', 'GEMA', 'GER', 'GERA', 'GO', 'GOM',
  'GOR', 'GORA', 'GORE', 'GORO', 'GRAM', 'GRAMA', 'GRK', 'GRKA', 'GRM', 'GRMA', 'GRO', 'GROK',
  'GROM', 'GROMA', 'KAM', 'KAMA', 'KAME', 'KAMO', 'KAO', 'KAP', 'KAPA', 'KAPE', 'KAPO', 'KAR',
  'KARA', 'KARE', 'KARO', 'KER', 'KERA', 'KERE', 'KERO', 'KO', 'KOG', 'KOGA', 'KOM', 'KOMA',
  'KOME', 'KOP', 'KOPA', 'KOPR', 'KOPRA', 'KOR', 'KORP', 'KRA', 'KRAG', 'KRAK', 'KRAM', 'KRAP',
  'KREM', 'KREMA', 'KREP', 'KROG', 'KROK', 'KROM', 'KROP', 'MAG', 'MAGA', 'MAGE', 'MAGO', 'MAK',
  'MAKA', 'MAKE', 'MAKO', 'MAM', 'MAMA', 'MAME', 'MAP', 'MAPA', 'MAPE', 'MAR', 'MARA', 'MARE',
  'MARK', 'MARKA', 'MARO', 'ME', 'MEG', 'MEGA', 'MEK', 'MEKA', 'MEKO', 'MER', 'MO', 'MOG', 'MOGA',
  'MOK', 'MOKA', 'MOKRA', 'MOKRO', 'MOP', 'MOR', 'MORA', 'MORE', 'MORK', 'MORKA', 'MORO', 'MRA',
  'MRAK', 'MRK', 'MRKA', 'MRKO', 'OG', 'OGA', 'OK', 'OKA', 'OKE', 'OKO', 'OKR', 'OKRA', 'OM',
  'OMA', 'OME', 'OP', 'OPA', 'OPAK', 'OPER', 'OPERA', 'OPR', 'OPRA', 'OR', 'ORA', 'ORAK', 'ORE',
  'ORG', 'ORGA', 'ORK', 'ORKA', 'ORM', 'ORMA', 'ORO', 'PAG', 'PAGA', 'PAK', 'PAKA', 'PAKE',
  'PAKO', 'PAM', 'PAMA', 'PAME', 'PAP', 'PAPA', 'PAR', 'PARA', 'PARE', 'PARK', 'PARKA', 'PARO',
  'PE', 'PEG', 'PEGA', 'PEK', 'PEKA', 'PEKO', 'PER', 'PERA', 'PERE', 'PERK', 'PERO', 'PO', 'POG',
  'POK', 'POKA', 'POM', 'POMA', 'POP', 'POPA', 'POR', 'PORA', 'PORE', 'PORO', 'PRA', 'PRAG',
  'PRAGA', 'PRE', 'PREK', 'PREKA', 'PREKO', 'PREM', 'PREMA', 'PRO', 'PROG', 'PROM', 'RAG', 'RAGA',
  'RAGE', 'RAGO', 'RAK', 'RAKA', 'RAKE', 'RAKO', 'RAP', 'RAPA', 'RAPE', 'RAPO', 'REG', 'REGA',
  'REK', 'REKA', 'REKO', 'REM', 'REMA', 'REP', 'REPA', 'REPE', 'REPO', 'RO', 'ROG', 'ROGA',
  'ROGE', 'ROGO', 'ROM', 'ROMA', 'ROME', 'ROP', 'ROPA',

  // 8) KALKULATORI (A, A, I, K, K, L, L, O, R, T, U)
  'KALKULATOR', 'AKO', 'AKT', 'AKTA', 'AKTI', 'ALA', 'ALAT', 'ALATI', 'ALI', 'ALKA', 'ALKI',
  'ALO', 'ALT', 'ALTA', 'ALTI', 'ARA', 'ARAK', 'ARI', 'ARK', 'ARKA', 'ARKI', 'ART', 'ARTA', 'AT',
  'ATA', 'ATI', 'ATOL', 'AULA', 'AUT', 'AUTA', 'AUTI', 'IKA', 'IKAR', 'IKO', 'IKRA', 'ILA', 'ILO',
  'IRA', 'IRAK', 'ITA', 'ITAK', 'ITO', 'KAI', 'KAK', 'KAKA', 'KAKO', 'KAL', 'KALA', 'KALI',
  'KALO', 'KALU', 'KAO', 'KAR', 'KARA', 'KARI', 'KARO', 'KART', 'KARTA', 'KAT', 'KATA', 'KATI',
  'KATO', 'KIL', 'KILA', 'KILI', 'KILO', 'KIR', 'KIRA', 'KIRI', 'KIT', 'KITA', 'KITI', 'KITO',
  'KLAK', 'KLAT', 'KLATI', 'KLIK', 'KLUK', 'KO', 'KOK', 'KOKA', 'KOKI', 'KOL', 'KOLA', 'KOLI',
  'KOLO', 'KOR', 'KORA', 'KORI', 'KOT', 'KOTA', 'KOTI', 'KRAK', 'KRAL', 'KRAO', 'KRAT', 'KRATI',
  'KRIL', 'KRILO', 'KRIO', 'KRIT', 'KRITA', 'KROK', 'KROT', 'KRUT', 'KRUTA', 'KRUTI', 'KRUTO',
  'KUK', 'KUKA', 'KUKI', 'KUL', 'KULA', 'KULI', 'KULO', 'KULT', 'KULTA', 'KULTI', 'KURA', 'KURI',
  'KURT', 'KUT', 'KUTA', 'KUTI', 'LAIK', 'LAK', 'LAKA', 'LAKI', 'LAKO', 'LALA', 'LALI', 'LALO',
  'LAR', 'LARA', 'LARI', 'LAT', 'LATA', 'LATI', 'LAUTA', 'LIK', 'LIKA', 'LIKI', 'LIKO', 'LIL',
  'LILA', 'LILI', 'LILO', 'LIR', 'LIRA', 'LIRI', 'LIT', 'LITA', 'LITI', 'LITO', 'LOK', 'LOKA',
  'LOKI', 'LOL', 'LOLA', 'LOLI', 'LOR', 'LORA', 'LORI', 'LOT', 'LOTA', 'LOTI', 'LUK', 'LUKA',
  'LUKI', 'LUL', 'LULA', 'LULI', 'LUT', 'LUTA', 'LUTI', 'OKA', 'OKI', 'OKO', 'OKRA', 'OKT',
  'OKTA', 'OLA', 'OLI', 'OLU', 'ORA', 'ORAT', 'ORATI', 'ORI', 'ORK', 'ORKA', 'ORT', 'OTA', 'OTI',
  'OTK', 'OTKA', 'RAK', 'RAKA', 'RAKI', 'RAL', 'RALA', 'RALO', 'RAT', 'RATA', 'RATI', 'RATO',
  'RIK', 'RIKA', 'RIL', 'RILA', 'RILO', 'RIT', 'RITA', 'RITI', 'RITO', 'ROK', 'ROKA', 'ROKI',
  'ROL', 'ROLA', 'ROLI', 'ROT', 'ROTA', 'ROTI', 'RUK', 'RUKA', 'RUKI', 'RUL', 'RULA', 'RULI',
  'RUT', 'RUTA', 'RUTI', 'TAK', 'TAKA', 'TAKI', 'TAKO', 'TAKT', 'TAL', 'TALA', 'TALI', 'TALO',
  'TAR', 'TARA', 'TARI', 'TARO', 'TAT', 'TATA', 'TATI', 'TATO', 'TIK', 'TIKA', 'TIKI', 'TIKO',
  'TIL', 'TILA', 'TILI', 'TILO', 'TIR', 'TIRA', 'TIRI', 'TIRO', 'TKO', 'TOK', 'TOKA', 'TOKI',
  'TOL', 'TOLA', 'TOLI', 'TOR', 'TORA', 'TORI', 'TRK', 'TRKA', 'TRKI', 'TUK', 'TUKA', 'TUL',
  'TULA', 'TULI', 'TUR', 'TURA', 'TURI', 'TURO', 'TUT', 'TUTA', 'TUTI', 'ULA', 'ULI', 'URA',
  'URI', 'UTA', 'UTI',

  // 9) MATEMATICAR (A, A, A, C, E, I, M, M, R, T, T)
  'MATEMATIKA', 'MATICA', 'MATICE', 'MATICI', 'AKTOR', 'AMAT', 'AMATER', 'ARA', 'ARAC', 'ARE',
  'ARI', 'ARM', 'ARMA', 'ARME', 'ARMI', 'ART', 'ARTA', 'ARTE', 'ATA', 'ATE', 'ATI', 'CAR', 'CARA',
  'CARE', 'CARI', 'CAT', 'CATA', 'CATE', 'CATI', 'CEM', 'CER', 'CERA', 'CERE', 'CERI', 'CET',
  'CETA', 'CETE', 'CETI', 'CIM', 'CIMA', 'CIME', 'CIR', 'CIRA', 'CIRE', 'CIRI', 'CIT', 'CITA',
  'CITAT', 'CITE', 'CITI', 'EMA', 'ERA', 'ERE', 'ERI', 'ETA', 'ETE', 'ETI', 'ICA', 'ICE', 'ICI',
  'IMA', 'IMAM', 'IMAT', 'IMATI', 'IME', 'ITA', 'ITE', 'ITI', 'MAC', 'MACA', 'MACE', 'MACI',
  'MAM', 'MAMA', 'MAME', 'MAMI', 'MAR', 'MARA', 'MARE', 'MARI', 'MART', 'MARTA', 'MARTE', 'MAT',
  'MATA', 'MATE', 'MATI', 'MEC', 'MECA', 'MECE', 'MECI', 'MEM', 'MEMA', 'MER', 'MERA', 'MERE',
  'MERI', 'MET', 'META', 'METAR', 'METE', 'METI', 'MIC', 'MICA', 'MICE', 'MICI', 'MIM', 'MIMA',
  'MIME', 'MIMI', 'MIR', 'MIRA', 'MIRE', 'MIRI', 'MIT', 'MITA', 'MITE', 'MITI', 'MRAC', 'RAC',
  'RACA', 'RACE', 'RACI', 'RAM', 'RAMA', 'RAME', 'RAMI', 'RAT', 'RATA', 'RATE', 'RATI', 'REC',
  'RECA', 'RECE', 'RECI', 'REM', 'REMA', 'REME', 'REMI', 'RET', 'RETA', 'RETE', 'RETI', 'RIC',
  'RICA', 'RICE', 'RICI', 'RIM', 'RIMA', 'RIME', 'RIMI', 'RIT', 'RITA', 'RITE', 'RITI', 'TAC',
  'TACA', 'TACE', 'TACI', 'TAKT', 'TAM', 'TAMA', 'TAME', 'TAMI', 'TAR', 'TARA', 'TARE', 'TARI',
  'TAT', 'TATA', 'TATE', 'TATI', 'TEC', 'TECA', 'TECE', 'TECI', 'TEM', 'TEMA', 'TEME', 'TEMI',
  'TER', 'TERA', 'TERE', 'TERI', 'TET', 'TETA', 'TETE', 'TETI', 'TIC', 'TICA', 'TICE', 'TICI',
  'TIM', 'TIMA', 'TIME', 'TIMI', 'TIR', 'TIRA', 'TIRE', 'TIRI', 'TIT', 'TITA', 'TITE', 'TITI',
  'TRAC', 'TRAM', 'TREM', 'TRM', 'TRMA', 'TRME', 'TRT', 'TRTA',

  // 10) RESTORANIMA (A, A, E, I, M, N, O, R, R, S, T)
  'RESTORAN', 'RESTORANI', 'RESTORANOM', 'RESTORANA', 'ARENA', 'ARENE', 'ARENI', 'AROMA', 'AROME',
  'AROMI', 'AS', 'ASA', 'AT', 'ATA', 'ATE', 'ATI', 'ATOM', 'ATOMI', 'ATON', 'IMA', 'IMAN', 'IMAT',
  'IMATI', 'IME', 'IMO', 'INA', 'INE', 'INI', 'INO', 'IRA', 'IRAN', 'IRE', 'IRI', 'ISTA', 'ISTE',
  'ISTI', 'ISTO', 'ITA', 'ITE', 'ITI', 'ITO', 'MAN', 'MANA', 'MANE', 'MANI', 'MANO', 'MAR', 'MARA',
  'MARE', 'MARI', 'MARIN', 'MARO', 'MARS', 'MART', 'MARTA', 'MAS', 'MASA', 'MASE', 'MASI', 'MAST',
  'MASTI', 'MAT', 'MATA', 'MATE', 'MATI', 'MATO', 'MEN', 'MENA', 'MENE', 'MENI', 'MER', 'MERA',
  'MERE', 'MERI', 'MERO', 'MES', 'MESA', 'MESI', 'MESO', 'MET', 'META', 'METAR', 'METE', 'METI',
  'MIN', 'MINA', 'MINE', 'MINI', 'MINO', 'MIR', 'MIRA', 'MIRAN', 'MIRE', 'MIRI', 'MIRO', 'MIS',
  'MISA', 'MISE', 'MISI', 'MISO', 'MIT', 'MITA', 'MITE', 'MITI', 'MITO', 'MON', 'MONA', 'MONE',
  'MONI', 'MOR', 'MORA', 'MORAN', 'MORAT', 'MORATI', 'MORE', 'MORI', 'MORO', 'MOST', 'MOSTA',
  'MOSTI', 'MOT', 'MOTA', 'MOTE', 'MOTI', 'MOTO', 'MRAS', 'MRAT', 'MRE', 'MRS', 'MRSA', 'MRSI',
  'NAM', 'NAMA', 'NAME', 'NAMI', 'NAN', 'NANA', 'NANE', 'NANI', 'NAR', 'NARA', 'NARE', 'NARI',
  'NARO', 'NAS', 'NASA', 'NASE', 'NASI', 'NASO', 'NAT', 'NATA', 'NATE', 'NATI', 'NATO', 'NEM',
  'NEMA', 'NEME', 'NEMI', 'NEMO', 'NER', 'NERA', 'NERE', 'NERI', 'NES', 'NESA', 'NESE', 'NESI',
  'NET', 'NETA', 'NETE', 'NETI', 'NETO', 'NIM', 'NIMA', 'NIME', 'NIS', 'NISA', 'NISE', 'NISI',
  'NIT', 'NITA', 'NITE', 'NITI', 'NITO', 'NOM', 'NOMA', 'NOME', 'NOMI', 'NOR', 'NORA', 'NORE',
  'NORI', 'NORM', 'NORMA', 'NORME', 'NORMI', 'NOS', 'NOSA', 'NOSE', 'NOSI', 'NOT', 'NOTA', 'NOTE',
  'NOTI', 'NOTO', 'OM', 'OMA', 'OME', 'OMI', 'OMO', 'ON', 'ONA', 'ONE', 'ONI', 'ONO', 'ORA',
  'ORAN', 'ORAT', 'ORATI', 'ORE', 'ORI', 'ORMA', 'ORO', 'OSA', 'OSE', 'OSI', 'OSO', 'OSTA', 'OSTI',
  'RAM', 'RAMA', 'RAME', 'RAMI', 'RAMO', 'RAN', 'RANA', 'RANE', 'RANI', 'RANO', 'RAS', 'RASA',
  'RASE', 'RASI', 'RASO', 'RAST', 'RASTI', 'RAT', 'RATA', 'RATE', 'RATI', 'RATO', 'REM', 'REMA',
  'REME', 'REMI', 'REN', 'RENA', 'RENE', 'RENI', 'RES', 'RESA', 'RESE', 'RESI', 'RESO', 'REST',
  'RESTA', 'RET', 'RETA', 'RETE', 'RETI', 'RETO', 'RIM', 'RIMA', 'RIME', 'RIMI', 'RIMO', 'RIN',
  'RINA', 'RINE', 'RINI', 'RINO', 'RIO', 'RIS', 'RISA', 'RISE', 'RISI', 'RISO', 'RIT', 'RITA',
  'RITE', 'RITI', 'RITO', 'ROM', 'ROMA', 'ROMAN', 'ROMANI', 'ROME', 'ROMI', 'RON', 'RONA', 'RONE',
  'RONI', 'ROS', 'ROSA', 'ROSE', 'ROSI', 'ROSO', 'ROST', 'ROT', 'ROTA', 'ROTE', 'ROTI', 'ROTO',
  'SAM', 'SAMA', 'SAME', 'SAMI', 'SAMO', 'SAN', 'SANA', 'SANE', 'SANI', 'SANO', 'SAR', 'SARA',
  'SARE', 'SARI', 'SARO', 'SAT', 'SATA', 'SATE', 'SATI', 'SATO', 'SEM', 'SEMA', 'SEME', 'SEMI',
  'SEN', 'SENA', 'SENE', 'SENI', 'SENO', 'SER', 'SERA', 'SERE', 'SERI', 'SERO', 'SET', 'SETA',
  'SETE', 'SETI', 'SETO', 'SIM', 'SIMA', 'SIME', 'SIMO', 'SIN', 'SINA', 'SINE', 'SINI', 'SINO',
  'SIR', 'SIRA', 'SIRE', 'SIRI', 'SIRO', 'SISA', 'SISE', 'SISI', 'SIT', 'SITA', 'SITE', 'SITI',
  'SITO', 'SMET', 'SNA', 'SNE', 'SNI', 'SOM', 'SOMA', 'SOME', 'SOMI', 'SON', 'SONA', 'SONE',
  'SONI', 'SOR', 'SORA', 'SORE', 'SORI', 'SORT', 'SORTA', 'SORTE', 'SORTI', 'SOS', 'SOTA', 'SOTE',
  'SOTI', 'SRAM', 'SRAN', 'SRNA', 'SRNE', 'SRNI', 'STA', 'STAN', 'STANA', 'STANE', 'STANI',
  'STANO', 'STAR', 'STARA', 'STARE', 'STARI', 'STARO', 'STAT', 'STATI', 'STEN', 'STENA', 'STENE',
  'STENI', 'STIR', 'STO', 'STOA', 'STON', 'STRAN', 'STRANA', 'STRANE', 'STRANI', 'STRM', 'STRMA',
  'STRME', 'STRMI', 'STRMO', 'TAM', 'TAMA', 'TAME', 'TAMI', 'TAMO', 'TAN', 'TANA', 'TANE', 'TANI',
  'TAR', 'TARA', 'TARE', 'TARI', 'TARO', 'TEM', 'TEMA', 'TEME', 'TEMI', 'TEMO', 'TEN', 'TENA',
  'TENE', 'TENI', 'TER', 'TERA', 'TERE', 'TERI', 'TERO', 'TES', 'TESA', 'TESE', 'TESI', 'TESO',
  'TIM', 'TIMA', 'TIME', 'TIMI', 'TIMO', 'TIN', 'TINA', 'TINE', 'TINI', 'TINO', 'TIR', 'TIRA',
  'TIRE', 'TIRI', 'TIRO', 'TIS', 'TISA', 'TISE', 'TISI', 'TISO', 'TOM', 'TOMA', 'TOME', 'TOMI',
  'TOMO', 'TON', 'TONA', 'TONE', 'TONI', 'TONO', 'TOR', 'TORA', 'TORE', 'TORI', 'TORO', 'TOS',
  'TOSA', 'TOSE', 'TOSI', 'TRAM', 'TRAS', 'TRASA', 'TREM', 'TREN', 'TRES', 'TRIO', 'TRN', 'TRNA',
  'TRNE', 'TRNI', 'TROM', 'TRON', 'TROSA', 'MARAT', 'STORN', 'ROSTA', 'SMOTR', 'MOSTAR', 'SONAR',
  'NORMA', 'MATOR', 'MATORA', 'MATORI', 'MATORO', 'RATOM', 'SATOR', 'MONTA', 'TRONA', 'STRAN',
];

const VALID_WORD_SET = new Set<string>(VALID_WORDS_RAW.map((w) => normalizeSerbianWord(w)));

export function isValidSlagalicaWord(rawWord: string, rack: string[], targetWord: string): {
  valid: boolean;
  reason?: string;
  normalized: string;
} {
  const normalized = normalizeSerbianWord(rawWord);
  if (normalized.length < 2) {
    return { valid: false, reason: 'Unesi bar 2 slova', normalized };
  }
  const rackCheck = canFormFromRack(normalized, rack);
  if (!rackCheck.ok) {
    return {
      valid: false,
      reason: rackCheck.missing ? `Slovo „${rackCheck.missing}” nije ponuđeno` : 'Nedostaju slova',
      normalized,
    };
  }
  const targetNorm = normalizeSerbianWord(targetWord);
  if (normalized === targetNorm || VALID_WORD_SET.has(normalized)) {
    return { valid: true, normalized };
  }
  // Strictly reject gibberish / non-dictionary combinations!
  return { valid: false, reason: 'Reč nije u rečniku srpskog jezika', normalized };
}

/** Safe recursive-descent arithmetic expression evaluator (no eval/Function!) supporting + - * / ( ) */
export function safeEvalExpression(
  expr: string,
  availableNumbers: number[],
): { ok: boolean; value?: number; error?: string } {
  const cleaned = expr.replace(/\s+/g, '').replace(/×/g, '*').replace(/÷/g, '/').replace(/:/g, '/');
  if (!cleaned) return { ok: false, error: 'Unesi izraz' };
  if (/[^0-9+\-*/()]/.test(cleaned)) return { ok: false, error: 'Nedozvoljen znak' };

  const numberTokens = cleaned.match(/\d+/g) ?? [];
  if (numberTokens.length === 0) return { ok: false, error: 'Dodaj brojeve' };

  const poolCounts: Record<number, number> = {};
  for (const n of availableNumbers) {
    poolCounts[n] = (poolCounts[n] ?? 0) + 1;
  }
  for (const tok of numberTokens) {
    const val = Number(tok);
    if (!poolCounts[val]) {
      return { ok: false, error: `Broj ${val} nije dostupan` };
    }
    poolCounts[val] -= 1;
  }

  let pos = 0;
  let divByZero = false;

  function peek(): string {
    return cleaned[pos] ?? '';
  }

  function parseExpression(): number {
    let val = parseTerm();
    while (peek() === '+' || peek() === '-') {
      const op = cleaned[pos++];
      const right = parseTerm();
      val = op === '+' ? val + right : val - right;
    }
    return val;
  }

  function parseTerm(): number {
    let val = parseFactor();
    while (peek() === '*' || peek() === '/') {
      const op = cleaned[pos++];
      const right = parseFactor();
      if (op === '/') {
        if (Math.abs(right) < 1e-9) {
          divByZero = true;
          return NaN;
        }
        val = val / right;
      } else {
        val = val * right;
      }
    }
    return val;
  }

  function parseFactor(): number {
    if (peek() === '(') {
      pos++;
      const val = parseExpression();
      if (peek() !== ')') return NaN;
      pos++;
      return val;
    }
    const start = pos;
    while (pos < cleaned.length && /[0-9]/.test(cleaned[pos])) {
      pos++;
    }
    if (pos === start) return NaN;
    return Number(cleaned.slice(start, pos));
  }

  const result = parseExpression();
  if (divByZero) return { ok: false, error: 'Deljenje nulom' };
  if (pos !== cleaned.length || !Number.isFinite(result)) {
    return { ok: false, error: 'Nepotpun izraz' };
  }
  return { ok: true, value: Math.round(result * 1000) / 1000 };
}

/** Standard Mastermind / Skočko feedback pegs: red = exact spot, yellow = right symbol wrong spot */
export function evaluateSkocko(
  guess: SkockoSymbolId[],
  secret: SkockoSymbolId[],
): { exact: number; misplaced: number } {
  let exact = 0;
  const remainingSecret: Record<string, number> = {};
  const remainingGuess: Record<string, number> = {};

  for (let i = 0; i < 4; i++) {
    if (guess[i] === secret[i]) {
      exact += 1;
    } else {
      remainingSecret[secret[i]] = (remainingSecret[secret[i]] ?? 0) + 1;
      remainingGuess[guess[i]] = (remainingGuess[guess[i]] ?? 0) + 1;
    }
  }

  let misplaced = 0;
  for (const sym of Object.keys(remainingGuess)) {
    misplaced += Math.min(remainingGuess[sym] ?? 0, remainingSecret[sym] ?? 0);
  }
  return { exact, misplaced };
}
