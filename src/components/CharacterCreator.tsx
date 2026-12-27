import { useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  Cat,
  Check,
  Cloud,
  KeyRound,
  Save,
  Scissors,
  Shirt,
  Shuffle,
  Smile,
  Sparkles,
  Volume2,
  VolumeX,
  Wand2,
  X,
} from 'lucide-react';
import { NAME_SUGGESTIONS } from './IntroScreen';
import {
  AccessoryId,
  BAG_COLORS,
  BAG_STYLES,
  BLUSH_STYLES,
  BOOT_DETAILS,
  BOOT_STYLES_KNEE,
  BOOT_STYLES_OVERKNEE,
  BOOT_STYLES_SHORT,
  BOTTOM_COLORS,
  BROW_STYLES,
  CAT_ACCESSORIES,
  CAT_BREEDS,
  CAT_EYE_COLORS,
  CAT_MOODS,
  CAT_NAME_SUGGESTIONS,
  CAT_SIZES,
  CAT_SPECIES,
  CharacterConfig,
  DRESS_STYLES,
  EYE_COLORS,
  EYE_STYLES,
  FACE_SHAPES,
  GLASSES_OPTIONS,
  HAIR_COLORS,
  HAIR_DENSITIES,
  HAIR_HIGHLIGHTS,
  HAIR_STYLES,
  HEAD_POSES,
  JEWELRY_OPTIONS,
  LIP_COLORS,
  LIP_STYLES,
  MAKEUP_STYLES,
  OTHER_SHOE_STYLES,
  PANTS_STYLES,
  READY_LOOK_PRESETS,
  ReadyLookPreset,
  SHOE_COLORS,
  SKIN_TONES,
  SKIRT_STYLES,
  TATTOO_OPTIONS,
  TIGHTS_STYLES,
  TOP_COLORS,
  TOP_STYLES,
  TattooId,
  isBootShoe,
  isDressTop,
  isGlassesAccessory,
  randomizeCharacter,
} from '../data/characterData';
import { SimsAvatarSvg, SimsCatSvg } from './SimsAvatarSvg';
import { playSelectSound } from '../utils/sound';

type TabId = 'hair' | 'face' | 'tattoos' | 'outfit' | 'presets' | 'cat';

interface CharacterCreatorProps {
  savedConfig: CharacterConfig;
  playerName: string;
  playerNumber: string;
  muted: boolean;
  onSaveLook: (cfg: CharacterConfig) => void;
  onBack: () => void;
  onContinue: () => void;
  onToggleMute: () => void;
  onOpenCreator: () => void;
}

const TABS: { id: TabId; label: string; icon: typeof Scissors }[] = [
  { id: 'hair', label: 'Kosa', icon: Scissors },
  { id: 'face', label: 'Lice', icon: Smile },
  { id: 'tattoos', label: 'Tetovaže', icon: Sparkles },
  { id: 'outfit', label: 'Odeća', icon: Shirt },
  { id: 'presets', label: 'Stilovi', icon: Wand2 },
  { id: 'cat', label: 'Mačka', icon: Cat },
];

const ROOM_BG_URL = '/src/assets/images/sims_room_clean_wall_1798037482980.jpg';
const WALL_PHOTO_URL = '/assets/aistudio/62A3A100-AD26-4317-8053-776787FE4B6E_dfa3c174.png';

export function CharacterCreator({
  savedConfig,
  playerName,
  playerNumber,
  muted,
  onSaveLook,
  onBack,
  onContinue,
  onToggleMute,
  onOpenCreator,
}: CharacterCreatorProps) {
  const [activeTab, setActiveTab] = useState<TabId>('hair');
  const [bgError, setBgError] = useState(false);
  const [cloudHovered, setCloudHovered] = useState(false);
  const [photoZoomed, setPhotoZoomed] = useState(false);
  const [draftConfig, setDraftConfig] = useState<CharacterConfig>(savedConfig);
  const [justSaved, setJustSaved] = useState(false);
  const [lockOutfit, setLockOutfit] = useState(false);

  const config = draftConfig;
  const hasUnsavedChanges = JSON.stringify(draftConfig) !== JSON.stringify(savedConfig);

  const displayName = playerName.trim() || 'Tvoj lik';
  const isSuggestedName = NAME_SUGGESTIONS.some(
    (s) => s.trim().toLowerCase() === displayName.toLowerCase(),
  );
  const cloudMessage = isSuggestedName
    ? 'pametna devojcica lepo imee'
    : 'pff i nije neko ime moje ponude bolje';

  function update<K extends keyof CharacterConfig>(key: K, value: CharacterConfig[K]) {
    setDraftConfig((prev) => ({ ...prev, [key]: value }));
    if (justSaved) setJustSaved(false);
    playSelectSound(muted);
  }

  function toggleAccessory(id: AccessoryId) {
    const exists = config.accessories.includes(id);
    const next = exists
      ? config.accessories.filter((item) => item !== id)
      : [
          ...config.accessories.filter((item) => {
            if (isGlassesAccessory(id) && isGlassesAccessory(item)) return false;
            return true;
          }),
          id,
        ];
    update('accessories', next);
  }

  function clearGlasses() {
    update(
      'accessories',
      config.accessories.filter((item) => !isGlassesAccessory(item)),
    );
  }

  function toggleTattoo(id: TattooId) {
    const exists = config.tattoos.includes(id);
    const next = exists ? config.tattoos.filter((t) => t !== id) : [...config.tattoos, id];
    update('tattoos', next);
  }

  function handleRandomize() {
    setDraftConfig((prev) => randomizeCharacter(prev, lockOutfit));
    if (justSaved) setJustSaved(false);
    playSelectSound(muted);
  }

  function handleSaveLook() {
    onSaveLook(draftConfig);
    setJustSaved(true);
  }

  function applyOutfitOnly(preset: ReadyLookPreset) {
    setDraftConfig((prev) => ({
      ...prev,
      ...preset.outfit,
    }));
    if (justSaved) setJustSaved(false);
    playSelectSound(muted);
  }

  function applyFullPreset(preset: ReadyLookPreset) {
    setDraftConfig((prev) => ({
      ...prev,
      ...preset.look,
      ...(lockOutfit ? {} : preset.outfit),
    }));
    if (justSaved) setJustSaved(false);
    playSelectSound(muted);
  }

  function isPresetOutfitMatch(preset: ReadyLookPreset): boolean {
    const entries = Object.entries(preset.outfit) as [keyof CharacterConfig, CharacterConfig[keyof CharacterConfig]][];
    return entries.every(([k, v]) => {
      const cur = config[k];
      if (typeof cur === 'string' && typeof v === 'string') {
        return cur.toLowerCase() === v.toLowerCase();
      }
      return cur === v;
    });
  }

  function isPresetFullMatch(preset: ReadyLookPreset): boolean {
    if (!isPresetOutfitMatch(preset)) return false;
    const entries = Object.entries(preset.look) as [keyof CharacterConfig, CharacterConfig[keyof CharacterConfig]][];
    return entries.every(([k, v]) => {
      const cur = config[k];
      if (Array.isArray(cur) && Array.isArray(v)) {
        const curArr = cur as readonly string[];
        const vArr = v as readonly string[];
        return curArr.length === vArr.length && vArr.every((item) => curArr.includes(item));
      }
      if (typeof cur === 'string' && typeof v === 'string') {
        return cur.toLowerCase() === v.toLowerCase();
      }
      return cur === v;
    });
  }

  return (
    <div className="relative min-h-screen w-full overflow-hidden bg-[#2C2017] text-[#F7F3EE] flex flex-col">
      {/* Bedroom & open wooden wardrobe backdrop + pixel-locked wall photo frame */}
      <div className="pointer-events-none fixed inset-0 overflow-hidden z-0">
        {!bgError ? (
          <div className="relative w-[max(100vw,177.78vh)] h-[max(56.25vw,100vh)] top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2">
            <img
              src={ROOM_BG_URL}
              alt="Udobna soba sa otvorenim drvenim ormanom"
              referrerPolicy="no-referrer"
              onError={() => setBgError(true)}
              className="w-full h-full object-cover select-none"
            />

            {/* Framed couple photo hanging cleanly where the macramé used to be (zero overlap with wardrobe) */}
            <div
              className="absolute flex flex-col items-center pointer-events-auto"
              style={{ left: '51.6%', top: '19.5%', width: '10.4%' }}
            >
              {/* Brass hanging nail & subtle cord */}
              <div
                aria-hidden="true"
                className="relative w-[56%] h-[14px] -mb-[4px] flex items-start justify-center pointer-events-none"
              >
                <span className="w-[7px] h-[7px] rounded-full bg-gradient-to-br from-[#FDE68A] to-[#92622B] border border-[#4A2F13] shadow-sm z-10" />
                <svg viewBox="0 0 80 18" className="absolute top-[2px] left-0 w-full h-full overflow-visible">
                  <path d="M40 1 L10 17 M40 1 L70 17" stroke="#5C4026" strokeWidth="1.4" opacity="0.78" />
                </svg>
              </div>

              <button
                type="button"
                onClick={() => setPhotoZoomed(true)}
                aria-label="Pogledaj uramljenu sliku na zidu"
                title="Klikni za uvećanje"
                className="group relative w-full p-[4px] sm:p-[6px] rounded-[3px] bg-gradient-to-br from-[#8B5E34] via-[#6B4423] to-[#4A2D16] shadow-[0_12px_24px_-6px_rgba(24,14,6,0.62),inset_0_1px_0_rgba(255,232,190,0.45),inset_0_-2px_4px_rgba(0,0,0,0.45)] border border-[#3B2310] cursor-pointer transition-transform duration-200 hover:scale-[1.04] focus:outline-none focus:ring-2 focus:ring-[#FDE047]"
              >
                <div className="p-[3px] sm:p-[5px] bg-[#F5EFE1] border border-[#C9A255] shadow-[inset_0_1px_3px_rgba(0,0,0,0.22)]">
                  <div className="relative aspect-[3/4] w-full overflow-hidden bg-[#E5DCC9]">
                    <img
                      src={WALL_PHOTO_URL}
                      alt="Uramljena slika na zidu"
                      referrerPolicy="no-referrer"
                      className="w-full h-full object-cover object-top transition-transform duration-300 group-hover:scale-[1.03]"
                    />
                    <div
                      aria-hidden="true"
                      className="pointer-events-none absolute inset-0 bg-gradient-to-tr from-transparent via-white/10 to-white/24"
                    />
                  </div>
                </div>
              </button>
            </div>
          </div>
        ) : (
          <div
            aria-hidden="true"
            className="absolute inset-0 bg-gradient-to-br from-[#5B4433] via-[#3D2D21] to-[#231912]"
          />
        )}
      </div>

      {/* Subtle warm scrim so text & panel remain crisply readable */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-gradient-to-r from-black/10 via-transparent to-[#14100D]/68 z-[1]"
      />

      {/* Minimal Top Bar */}
      <header className="relative z-20 w-full px-4 sm:px-7 pt-4 pb-2 flex items-center justify-between gap-4">
        <button
          type="button"
          onClick={onBack}
          className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-medium text-[#F7F3EE] bg-[#1E1712]/78 hover:bg-[#2A2018]/90 border border-[#E8D5BC]/25 rounded-lg backdrop-blur-md cursor-pointer transition-colors whitespace-nowrap shrink-0"
        >
          <ArrowLeft className="w-4 h-4" />
          Nazad
        </button>

        <div className="flex items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={onOpenCreator}
            aria-label="Ključić"
            title="Ključić"
            className="inline-flex items-center justify-center p-2 text-[#E8D5BC] hover:text-[#FACC15] bg-[#1E1712]/78 hover:bg-[#2A2018]/90 border border-[#E8D5BC]/25 rounded-lg backdrop-blur-md cursor-pointer transition-colors"
          >
            <KeyRound className="w-4 h-4" />
          </button>

          <button
            type="button"
            onClick={onToggleMute}
            aria-label={muted ? 'Uključi zvuk' : 'Isključi zvuk'}
            className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-medium text-[#F7F3EE] bg-[#1E1712]/78 hover:bg-[#2A2018]/90 border border-[#E8D5BC]/25 rounded-lg backdrop-blur-md cursor-pointer transition-colors whitespace-nowrap shrink-0"
          >
            {muted ? (
              <VolumeX className="w-4 h-4 text-[#CBBBA6]" />
            ) : (
              <Volume2 className="w-4 h-4 text-[#FACC15]" />
            )}
            <span className="hidden sm:inline">{muted ? 'Zvuk isklj.' : 'Zvuk uklj.'}</span>
          </button>
        </div>
      </header>

      {/* Main CAS Layout: Room Stage (left) + Wardrobe Panel (right) */}
      <main className="relative z-10 pointer-events-none flex-1 w-full max-w-[1440px] mx-auto px-4 sm:px-7 pb-5 pt-2 flex flex-col lg:flex-row items-stretch gap-5 lg:gap-8">
        {/* Left/Center Character Stage standing on the round rug in front of the wardrobe */}
        <section className="relative flex-1 min-h-[380px] sm:min-h-[460px] lg:min-h-0 flex flex-col items-center lg:items-start justify-end lg:pl-[12%] xl:pl-[15%] pb-2 sm:pb-6 lg:pb-10">
          {/* Quiet nameplate positioned cleanly above the left corner */}
          <div className="pointer-events-auto mb-auto self-start lg:-ml-[10%] mt-1 px-4 py-2.5 rounded-xl bg-[#1A1410]/80 backdrop-blur-md border border-[#E8D5BC]/22 relative z-30">
            <h1 className="font-display text-2xl sm:text-3xl font-bold text-[#FFF7E8] leading-tight">
              Napravi svoj karakter
            </h1>
            <div className="mt-1 flex items-center gap-2 flex-wrap">
              <span className="text-lg sm:text-xl font-extrabold text-[#F472B6] tracking-wide leading-none drop-shadow-[0_2px_10px_rgba(244,114,182,0.35)]">
                {displayName}
              </span>
              {playerNumber && (
                <span className="text-xs font-mono font-semibold text-[#E4D1B8]/85">
                  #{playerNumber}
                </span>
              )}

              {/* Hoverable cloud comment bubble */}
              <div
                className="relative inline-flex items-center"
                onMouseEnter={() => setCloudHovered(true)}
                onMouseLeave={() => setCloudHovered(false)}
              >
                <button
                  type="button"
                  onFocus={() => setCloudHovered(true)}
                  onBlur={() => setCloudHovered(false)}
                  onClick={() => setCloudHovered((prev) => !prev)}
                  aria-label="Oblačić sa komentarom"
                  className="inline-flex items-center justify-center w-8 h-7 rounded-full bg-[#F472B6]/20 hover:bg-[#F472B6]/35 border border-[#F472B6]/55 text-[#FBCFE8] cursor-pointer transition-all hover:scale-105"
                >
                  <Cloud className="w-4 h-4 fill-[#F472B6]/30" />
                </button>

                {cloudHovered && (
                  <div
                    role="tooltip"
                    className="absolute left-0 top-full mt-2 z-50 w-max max-w-[260px] px-3.5 py-2.5 rounded-2xl bg-[#FFF5FA] text-[#4A1230] border-2 border-[#F472B6] shadow-[0_14px_30px_-8px_rgba(0,0,0,0.6)] text-xs sm:text-sm font-bold leading-snug"
                  >
                    <span
                      aria-hidden="true"
                      className="absolute -top-2 left-3 w-3 h-3 rotate-45 bg-[#FFF5FA] border-l-2 border-t-2 border-[#F472B6]"
                    />
                    {cloudMessage}
                  </div>
                )}
              </div>
            </div>
          </div>

          {/* Character + Cat Duo standing naturally on the rug */}
          <div className="pointer-events-auto flex items-end justify-center gap-0 sm:gap-2 mt-4">
            <div className="sims-breathe relative z-10">
              <SimsAvatarSvg
                config={config}
                className="h-[310px] sm:h-[420px] lg:h-[520px] xl:h-[560px] w-auto drop-shadow-[0_18px_28px_rgba(24,14,8,0.42)]"
              />
            </div>

            {config.catEnabled && (
              <div className="relative z-10 -ml-4 sm:-ml-6 mb-2 sm:mb-3 flex flex-col items-center">
                {config.catName.trim() && (
                  <div className="mb-1">
                    <span className="inline-block text-[11px] sm:text-xs font-bold tracking-wide text-[#FFF7E8] bg-[#1A1410]/88 px-2.5 py-0.5 rounded-full border border-[#FACC15]/55 shadow-md whitespace-nowrap">
                      {config.catName.trim()}
                    </span>
                  </div>
                )}
                <SimsCatSvg
                  config={config}
                  className="h-[96px] sm:h-[126px] lg:h-[148px] w-auto drop-shadow-[0_12px_20px_rgba(24,14,8,0.4)]"
                />
              </div>
            )}
          </div>
        </section>

        {/* Right-Side Sims Wardrobe Customization Panel */}
        <aside className="pointer-events-auto w-full lg:w-[410px] xl:w-[430px] shrink-0 flex flex-col rounded-2xl bg-[#181310]/88 backdrop-blur-lg border border-[#E8D5BC]/22 shadow-[0_24px_60px_-16px_rgba(0,0,0,0.75)] overflow-hidden lg:max-h-[calc(100vh-100px)]">
          {/* Category Tabs */}
          <nav
            aria-label="Kategorije izgleda"
            className="grid grid-cols-6 border-b border-[#E8D5BC]/14 bg-[#120E0B]/55"
          >
            {TABS.map((tab) => {
              const Icon = tab.icon;
              const active = activeTab === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => {
                    setActiveTab(tab.id);
                    playSelectSound(muted);
                  }}
                  className={`relative flex flex-col items-center justify-center gap-1 py-3 px-0.5 text-[10px] sm:text-[11px] font-semibold transition-colors cursor-pointer whitespace-nowrap ${
                    active ? 'text-[#FDE047]' : 'text-[#CBBBA6] hover:text-[#FFF7E8]'
                  }`}
                >
                  <Icon className="w-4 h-4 shrink-0" />
                  <span>{tab.label}</span>
                  {active && (
                    <span className="absolute bottom-0 inset-x-1.5 h-[2px] bg-[#FACC15] rounded-full" />
                  )}
                </button>
              );
            })}
          </nav>

          {/* Scrollable Customization Controls */}
          <div className="flex-1 overflow-y-auto p-5 space-y-5">
            {activeTab === 'hair' && (
              <>
                <OptionSection title="Frizura (14 opcija)">
                  <div className="grid grid-cols-2 gap-2">
                    {HAIR_STYLES.map((style) => (
                      <ChoiceButton
                        key={style.id}
                        active={config.hairStyle === style.id}
                        onClick={() => update('hairStyle', style.id)}
                      >
                        {style.label}
                      </ChoiceButton>
                    ))}
                  </div>
                </OptionSection>

                <OptionSection title="Pramenovi (blajhovano)">
                  <div className="grid grid-cols-2 gap-2">
                    {HAIR_HIGHLIGHTS.map((item) => (
                      <ChoiceButton
                        key={item.id}
                        active={config.hairHighlights === item.id}
                        onClick={() => update('hairHighlights', item.id)}
                      >
                        {item.label}
                      </ChoiceButton>
                    ))}
                  </div>
                </OptionSection>

                <OptionSection title="Gustina kose">
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                    {HAIR_DENSITIES.map((item) => (
                      <ChoiceButton
                        key={item.id}
                        active={config.hairDensity === item.id}
                        onClick={() => update('hairDensity', item.id)}
                      >
                        {item.label}
                      </ChoiceButton>
                    ))}
                  </div>
                </OptionSection>

                <OptionSection title="Boja kose">
                  {/* Featured recommended pure jet black hair color */}
                  <button
                    type="button"
                    onClick={() => update('hairColor', '#080808')}
                    className={`w-full mb-3 p-3 rounded-xl border flex items-center justify-between gap-3 cursor-pointer transition-colors ${
                      config.hairColor.toLowerCase() === '#080808' ||
                      config.hairColor.toLowerCase() === '#0b0b0d'
                        ? 'bg-[#FACC15]/18 border-[#FACC15] text-[#FFF7E8]'
                        : 'bg-[#120E0B]/85 border-[#E8D5BC]/22 text-[#E4D1B8] hover:bg-[#2A2018]'
                    }`}
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      <span
                        className="w-8 h-8 rounded-full border-2 border-[#FDE047]/80 shrink-0 shadow-[inset_0_2px_6px_rgba(255,255,255,0.14)]"
                        style={{ backgroundColor: '#080808' }}
                      />
                      <div className="text-left min-w-0">
                        <div className="text-sm font-bold text-[#FFF7E8] leading-tight">
                          Skroz crna
                        </div>
                        <div className="text-xs font-semibold text-[#FDE047] mt-0.5">
                          ovo je najbolje
                        </div>
                      </div>
                    </div>
                  </button>

                  {/* Full labeled hair colors including Blajhana plavuša */}
                  <div className="grid grid-cols-2 gap-2">
                    {HAIR_COLORS.filter((c) => !c.recommended).map((color) => {
                      const active = config.hairColor.toLowerCase() === color.hex.toLowerCase();
                      return (
                        <button
                          key={color.id}
                          type="button"
                          onClick={() => update('hairColor', color.hex)}
                          className={`px-3 py-2.5 rounded-lg border flex items-center gap-2.5 text-left text-xs font-semibold cursor-pointer transition-colors ${
                            active
                              ? 'bg-[#FACC15]/18 border-[#FACC15] text-[#FFF7E8]'
                              : 'bg-[#251D17]/80 border-[#E8D5BC]/14 text-[#E4D1B8] hover:bg-[#31261E] hover:text-[#FFF7E8]'
                          }`}
                        >
                          <span
                            className="w-5 h-5 rounded-full border border-white/30 shrink-0"
                            style={{ backgroundColor: color.hex }}
                          />
                          <span className="truncate">{color.label}</span>
                        </button>
                      );
                    })}
                  </div>
                </OptionSection>
              </>
            )}

            {activeTab === 'face' && (
              <>
                <OptionSection title="Ten kože">
                  <SwatchGrid
                    items={SKIN_TONES}
                    selectedHex={config.skinTone}
                    onSelect={(hex) => update('skinTone', hex)}
                  />
                </OptionSection>

                <OptionSection title="Oblik lica">
                  <div className="grid grid-cols-3 gap-2">
                    {FACE_SHAPES.map((item) => (
                      <ChoiceButton
                        key={item.id}
                        active={config.faceShape === item.id}
                        onClick={() => update('faceShape', item.id)}
                      >
                        {item.label}
                      </ChoiceButton>
                    ))}
                  </div>
                </OptionSection>

                <OptionSection title="Oči">
                  <div className="grid grid-cols-2 gap-2 mb-3">
                    {EYE_STYLES.map((item) => (
                      <ChoiceButton
                        key={item.id}
                        active={config.eyeStyle === item.id}
                        onClick={() => update('eyeStyle', item.id)}
                      >
                        {item.label}
                      </ChoiceButton>
                    ))}
                  </div>
                  <SwatchGrid
                    items={EYE_COLORS}
                    selectedHex={config.eyeColor}
                    onSelect={(hex) => update('eyeColor', hex)}
                  />
                </OptionSection>

                <OptionSection title="Obrve">
                  <div className="grid grid-cols-3 gap-2">
                    {BROW_STYLES.map((item) => (
                      <ChoiceButton
                        key={item.id}
                        active={config.browStyle === item.id}
                        onClick={() => update('browStyle', item.id)}
                      >
                        {item.label}
                      </ChoiceButton>
                    ))}
                  </div>
                </OptionSection>

                <OptionSection title="Obrazi">
                  <div className="grid grid-cols-4 gap-2">
                    {BLUSH_STYLES.map((item) => (
                      <ChoiceButton
                        key={item.id}
                        active={config.blushStyle === item.id}
                        onClick={() => update('blushStyle', item.id)}
                      >
                        {item.label}
                      </ChoiceButton>
                    ))}
                  </div>
                </OptionSection>

                <OptionSection title="Šminka">
                  <div className="grid grid-cols-3 gap-2">
                    {MAKEUP_STYLES.map((item) => (
                      <ChoiceButton
                        key={item.id}
                        active={config.makeupStyle === item.id}
                        onClick={() => update('makeupStyle', item.id)}
                      >
                        {item.label}
                      </ChoiceButton>
                    ))}
                  </div>
                </OptionSection>

                <OptionSection title="Usne / izraz">
                  <div className="grid grid-cols-3 gap-2 mb-3">
                    {LIP_STYLES.map((item) => (
                      <ChoiceButton
                        key={item.id}
                        active={config.lipStyle === item.id}
                        onClick={() => update('lipStyle', item.id)}
                      >
                        {item.label}
                      </ChoiceButton>
                    ))}
                  </div>
                  <SwatchGrid
                    items={LIP_COLORS}
                    selectedHex={config.lipColor}
                    onSelect={(hex) => update('lipColor', hex)}
                  />
                </OptionSection>

                <OptionSection title="Poza">
                  <div className="grid grid-cols-2 gap-2">
                    {HEAD_POSES.map((item) => (
                      <ChoiceButton
                        key={item.id}
                        active={config.headPose === item.id}
                        onClick={() => update('headPose', item.id)}
                      >
                        {item.label}
                      </ChoiceButton>
                    ))}
                  </div>
                </OptionSection>

                <OptionSection title="Naočare">
                  <div className="grid grid-cols-3 gap-2">
                    <ChoiceButton
                      active={!config.accessories.some((a) => isGlassesAccessory(a))}
                      onClick={clearGlasses}
                    >
                      Bez
                    </ChoiceButton>
                    {GLASSES_OPTIONS.map((item) => (
                      <ChoiceButton
                        key={item.id}
                        active={config.accessories.includes(item.id)}
                        onClick={() => toggleAccessory(item.id)}
                      >
                        {item.label}
                      </ChoiceButton>
                    ))}
                  </div>
                </OptionSection>

                <OptionSection title="Nakit i ostalo">
                  <div className="grid grid-cols-2 gap-2">
                    {JEWELRY_OPTIONS.map((item) => (
                      <ChoiceButton
                        key={item.id}
                        active={config.accessories.includes(item.id)}
                        onClick={() => toggleAccessory(item.id)}
                      >
                        {item.label}
                      </ChoiceButton>
                    ))}
                  </div>
                </OptionSection>
              </>
            )}

            {activeTab === 'tattoos' && (
              <OptionSection title="Izaberi tetovaže (možeš više odjednom)">
                <div className="grid grid-cols-1 gap-2">
                  {TATTOO_OPTIONS.map((tat) => {
                    const active = config.tattoos.includes(tat.id);
                    return (
                      <button
                        key={tat.id}
                        type="button"
                        onClick={() => toggleTattoo(tat.id)}
                        className={`w-full px-4 py-3 rounded-lg border text-left flex items-center justify-between transition-colors cursor-pointer ${
                          active
                            ? 'bg-[#FACC15]/16 border-[#FACC15] text-[#FFF7E8]'
                            : 'bg-[#251D17]/80 border-[#E8D5BC]/14 text-[#E4D1B8] hover:bg-[#31261E]'
                        }`}
                      >
                        <span className="text-sm font-semibold">{tat.label}</span>
                        <span className="text-xs text-[#CBBBA6]">{tat.spot}</span>
                      </button>
                    );
                  })}
                </div>
                {config.tattoos.length > 0 && (
                  <button
                    type="button"
                    onClick={() => update('tattoos', [])}
                    className="mt-3 text-xs font-medium text-[#E4D1B8] hover:text-[#FFF7E8] underline underline-offset-4 cursor-pointer"
                  >
                    Ukloni sve tetovaže
                  </button>
                )}
              </OptionSection>
            )}

            {activeTab === 'outfit' && (
              <>
                <OptionSection title="Haljine (do kolena i kratke)">
                  <button
                    type="button"
                    onClick={() => {
                      setDraftConfig((prev) => ({
                        ...prev,
                        topStyle: 'midi_flow_dress',
                        topColor: '#141418',
                      }));
                      if (justSaved) setJustSaved(false);
                      playSelectSound(muted);
                    }}
                    className={`w-full mb-2.5 px-3 py-2.5 rounded-xl border flex items-center justify-between gap-2.5 cursor-pointer transition-colors ${
                      config.topStyle === 'midi_flow_dress' &&
                      config.topColor.toLowerCase() === '#141418'
                        ? 'bg-[#FACC15]/18 border-[#FACC15] text-[#FFF7E8]'
                        : 'bg-[#120E0B]/85 border-[#E8D5BC]/22 text-[#E4D1B8] hover:bg-[#2A2018]'
                    }`}
                  >
                    <div className="flex items-center gap-2.5 min-w-0">
                      <span
                        className="w-6 h-6 rounded-full border border-white/40 shrink-0"
                        style={{ backgroundColor: '#141418' }}
                      />
                      <span className="text-xs font-bold text-[#FFF7E8] truncate">
                        Crna lepršava haljina do kolena
                      </span>
                    </div>
                  </button>
                  <div className="grid grid-cols-2 gap-2">
                    {DRESS_STYLES.map((item) => (
                      <ChoiceButton
                        key={item.id}
                        active={config.topStyle === item.id}
                        onClick={() => update('topStyle', item.id)}
                      >
                        {item.label}
                      </ChoiceButton>
                    ))}
                  </div>
                </OptionSection>

                <OptionSection title="Gornji deo">
                  <div className="grid grid-cols-2 gap-2 mb-3">
                    {TOP_STYLES.map((item) => (
                      <ChoiceButton
                        key={item.id}
                        active={config.topStyle === item.id}
                        onClick={() => update('topStyle', item.id)}
                      >
                        {item.label}
                      </ChoiceButton>
                    ))}
                  </div>
                  <SwatchGrid
                    items={TOP_COLORS}
                    selectedHex={config.topColor}
                    onSelect={(hex) => update('topColor', hex)}
                  />
                </OptionSection>

                {!isDressTop(config.topStyle) && (
                  <>
                    <OptionSection title="Suknje">
                      <div className="grid grid-cols-2 gap-2">
                        {SKIRT_STYLES.map((item) => (
                          <ChoiceButton
                            key={item.id}
                            active={config.bottomStyle === item.id}
                            onClick={() => update('bottomStyle', item.id)}
                          >
                            {item.label}
                          </ChoiceButton>
                        ))}
                      </div>
                    </OptionSection>

                    <OptionSection title="Pantalone i šorts">
                      <div className="grid grid-cols-2 gap-2 mb-3">
                        {PANTS_STYLES.map((item) => (
                          <ChoiceButton
                            key={item.id}
                            active={config.bottomStyle === item.id}
                            onClick={() => update('bottomStyle', item.id)}
                          >
                            {item.label}
                          </ChoiceButton>
                        ))}
                      </div>
                      <SwatchGrid
                        items={BOTTOM_COLORS}
                        selectedHex={config.bottomColor}
                        onSelect={(hex) => update('bottomColor', hex)}
                      />
                    </OptionSection>
                  </>
                )}

                <OptionSection title="Hulahopke">
                  <div className="grid grid-cols-2 gap-2">
                    {TIGHTS_STYLES.map((item) => (
                      <ChoiceButton
                        key={item.id}
                        active={config.tightsStyle === item.id}
                        onClick={() => update('tightsStyle', item.id)}
                      >
                        {item.label}
                      </ChoiceButton>
                    ))}
                  </div>
                </OptionSection>

                <OptionSection title="Torbice">
                  <div className="grid grid-cols-2 gap-2 mb-3">
                    {BAG_STYLES.map((item) => (
                      <ChoiceButton
                        key={item.id}
                        active={config.bagStyle === item.id}
                        onClick={() => update('bagStyle', item.id)}
                      >
                        {item.label}
                      </ChoiceButton>
                    ))}
                  </div>
                  {config.bagStyle !== 'none' && (
                    <SwatchGrid
                      items={BAG_COLORS}
                      selectedHex={config.bagColor}
                      onSelect={(hex) => update('bagColor', hex)}
                    />
                  )}
                </OptionSection>

                <OptionSection title="Čizme iznad kolena">
                  <div className="grid grid-cols-2 gap-2">
                    {BOOT_STYLES_OVERKNEE.map((item) => (
                      <ChoiceButton
                        key={item.id}
                        active={config.shoeStyle === item.id}
                        onClick={() => update('shoeStyle', item.id)}
                      >
                        {item.label}
                      </ChoiceButton>
                    ))}
                  </div>
                </OptionSection>

                <OptionSection title="Čizme do kolena">
                  <div className="grid grid-cols-3 gap-2">
                    {BOOT_STYLES_KNEE.map((item) => (
                      <ChoiceButton
                        key={item.id}
                        active={config.shoeStyle === item.id}
                        onClick={() => update('shoeStyle', item.id)}
                      >
                        {item.label}
                      </ChoiceButton>
                    ))}
                  </div>
                </OptionSection>

                <OptionSection title="Kratke kožne čizme i štikle">
                  <div className="grid grid-cols-2 gap-2">
                    {BOOT_STYLES_SHORT.map((item) => (
                      <ChoiceButton
                        key={item.id}
                        active={config.shoeStyle === item.id}
                        onClick={() => update('shoeStyle', item.id)}
                      >
                        {item.label}
                      </ChoiceButton>
                    ))}
                  </div>
                </OptionSection>

                {isBootShoe(config.shoeStyle) && (
                  <OptionSection title="Detalji za čizme">
                    <div className="grid grid-cols-2 gap-2">
                      {BOOT_DETAILS.map((item) => (
                        <ChoiceButton
                          key={item.id}
                          active={config.bootDetail === item.id}
                          onClick={() => update('bootDetail', item.id)}
                        >
                          {item.label}
                        </ChoiceButton>
                      ))}
                    </div>
                  </OptionSection>
                )}

                <OptionSection title="Ostala obuća">
                  <div className="grid grid-cols-3 gap-2">
                    {OTHER_SHOE_STYLES.map((item) => (
                      <ChoiceButton
                        key={item.id}
                        active={config.shoeStyle === item.id}
                        onClick={() => update('shoeStyle', item.id)}
                      >
                        {item.label}
                      </ChoiceButton>
                    ))}
                  </div>
                </OptionSection>

                <OptionSection
                  title={`Boja obuće (${
                    SHOE_COLORS.find((c) => c.hex.toLowerCase() === config.shoeColor.toLowerCase())
                      ?.label ?? 'Izaberi'
                  })`}
                >
                  <SwatchGrid
                    items={SHOE_COLORS}
                    selectedHex={config.shoeColor}
                    onSelect={(hex) => update('shoeColor', hex)}
                  />
                </OptionSection>
              </>
            )}

            {activeTab === 'presets' && (
              <>
                <OptionSection title="Spremljeni izgledi i kombinacije">
                  {/* Prominent checkable toggle: keep current outfit while changing character */}
                  <label
                    className={`flex items-center gap-3 p-3 rounded-xl border cursor-pointer transition-colors ${
                      lockOutfit
                        ? 'bg-[#FACC15]/16 border-[#FACC15] text-[#FFF7E8]'
                        : 'bg-[#120E0B]/85 border-[#E8D5BC]/22 text-[#E4D1B8] hover:bg-[#251D17]'
                    }`}
                  >
                    <input
                      type="checkbox"
                      checked={lockOutfit}
                      onChange={(e) => {
                        setLockOutfit(e.target.checked);
                        playSelectSound(muted);
                      }}
                      className="sr-only"
                    />
                    <span
                      className={`w-5 h-5 rounded-md border flex items-center justify-center shrink-0 transition-colors ${
                        lockOutfit
                          ? 'bg-[#FACC15] border-[#FDE047] text-[#14100D]'
                          : 'bg-[#1C1612] border-[#E8D5BC]/40 text-transparent'
                      }`}
                    >
                      <Check className="w-3.5 h-3.5 stroke-[3]" />
                    </span>
                    <span className="text-[11px] font-bold leading-snug">
                      Samo odeća ostaje (menja se samo lik)
                    </span>
                  </label>

                  <p className="text-[11px] text-[#CBBBA6] leading-relaxed">
                    {lockOutfit
                      ? 'Zaključano: odeća ostaje ista dok klikćeš na izglede ili „Nasumično”.'
                      : 'Izaberi ceo izgled ili samo odeću sa svake kartice.'}
                  </p>

                  <div className="space-y-2.5">
                    {READY_LOOK_PRESETS.map((preset) => {
                      const fullActive = isPresetFullMatch(preset);
                      const outfitActive = isPresetOutfitMatch(preset);
                      return (
                        <div
                          key={preset.id}
                          className={`p-3.5 rounded-xl border transition-colors ${
                            fullActive
                              ? 'bg-[#FACC15]/14 border-[#FACC15]'
                              : outfitActive
                                ? 'bg-[#2A2018]/90 border-[#FDE047]/45'
                                : 'bg-[#120E0B]/80 border-[#E8D5BC]/18'
                          }`}
                        >
                          <div className="flex items-start justify-between gap-2.5">
                            <div className="min-w-0">
                              <div className="text-xs font-bold text-[#FFF7E8] leading-snug">
                                {preset.label}
                              </div>
                              <p className="text-[11px] text-[#CBBBA6] mt-1 leading-snug">
                                {preset.description}
                              </p>
                            </div>
                            <div className="flex items-center -space-x-1.5 shrink-0 pt-0.5">
                              {preset.swatches.map((hex, i) => (
                                <span
                                  key={`${preset.id}-${i}`}
                                  className="w-4 h-4 rounded-full border border-[#181310] shadow-sm"
                                  style={{ backgroundColor: hex }}
                                />
                              ))}
                            </div>
                          </div>

                          <div className="mt-3 grid grid-cols-2 gap-2">
                            <button
                              type="button"
                              onClick={() => applyFullPreset(preset)}
                              className={`inline-flex items-center justify-center gap-1 px-2.5 py-2 rounded-lg border text-[11px] font-bold cursor-pointer transition-colors ${
                                fullActive && !lockOutfit
                                  ? 'bg-[#FACC15] border-[#FDE047] text-[#14100D]'
                                  : 'bg-[#251D17] hover:bg-[#31261E] border-[#E8D5BC]/22 text-[#FFF7E8]'
                              }`}
                            >
                              {lockOutfit ? 'Samo lik' : 'Ceo izgled'}
                            </button>
                            <button
                              type="button"
                              onClick={() => applyOutfitOnly(preset)}
                              className={`inline-flex items-center justify-center gap-1 px-2.5 py-2 rounded-lg border text-[11px] font-semibold cursor-pointer transition-colors ${
                                outfitActive
                                  ? 'bg-[#FACC15]/24 border-[#FACC15] text-[#FFF7E8]'
                                  : 'bg-[#1C1612] hover:bg-[#2A2018] border-[#E8D5BC]/18 text-[#E4D1B8]'
                              }`}
                            >
                              {outfitActive && <Check className="w-3.5 h-3.5 shrink-0" />}
                              Samo odeća
                            </button>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </OptionSection>
              </>
            )}

            {activeTab === 'cat' && (
              <>
                <div className="flex items-center justify-between p-3.5 rounded-lg bg-[#251D17]/80 border border-[#E8D5BC]/14">
                  <span className="text-sm font-semibold text-[#FFF7E8]">Prikaži mačku</span>
                  <button
                    type="button"
                    onClick={() => update('catEnabled', !config.catEnabled)}
                    className={`px-3.5 py-1.5 rounded-md text-xs font-semibold cursor-pointer transition-colors ${
                      config.catEnabled
                        ? 'bg-[#22C55E] text-[#052E16]'
                        : 'bg-[#3B3027] text-[#E4D1B8]'
                    }`}
                  >
                    {config.catEnabled ? 'Uključeno' : 'Isključeno'}
                  </button>
                </div>

                {config.catEnabled && (
                  <>
                    <OptionSection title="Ime mačke">
                      <div className="relative">
                        <input
                          type="text"
                          maxLength={16}
                          value={config.catName}
                          onChange={(e) => {
                            setDraftConfig((prev) => ({
                              ...prev,
                              catName: e.target.value.slice(0, 16),
                            }));
                            if (justSaved) setJustSaved(false);
                          }}
                          placeholder="Upiši ime mačke..."
                          className="w-full pl-3.5 pr-9 py-2.5 rounded-lg bg-[#120E0B] border border-[#E8D5BC]/22 focus:border-[#FACC15] text-sm font-semibold text-[#FFF7E8] placeholder:text-[#8E7D69] focus:outline-none"
                        />
                        {config.catName && (
                          <button
                            type="button"
                            onClick={() => update('catName', '')}
                            aria-label="Obriši ime mačke"
                            className="absolute right-2.5 top-1/2 -translate-y-1/2 text-[#CBBBA6] hover:text-[#FFF7E8] cursor-pointer"
                          >
                            <X className="w-4 h-4" />
                          </button>
                        )}
                      </div>
                      <div className="flex flex-wrap gap-1.5 pt-1">
                        {CAT_NAME_SUGGESTIONS.map((name) => {
                          const active =
                            config.catName.trim().toLowerCase() === name.toLowerCase();
                          return (
                            <button
                              key={name}
                              type="button"
                              onClick={() => update('catName', name)}
                              className={`px-2.5 py-1 rounded-md text-[11px] font-semibold border cursor-pointer transition-colors ${
                                active
                                  ? 'bg-[#FACC15]/20 border-[#FACC15] text-[#FFF7E8]'
                                  : 'bg-[#1C1612] border-[#E8D5BC]/14 text-[#E4D1B8] hover:bg-[#2A2018]'
                              }`}
                            >
                              {name}
                            </button>
                          );
                        })}
                      </div>
                    </OptionSection>

                    <OptionSection title="Rasa mačke">
                      <div className="grid grid-cols-2 gap-2">
                        {CAT_SPECIES.map((sp) => (
                          <ChoiceButton
                            key={sp.id}
                            active={(config.catSpecies ?? 'domaca') === sp.id}
                            onClick={() => update('catSpecies', sp.id)}
                          >
                            {sp.label}
                          </ChoiceButton>
                        ))}
                      </div>
                    </OptionSection>

                    <OptionSection title="Izgled / šara krzna">
                      <div className="grid grid-cols-2 gap-2">
                        {CAT_BREEDS.map((breed) => {
                          const active = config.catBreed === breed.id;
                          return (
                            <button
                              key={breed.id}
                              type="button"
                              onClick={() => update('catBreed', breed.id)}
                              className={`px-3 py-2.5 rounded-lg border text-left flex items-center gap-2.5 text-xs font-semibold cursor-pointer transition-colors ${
                                active
                                  ? 'bg-[#FACC15]/16 border-[#FACC15] text-[#FFF7E8]'
                                  : 'bg-[#251D17]/80 border-[#E8D5BC]/14 text-[#E4D1B8] hover:bg-[#31261E]'
                              }`}
                            >
                              <span
                                className="w-4 h-4 rounded-full border border-white/30 shrink-0"
                                style={{ backgroundColor: breed.swatch }}
                              />
                              <span className="truncate">{breed.label}</span>
                            </button>
                          );
                        })}
                      </div>
                    </OptionSection>

                    <OptionSection title="Veličina">
                      <div className="grid grid-cols-4 gap-2">
                        {CAT_SIZES.map((sz) => (
                          <ChoiceButton
                            key={sz.id}
                            active={(config.catSize ?? 'medium') === sz.id}
                            onClick={() => update('catSize', sz.id)}
                          >
                            {sz.label}
                          </ChoiceButton>
                        ))}
                      </div>
                    </OptionSection>

                    <OptionSection title="Izraz / raspoloženje">
                      <div className="grid grid-cols-2 gap-2">
                        {CAT_MOODS.map((m) => (
                          <ChoiceButton
                            key={m.id}
                            active={(config.catMood ?? 'cute') === m.id}
                            onClick={() => update('catMood', m.id)}
                          >
                            {m.label}
                          </ChoiceButton>
                        ))}
                      </div>
                    </OptionSection>

                    <OptionSection title="Boja očiju">
                      <SwatchGrid
                        items={CAT_EYE_COLORS}
                        selectedHex={config.catEyeColor}
                        onSelect={(hex) => update('catEyeColor', hex)}
                      />
                    </OptionSection>

                    <OptionSection title="Dodatak za mačku">
                      <div className="grid grid-cols-2 gap-2">
                        {CAT_ACCESSORIES.map((item) => (
                          <ChoiceButton
                            key={item.id}
                            active={config.catAccessory === item.id}
                            onClick={() => update('catAccessory', item.id)}
                          >
                            {item.label}
                          </ChoiceButton>
                        ))}
                      </div>
                    </OptionSection>
                  </>
                )}
              </>
            )}
          </div>

          {/* Sticky Bottom Actions */}
          <div className="p-4 border-t border-[#E8D5BC]/14 bg-[#120E0B]/70 space-y-2.5">
            {hasUnsavedChanges ? (
              <p className="text-[11px] text-[#FDE047] text-center">
                Klikni „Sačuvaj izgled” — inače se izmene brišu kada izađeš.
              </p>
            ) : justSaved ? (
              <p className="text-[11px] text-[#4ADE80] text-center font-semibold">
                Izgled je sačuvan za ovu igru.
              </p>
            ) : null}

            <label className="flex items-center justify-center gap-2 text-[11px] font-semibold text-[#E4D1B8] cursor-pointer select-none">
              <input
                type="checkbox"
                checked={lockOutfit}
                onChange={(e) => {
                  setLockOutfit(e.target.checked);
                  playSelectSound(muted);
                }}
                className="sr-only"
              />
              <span
                className={`w-4 h-4 rounded border flex items-center justify-center shrink-0 transition-colors ${
                  lockOutfit
                    ? 'bg-[#FACC15] border-[#FDE047] text-[#14100D]'
                    : 'bg-[#1C1612] border-[#E8D5BC]/40 text-transparent'
                }`}
              >
                <Check className="w-3 h-3 stroke-[3]" />
              </span>
              <span>
                {lockOutfit ? 'Odeća zaključana — menja se samo lik' : 'Zadrži odeću (menjaj samo lika)'}
              </span>
            </label>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={handleRandomize}
                title={lockOutfit ? 'Nasumičan lik (odeća ostaje ista)' : 'Nasumičan izgled'}
                className="inline-flex items-center justify-center gap-1.5 px-3 py-2.5 rounded-lg text-xs font-semibold text-[#F7F3EE] bg-[#2C221B] hover:bg-[#3A2D24] border border-[#E8D5BC]/20 cursor-pointer transition-colors whitespace-nowrap shrink-0"
              >
                <Shuffle className="w-4 h-4" />
                {lockOutfit ? 'Nasumičan lik' : 'Nasumično'}
              </button>

              <button
                type="button"
                onClick={handleSaveLook}
                className={`flex-1 inline-flex items-center justify-center gap-1.5 px-3 py-2.5 rounded-lg text-xs font-bold border cursor-pointer transition-colors whitespace-nowrap ${
                  hasUnsavedChanges
                    ? 'bg-[#22C55E] hover:bg-[#16A34A] border-[#4ADE80] text-[#052E16]'
                    : 'bg-[#1A2B20] border-[#22C55E]/45 text-[#86EFAC]'
                }`}
              >
                {hasUnsavedChanges ? (
                  <>
                    <Save className="w-4 h-4" />
                    Sačuvaj izgled
                  </>
                ) : (
                  <>
                    <Check className="w-4 h-4" />
                    Sačuvano
                  </>
                )}
              </button>
            </div>

            <button
              type="button"
              onClick={onContinue}
              className="w-full inline-flex items-center justify-center gap-2 px-4 py-3 rounded-lg text-sm font-bold text-[#14100D] bg-gradient-to-r from-[#F5C451] to-[#FDE047] hover:brightness-105 cursor-pointer transition-transform active:scale-[0.98] whitespace-nowrap"
            >
              Nastavi dalje
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        </aside>
      </main>

      {/* Lightbox modal for framed wall photo */}
      {photoZoomed && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Uramljena slika"
          onClick={() => setPhotoZoomed(false)}
          className="fixed inset-0 z-50 bg-black/78 backdrop-blur-sm p-4 sm:p-8 flex items-center justify-center"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="relative max-w-[440px] w-full p-3 sm:p-4 rounded-[6px] bg-gradient-to-br from-[#8B5E34] via-[#6B4423] to-[#4A2D16] border-2 border-[#3B2310] shadow-[0_30px_80px_rgba(0,0,0,0.85),inset_0_1px_0_rgba(255,232,190,0.45)]"
          >
            <button
              type="button"
              onClick={() => setPhotoZoomed(false)}
              aria-label="Zatvori"
              className="absolute -top-3.5 -right-3.5 z-10 w-9 h-9 rounded-full bg-[#1E1712] hover:bg-[#33261D] border border-[#E8D5BC]/45 text-[#FFF7E8] flex items-center justify-center cursor-pointer shadow-lg"
            >
              <X className="w-4 h-4" />
            </button>
            <div className="p-2.5 sm:p-3 bg-[#F5EFE1] border-2 border-[#C9A255] shadow-[inset_0_2px_8px_rgba(0,0,0,0.22)]">
              <div className="relative aspect-[3/4] w-full overflow-hidden bg-[#E5DCC9]">
                <img
                  src={WALL_PHOTO_URL}
                  alt="Uramljena slika na zidu"
                  referrerPolicy="no-referrer"
                  className="w-full h-full object-cover object-top"
                />
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-0 bg-gradient-to-tr from-transparent via-white/8 to-white/18"
                />
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

function OptionSection({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div className="space-y-2.5">
      <h2 className="text-xs font-semibold text-[#E8D5BC]">{title}</h2>
      {children}
    </div>
  );
}

function ChoiceButton({
  active,
  onClick,
  children,
}: {
  active: boolean;
  onClick: () => void;
  children: React.ReactNode;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={`px-2.5 py-2.5 rounded-lg border text-[11px] leading-tight font-semibold transition-colors cursor-pointer text-center ${
        active
          ? 'bg-[#FACC15]/18 border-[#FACC15] text-[#FFF7E8]'
          : 'bg-[#251D17]/80 border-[#E8D5BC]/14 text-[#E4D1B8] hover:bg-[#31261E] hover:text-[#FFF7E8]'
      }`}
    >
      {children}
    </button>
  );
}

function SwatchGrid({
  items,
  selectedHex,
  onSelect,
}: {
  items: { id: string; label: string; hex: string }[];
  selectedHex: string;
  onSelect: (hex: string) => void;
}) {
  return (
    <div className="flex flex-wrap gap-2.5">
      {items.map((item) => {
        const active = selectedHex.toLowerCase() === item.hex.toLowerCase();
        return (
          <button
            key={item.id}
            type="button"
            title={item.label}
            aria-label={item.label}
            onClick={() => onSelect(item.hex)}
            className={`w-9 h-9 rounded-full cursor-pointer transition-transform border-2 ${
              active
                ? 'border-[#FDE047] scale-110 ring-2 ring-[#FDE047]/40'
                : 'border-[#E8D5BC]/25 hover:scale-105'
            }`}
            style={{ backgroundColor: item.hex }}
          />
        );
      })}
    </div>
  );
}
