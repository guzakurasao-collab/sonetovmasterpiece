import { CharacterConfig, isBootShoe, isDressTop, isSkirtBottom } from '../data/characterData';

function shadeHex(hex: string, factor: number): string {
  const clean = hex.replace('#', '');
  if (clean.length !== 6) return hex;
  const r = Math.min(255, Math.max(0, Math.round(parseInt(clean.slice(0, 2), 16) * factor)));
  const g = Math.min(255, Math.max(0, Math.round(parseInt(clean.slice(2, 4), 16) * factor)));
  const b = Math.min(255, Math.max(0, Math.round(parseInt(clean.slice(4, 6), 16) * factor)));
  return `rgb(${r}, ${g}, ${b})`;
}

function isVeryDarkHex(hex: string): boolean {
  const clean = hex.replace('#', '');
  if (clean.length !== 6) return false;
  const r = parseInt(clean.slice(0, 2), 16);
  const g = parseInt(clean.slice(2, 4), 16);
  const b = parseInt(clean.slice(4, 6), 16);
  return r + g + b < 110;
}

const OUTLINE = '#1E1614';

export type AvatarMood = 'neutral' | 'thinking' | 'happy' | 'angry';

interface SimsAvatarSvgProps {
  config: CharacterConfig;
  className?: string;
  mood?: AvatarMood;
  hidePlumbob?: boolean;
}

export function SimsAvatarSvg({
  config,
  className = '',
  mood = 'neutral',
  hidePlumbob = false,
}: SimsAvatarSvgProps) {
  const skinDark = shadeHex(config.skinTone, 0.87);
  const hLow = config.hairColor.toLowerCase();
  const isJetBlack = hLow === '#080808' || hLow === '#0b0b0d';
  const isDarkHair = isVeryDarkHex(config.hairColor);
  // Pure neutral charcoal/black shades with ZERO blue tint
  const hairBase = isJetBlack ? '#070707' : config.hairColor;
  const hairDark = isJetBlack ? '#030303' : shadeHex(config.hairColor, 0.68);
  const hairMid = isJetBlack ? '#0C0C0C' : shadeHex(config.hairColor, 0.92);
  const hairLight = isJetBlack
    ? '#232323'
    : isDarkHair
      ? shadeHex(config.hairColor, 1.48)
      : shadeHex(config.hairColor, 1.24);
  const hairSheen = isJetBlack ? '#2E2E2E' : shadeHex(config.hairColor, 1.42);
  const hairStroke = isJetBlack ? '#000000' : OUTLINE;

  const isDarkTop = isVeryDarkHex(config.topColor);
  const topDark = isDarkTop ? '#050505' : shadeHex(config.topColor, 0.8);
  const topLight = isDarkTop ? '#2E2E2E' : shadeHex(config.topColor, 1.18);
  const topFold = isDarkTop ? '#363636' : shadeHex(config.topColor, 0.72);

  const isDarkBottom = isVeryDarkHex(config.bottomColor);
  const bottomDark = isDarkBottom ? '#050505' : shadeHex(config.bottomColor, 0.8);
  const bottomLight = isDarkBottom ? '#303030' : shadeHex(config.bottomColor, 1.2);

  const isDarkShoe = isVeryDarkHex(config.shoeColor);
  const shoeDark = isDarkShoe ? '#060606' : shadeHex(config.shoeColor, 0.76);
  const shoeLight = isDarkShoe ? '#3B3B3B' : shadeHex(config.shoeColor, 1.24);
  const shoeEdge = isDarkShoe ? '#444444' : OUTLINE;

  const isDarkBag = isVeryDarkHex(config.bagColor);
  const bagDark = isDarkBag ? '#050505' : shadeHex(config.bagColor, 0.78);
  const bagLight = isDarkBag ? '#383838' : shadeHex(config.bagColor, 1.22);
  const bagEdge = isDarkBag ? '#474747' : OUTLINE;

  const densityMap = {
    thin: { sx: 0.97, sy: 0.98, crownScale: 0.99 },
    normal: { sx: 1.0, sy: 1.0, crownScale: 1.0 },
    thick: { sx: 1.08, sy: 1.04, crownScale: 1.02 },
    extra_thick: { sx: 1.17, sy: 1.08, crownScale: 1.04 },
  } as const;
  const density = densityMap[config.hairDensity] ?? densityMap.normal;
  const backHairTransform = `translate(140 120) scale(${density.sx} ${density.sy}) translate(-140 -120)`;
  const frontHairTransform = `translate(140 122) scale(${density.crownScale} ${density.crownScale}) translate(-140 -122)`;

  const has = (id: string) => config.accessories.includes(id as CharacterConfig['accessories'][number]);
  const hasTat = (id: CharacterConfig['tattoos'][number]) => config.tattoos.includes(id);
  const isDress = isDressTop(config.topStyle);
  const isLongBackHair =
    config.hairStyle === 'signature_waves' ||
    config.hairStyle === 'long_wave' ||
    config.hairStyle === 'straight_long' ||
    config.hairStyle === 'curtain_bangs' ||
    config.hairStyle === 'wolf_cut' ||
    config.hairStyle === 'half_up';
  const showShortLegs =
    isDress ||
    isSkirtBottom(config.bottomStyle) ||
    config.bottomStyle === 'shorts' ||
    config.bottomStyle === 'denim_jorts';
  const showMidriff =
    config.topStyle === 'crop_top' ||
    config.topStyle === 'lace_corset' ||
    config.topStyle === 'jersey_92' ||
    config.topStyle === 'leather_crop_white' ||
    config.topStyle === 'cropped_turtleneck';
  const sleeveless =
    config.topStyle === 'dress' ||
    config.topStyle === 'halter_mini_dress' ||
    config.topStyle === 'midi_flow_dress' ||
    config.topStyle === 'wrap_midi_dress' ||
    config.topStyle === 'lace_midi_dress' ||
    config.topStyle === 'ruffle_mini_dress' ||
    config.topStyle === 'crop_top' ||
    config.topStyle === 'lace_corset' ||
    config.topStyle === 'off_shoulder';
  const isBrondeRoots = hLow === '#a89476';
  const isMirrorSelfie = config.headPose === 'mirror_selfie';
  const isHandChin = config.headPose === 'hand_chin';
  const isHandsHead = config.headPose === 'hands_head';
  const isPlayfulPose = config.headPose === 'playful_pose';
  const isWalkPose = config.headPose === 'walk_pose';
  const hasBothArmsUp = isHandsHead || isPlayfulPose;
  const hasRightArmSpecial = isMirrorSelfie || isHandChin || hasBothArmsUp;
  const hasLeftArmSpecial = hasBothArmsUp;
  const headTransform =
    config.headPose === 'selfie_tilt'
      ? 'rotate(5.5 140 162)'
      : isMirrorSelfie
        ? 'rotate(-2.2 140 162)'
        : isHandChin
          ? 'rotate(-4.8 140 162)'
          : isHandsHead
            ? 'rotate(-3.2 140 162)'
            : isPlayfulPose
              ? 'rotate(3.5 140 162)'
              : isWalkPose
                ? 'rotate(-4.5 140 162)'
                : undefined;
  const lipLinerColor = shadeHex(config.lipColor, 0.72);
  const corsetUnder = shadeHex(config.skinTone, 0.88);
  const pantsCoverBoots =
    !isDress &&
    (config.bottomStyle === 'baggy_jeans' ||
      config.bottomStyle === 'palazzo_pants' ||
      config.bottomStyle === 'cargo' ||
      config.bottomStyle === 'joggers');
  const highlightHex =
    config.hairHighlights === 'honey_balayage' ? '#E6B872' : '#F6E7B4';
  const satiranaDarkBase = isJetBlack ? '#070707' : hairBase;
  const hairBaseFill =
    config.hairHighlights === 'satirana'
      ? 'url(#simsSatiranaPattern)'
      : config.hairHighlights === 'half_half'
        ? 'url(#simsHalfHalfSplit)'
        : config.hairHighlights === 'half_satirana'
          ? 'url(#simsHalfSatiranaPattern)'
          : hairBase;
  const hairBackFill =
    config.hairHighlights === 'satirana'
      ? 'url(#simsSatiranaPattern)'
      : config.hairHighlights === 'half_half'
        ? 'url(#simsHalfHalfSplit)'
        : config.hairHighlights === 'half_satirana'
          ? 'url(#simsHalfSatiranaPattern)'
          : 'url(#simsHairBackGrad)';
  const hairFrontFill =
    config.hairHighlights === 'satirana'
      ? 'url(#simsSatiranaPattern)'
      : config.hairHighlights === 'half_half'
        ? 'url(#simsHalfHalfSplit)'
        : config.hairHighlights === 'half_satirana'
          ? 'url(#simsHalfSatiranaPattern)'
          : 'url(#simsHairFrontGrad)';

  // Vertical anchor for customizable boot details
  const bootMetrics = (() => {
    switch (config.shoeStyle) {
      case 'overknee_boots':
      case 'overknee_heeled':
        return { topY: 328, strapY: 368, ankleY: 422, furH: 14 };
      case 'knee_boots':
      case 'knee_heeled':
      case 'buckled_knee':
        return { topY: 358, strapY: 386, ankleY: 424, furH: 13 };
      case 'cowboy_boots':
      case 'suede_boots':
        return { topY: 388, strapY: 404, ankleY: 426, furH: 12 };
      case 'combat_boots':
        return { topY: 392, strapY: 406, ankleY: 428, furH: 11 };
      case 'heeled_boots':
      case 'platform_boots':
      case 'sock_boots':
      case 'lace_heel_boots':
      case 'boots':
        return { topY: 402, strapY: 414, ankleY: 430, furH: 10 };
      case 'chelsea_boots':
        return { topY: 412, strapY: 420, ankleY: 432, furH: 10 };
      default:
        return { topY: 422, strapY: 428, ankleY: 436, furH: 9 };
    }
  })();

  return (
    <svg
      viewBox="0 0 280 500"
      className={`select-none ${className}`}
      role="img"
      aria-label="Tvoj prilagođeni karakter"
    >
      <defs>
        <linearGradient id="simsHairBackGrad" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor={hairBase} />
          <stop offset="55%" stopColor={hairMid} />
          <stop offset="100%" stopColor={hairDark} />
        </linearGradient>
        <linearGradient id="simsHairFrontGrad" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor={hairBase} />
          <stop offset="72%" stopColor={hairMid} />
          <stop offset="100%" stopColor={hairDark} />
        </linearGradient>
        {/* Multi-tone šatirana hair ribbons (black/base + platinum + honey blonde) */}
        <pattern id="simsSatiranaPattern" width="22" height="32" patternUnits="userSpaceOnUse">
          <rect width="22" height="32" fill={satiranaDarkBase} />
          <path d="M2 0 C5 10 1 22 4 32" stroke="#F6E9BE" strokeWidth="3.2" fill="none" />
          <path d="M7.5 0 C10 11 6.5 21 9 32" stroke="#DFB164" strokeWidth="2.8" fill="none" />
          <path d="M13 0 C16 10 12 22 15 32" stroke={satiranaDarkBase} strokeWidth="3.6" fill="none" />
          <path d="M17.5 0 C20 11 16 21 19 32" stroke="#EFE0AC" strokeWidth="3.0" fill="none" />
          <path d="M10.5 0 C12.5 11 9.5 22 11.5 32" stroke="#FFF4D2" strokeWidth="1.4" fill="none" opacity="0.85" />
        </pattern>
        {/* Clean 50/50 split down center part (left black, right bleached blonde) */}
        <linearGradient id="simsHalfHalfSplit" gradientUnits="userSpaceOnUse" x1="138.5" y1="0" x2="141.5" y2="0">
          <stop offset="0%" stopColor={satiranaDarkBase} />
          <stop offset="48%" stopColor={satiranaDarkBase} />
          <stop offset="52%" stopColor="#F5E7BC" />
          <stop offset="100%" stopColor="#E6D29A" />
        </linearGradient>
        {/* Half pure black (left) + half šatirana multi-tone blonde (right) */}
        <pattern id="simsHalfSatiranaPattern" x="0" y="0" width="280" height="360" patternUnits="userSpaceOnUse">
          <rect x="0" y="0" width="140" height="360" fill={satiranaDarkBase} />
          <rect x="140" y="0" width="140" height="360" fill="url(#simsSatiranaPattern)" />
        </pattern>
        <linearGradient id="simsLeatherSheen" x1="0" y1="0" x2="1" y2="0">
          <stop offset="0%" stopColor="#FFFFFF" stopOpacity="0" />
          <stop offset="28%" stopColor="#FFFFFF" stopOpacity="0.26" />
          <stop offset="46%" stopColor="#FFFFFF" stopOpacity="0.06" />
          <stop offset="100%" stopColor="#FFFFFF" stopOpacity="0" />
        </linearGradient>
        <linearGradient id="simsSatinSheen" x1="0" y1="0" x2="1" y2="0">
          <stop offset="0%" stopColor="#FFFFFF" stopOpacity="0" />
          <stop offset="42%" stopColor="#FFFFFF" stopOpacity="0.22" />
          <stop offset="62%" stopColor="#FFFFFF" stopOpacity="0.06" />
          <stop offset="100%" stopColor="#FFFFFF" stopOpacity="0" />
        </linearGradient>
        <linearGradient id="simsLensGrad" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#FFFFFF" stopOpacity="0.28" />
          <stop offset="50%" stopColor="#E0F2FE" stopOpacity="0.08" />
          <stop offset="100%" stopColor="#FFFFFF" stopOpacity="0.16" />
        </linearGradient>
        <pattern id="simsLacePattern" width="14" height="14" patternUnits="userSpaceOnUse">
          <path d="M0 7 L7 0 L14 7 L7 14 Z" fill="none" stroke={isDarkTop ? '#0A0A0C' : topDark} strokeWidth="0.95" opacity="0.65" />
          <path d="M0 0 Q3.5 4 7 0 Q10.5 4 14 0 M0 14 Q3.5 10 7 14 Q10.5 10 14 14" fill="none" stroke={isDarkTop ? '#0A0A0C' : topDark} strokeWidth="1.05" opacity="0.72" />
          <circle cx="7" cy="7" r="1.4" fill="none" stroke={isDarkTop ? '#0A0A0C' : topDark} strokeWidth="1.0" opacity="0.78" />
          <path d="M5.5 7 L7 5.2 L8.5 7 L7 8.8 Z" fill={isDarkTop ? '#0A0A0C' : topDark} opacity="0.48" />
        </pattern>
        <pattern id="simsBurgundyLaceTights" width="14" height="14" patternUnits="userSpaceOnUse">
          <rect width="14" height="14" fill="#5E1527" fillOpacity="0.34" />
          <circle cx="4" cy="4" r="2.6" fill="#4A0F1E" fillOpacity="0.78" />
          <circle cx="11" cy="10" r="2.4" fill="#4A0F1E" fillOpacity="0.74" />
          <path d="M0 10 Q4 5 8 10 T14 10" fill="none" stroke="#3B0B17" strokeWidth="1.2" opacity="0.76" />
          <path d="M0 3 Q3 8 7 3 T14 3" fill="none" stroke="#3B0B17" strokeWidth="1.05" opacity="0.65" />
          <circle cx="11" cy="3.5" r="1.0" fill="#6D1D2B" opacity="0.82" />
        </pattern>
        <pattern id="simsBlackLaceTights" width="14" height="14" patternUnits="userSpaceOnUse">
          <rect width="14" height="14" fill="#0B0B0D" fillOpacity="0.3" />
          <circle cx="4" cy="4" r="2.5" fill="#0A0A0C" fillOpacity="0.78" />
          <circle cx="11" cy="10" r="2.3" fill="#0A0A0C" fillOpacity="0.74" />
          <path d="M0 10 Q4 5 8 10 T14 10" fill="none" stroke="#08080A" strokeWidth="1.15" opacity="0.76" />
          <path d="M0 3 Q3 8 7 3 T14 3" fill="none" stroke="#08080A" strokeWidth="1.0" opacity="0.65" />
        </pattern>
      </defs>

      {/* Ground contact shadow */}
      <ellipse cx="140" cy="466" rx="68" ry="14" fill="rgba(42, 28, 18, 0.34)" />

      {/* Iconic Sims floating green diamond above head (hidden in movie scenes) */}
      {!hidePlumbob && (
        <g className="sims-plumbob">
          <ellipse cx="140" cy="36" rx="22" ry="6" fill="#22C55E" opacity="0.22" />
          <polygon points="140,8 153,31 140,56 127,31" fill="#22C55E" stroke="#14532D" strokeWidth="1.5" />
          <polygon points="140,8 153,31 140,32" fill="#86EFAC" />
          <polygon points="140,8 127,31 140,32" fill="#4ADE80" />
          <polygon points="140,32 153,31 140,56" fill="#16A34A" />
        </g>
      )}

      {/* SOLID UNSCALED BASE HAIR CAP (prevents ANY holes/gaps around skull, ears, temples, or neck) */}
      <g>
        <ellipse cx="140" cy="126" rx="52" ry="44" fill={hairBaseFill} />
        {isLongBackHair && (
          <path
            d="M89 124 L84 228 Q140 242 196 228 L191 124 Z"
            fill={hairBaseFill}
          />
        )}
        {(config.hairStyle === 'sleek_bob' || config.hairStyle === 'bob') && (
          <path
            d="M89 122 L85 190 Q140 202 195 190 L191 122 Z"
            fill={hairBaseFill}
          />
        )}
      </g>

      {/* BACK HAIR LAYER (scaled dynamically by hairDensity) */}
      <g transform={backHairTransform}>
        {config.hairStyle === 'signature_waves' && (
          <g>
            {/* Full seamless solid wave mass with zero gaps */}
            <path
              d="M90 100 C68 138 64 176 74 210 C62 238 66 274 84 294 C104 306 122 296 140 294 C158 296 176 306 196 294 C214 274 218 238 206 210 C216 176 212 138 190 100 C172 78 108 78 90 100 Z"
              fill={hairBackFill}
              stroke={hairStroke}
              strokeWidth="2.1"
              strokeLinejoin="round"
            />
            {/* Soft cascading S-wave outer curls */}
            <path
              d="M78 156 C62 178 60 206 74 226 C64 250 70 278 88 294"
              fill="none"
              stroke={hairLight}
              strokeWidth="3.0"
              opacity="0.32"
              strokeLinecap="round"
            />
            <path
              d="M202 156 C218 178 220 206 206 226 C216 250 210 278 192 294"
              fill="none"
              stroke={hairLight}
              strokeWidth="3.0"
              opacity="0.32"
              strokeLinecap="round"
            />
            {/* Interior layered strand grooves */}
            <path d="M90 162 C78 192 92 216 82 246 C76 266 86 282 95 290" fill="none" stroke={hairDark} strokeWidth="2" opacity="0.58" strokeLinecap="round" />
            <path d="M190 162 C202 192 188 216 198 246 C204 266 194 282 185 290" fill="none" stroke={hairDark} strokeWidth="2" opacity="0.58" strokeLinecap="round" />
            <path d="M100 176 C92 204 102 232 94 268" fill="none" stroke={hairSheen} strokeWidth="2.0" opacity="0.35" strokeLinecap="round" />
            <path d="M180 176 C188 204 178 232 186 268" fill="none" stroke={hairSheen} strokeWidth="2.0" opacity="0.35" strokeLinecap="round" />
          </g>
        )}
        {config.hairStyle === 'long_wave' && (
          <g>
            <path
              d="M90 124 C88 80 192 80 190 124 C202 158 212 206 202 240 C210 258 204 278 192 286 C174 294 158 288 140 288 C122 288 106 294 88 286 C76 278 70 258 78 240 C68 206 78 158 90 124 Z"
              fill={hairBackFill}
              stroke={hairStroke}
              strokeWidth="2.1"
              strokeLinejoin="round"
            />
            <path d="M84 156 C74 186 90 214 82 244 C78 260 85 274 92 280" fill="none" stroke={hairSheen} strokeWidth="2.2" opacity="0.34" strokeLinecap="round" />
            <path d="M196 156 C206 186 190 214 198 244 C202 260 195 274 188 280" fill="none" stroke={hairSheen} strokeWidth="2.2" opacity="0.34" strokeLinecap="round" />
          </g>
        )}
        {config.hairStyle === 'straight_long' && (
          <g>
            {/* Smooth rounded crown flowing naturally into sleek long hair behind shoulders */}
            <path
              d="M90 126 C90 80 190 80 190 126 C198 174 201 232 199 282 Q168 294 140 290 Q112 294 81 282 C79 232 82 174 90 126 Z"
              fill={hairBackFill}
              stroke={hairStroke}
              strokeWidth="2.1"
              strokeLinejoin="round"
            />
            <path d="M94 146 L89 276 M103 152 L99 282 M186 146 L191 276 M177 152 L181 282" stroke={hairSheen} strokeWidth="1.9" opacity="0.26" strokeLinecap="round" />
          </g>
        )}
        {config.hairStyle === 'curtain_bangs' && (
          <g>
            <path
              d="M90 126 C90 80 190 80 190 126 C204 166 206 226 196 270 C182 280 160 280 140 278 C120 280 98 280 84 270 C74 226 76 166 90 126 Z"
              fill={hairBackFill}
              stroke={hairStroke}
              strokeWidth="2.1"
              strokeLinejoin="round"
            />
            <path d="M86 164 Q78 214 90 262 M194 164 Q202 214 190 262" fill="none" stroke={hairSheen} strokeWidth="2.2" opacity="0.34" strokeLinecap="round" />
          </g>
        )}
        {config.hairStyle === 'wolf_cut' && (
          <path
            d="M90 126 C90 80 190 80 190 126 L206 174 L194 184 L204 226 L188 224 L192 264 L166 248 L140 260 L114 248 L88 264 L92 224 L76 226 L86 184 L74 174 Z"
            fill={hairBackFill}
            stroke={hairStroke}
            strokeWidth="2.1"
            strokeLinejoin="round"
          />
        )}
        {config.hairStyle === 'half_up' && (
          <g>
            <path
              d="M90 126 C90 82 190 82 190 126 C204 168 206 226 195 268 Q140 282 85 268 C74 226 76 168 90 126 Z"
              fill={hairBackFill}
              stroke={hairStroke}
              strokeWidth="2.1"
              strokeLinejoin="round"
            />
            <polygon points="140,92 121,82 121,100" fill={config.topColor} stroke={OUTLINE} strokeWidth="1.6" strokeLinejoin="round" />
            <polygon points="140,92 159,82 159,100" fill={config.topColor} stroke={OUTLINE} strokeWidth="1.6" strokeLinejoin="round" />
            <circle cx="140" cy="91" r="4.5" fill={topLight} stroke={OUTLINE} strokeWidth="1.5" />
          </g>
        )}
        {config.hairStyle === 'sleek_bob' && (
          <path
            d="M90 126 C90 82 190 82 190 126 L198 214 Q140 226 82 214 Z"
            fill={hairBackFill}
            stroke={hairStroke}
            strokeWidth="2.1"
            strokeLinejoin="round"
          />
        )}
        {config.hairStyle === 'bob' && (
          <path
            d="M90 126 C90 82 190 82 190 126 C198 156 197 180 190 194 L90 194 C83 180 82 156 90 126 Z"
            fill={hairBackFill}
            stroke={hairStroke}
            strokeWidth="2.1"
          />
        )}
        {config.hairStyle === 'high_bun' && (
          <g>
            <circle cx="140" cy="74" r="24" fill={hairBaseFill} stroke={hairStroke} strokeWidth="2.2" />
            <path d="M126 70 Q140 58 154 70" fill="none" stroke={hairLight} strokeWidth="2.8" strokeLinecap="round" opacity="0.48" />
            <rect x="122" y="88" width="36" height="8" rx="4" fill={config.topColor} stroke={OUTLINE} strokeWidth="1.8" />
          </g>
        )}
        {config.hairStyle === 'space_buns' && (
          <g>
            <circle cx="96" cy="86" r="19" fill={hairBaseFill} stroke={hairStroke} strokeWidth="2.2" />
            <circle cx="184" cy="86" r="19" fill={hairBaseFill} stroke={hairStroke} strokeWidth="2.2" />
            <path d="M88 80 Q96 72 104 80 M176 80 Q184 72 192 80" fill="none" stroke={hairLight} strokeWidth="2.6" strokeLinecap="round" opacity="0.48" />
          </g>
        )}
        {config.hairStyle === 'ponytail' && (
          <g>
            <path
              d="M168 112 C202 122 214 168 202 228 C196 226 188 214 188 198 C190 172 182 144 164 128 Z"
              fill={hairBaseFill}
              stroke={hairStroke}
              strokeWidth="2.2"
              strokeLinejoin="round"
            />
            <ellipse cx="170" cy="116" rx="8" ry="12" transform="rotate(20 170 116)" fill={config.topColor} stroke={OUTLINE} strokeWidth="1.8" />
          </g>
        )}
        {config.hairStyle === 'curly' && (
          <g fill={hairBaseFill} stroke={hairStroke} strokeWidth="2.1">
            <circle cx="94" cy="134" r="26" />
            <circle cx="186" cy="134" r="26" />
            <circle cx="88" cy="168" r="24" />
            <circle cx="192" cy="168" r="24" />
            <circle cx="98" cy="198" r="21" />
            <circle cx="182" cy="198" r="21" />
            <circle cx="140" cy="96" r="34" />
            <circle cx="114" cy="180" r="22" />
            <circle cx="166" cy="180" r="22" />
          </g>
        )}
        {config.hairStyle === 'braids' && (
          <g fill={hairBaseFill} stroke={hairStroke} strokeWidth="2.1">
            <ellipse cx="96" cy="176" rx="10" ry="12" />
            <ellipse cx="94" cy="196" rx="9.5" ry="12" />
            <ellipse cx="93" cy="216" rx="8.5" ry="11" />
            <ellipse cx="92" cy="236" rx="7.5" ry="10" />
            <ellipse cx="92" cy="252" rx="6" ry="9" />
            <rect x="86" y="242" width="12" height="5" rx="2.5" fill={config.topColor} />
            <ellipse cx="184" cy="176" rx="10" ry="12" />
            <ellipse cx="186" cy="196" rx="9.5" ry="12" />
            <ellipse cx="187" cy="216" rx="8.5" ry="11" />
            <ellipse cx="188" cy="236" rx="7.5" ry="10" />
            <ellipse cx="188" cy="252" rx="6" ry="9" />
            <rect x="182" y="242" width="12" height="5" rx="2.5" fill={config.topColor} />
          </g>
        )}
      </g>

      {/* LEGS (always rendered underneath pants/skirt) */}
      <g>
        {!isPlayfulPose && (
          <path
            d="M111 312 L106 436 L128 436 L133 312 Z"
            fill={config.skinTone}
            stroke={OUTLINE}
            strokeWidth="2.2"
            strokeLinejoin="round"
          />
        )}
        {isPlayfulPose && (
          <g>
            {/* Playfully raised bent left leg (thigh out, calf tucked toward right knee) */}
            <path
              d="M114 312 L74 358 Q70 368 80 374 L124 342 L133 312 Z"
              fill={config.skinTone}
              stroke={OUTLINE}
              strokeWidth="2.2"
              strokeLinejoin="round"
            />
            <path
              d="M78 362 L136 392 L138 408 L74 378 Z"
              fill={config.skinTone}
              stroke={OUTLINE}
              strokeWidth="2.1"
              strokeLinejoin="round"
            />
            {/* Tucked shoe on bent foot */}
            <path
              d="M132 386 Q149 384 150 400 L144 414 Q131 412 132 396 Z"
              fill={config.shoeColor}
              stroke={shoeEdge}
              strokeWidth="2"
              strokeLinejoin="round"
            />
            <path d="M144 390 L148 406" stroke="#F8FAFC" strokeWidth="2.6" strokeLinecap="round" />
          </g>
        )}
        <path
          d="M147 312 L152 436 L174 436 L169 312 Z"
          fill={config.skinTone}
          stroke={OUTLINE}
          strokeWidth="2.2"
          strokeLinejoin="round"
        />
        {/* Subtle knee highlights */}
        {showShortLegs && config.tightsStyle === 'none' && (
          <>
            {!isPlayfulPose && <ellipse cx="118" cy="368" rx="6" ry="4" fill={skinDark} opacity="0.32" />}
            <ellipse cx="162" cy="368" rx="6" ry="4" fill={skinDark} opacity="0.32" />
          </>
        )}
        {/* Tights / Hulahopke (burgundy lace, black lace, or sheer black) */}
        {config.tightsStyle !== 'none' && (
          <g pointerEvents="none">
            {!isPlayfulPose && (
              <path
                d="M111 312 L106 436 L128 436 L133 312 Z"
                fill={
                  config.tightsStyle === 'burgundy_lace'
                    ? 'url(#simsBurgundyLaceTights)'
                    : config.tightsStyle === 'black_lace'
                      ? 'url(#simsBlackLaceTights)'
                      : 'rgba(12, 12, 14, 0.44)'
                }
              />
            )}
            <path
              d="M147 312 L152 436 L174 436 L169 312 Z"
              fill={
                config.tightsStyle === 'burgundy_lace'
                  ? 'url(#simsBurgundyLaceTights)'
                  : config.tightsStyle === 'black_lace'
                    ? 'url(#simsBlackLaceTights)'
                    : 'rgba(12, 12, 14, 0.44)'
              }
            />
          </g>
        )}
        {/* Thigh Moon Tattoo */}
        {hasTat('thigh_moon') && showShortLegs && (
          <g transform="translate(154, 336)">
            <path
              d="M6 0 A8 8 0 1 0 6 16 A6 6 0 1 1 6 0 Z"
              fill="#1E293B"
              opacity="0.78"
            />
            <circle cx="11" cy="5" r="1.2" fill="#1E293B" opacity="0.78" />
            <circle cx="13" cy="11" r="0.9" fill="#1E293B" opacity="0.78" />
          </g>
        )}
      </g>

      {/* BOTTOMS (hidden when wearing a dress) */}
      {!isDress && config.bottomStyle === 'jeans' && (
        <g>
          <path
            d="M100 282 L180 282 L176 436 L151 436 L140 330 L129 436 L104 436 Z"
            fill={config.bottomColor}
            stroke={OUTLINE}
            strokeWidth="2.4"
            strokeLinejoin="round"
          />
          <path d="M101 292 L179 292" stroke={bottomDark} strokeWidth="2" />
          <path d="M140 282 L140 318" stroke={bottomDark} strokeWidth="1.8" />
          <circle cx="140" cy="287" r="2.2" fill="#EAB308" />
        </g>
      )}
      {!isDress && config.bottomStyle === 'baggy_jeans' && (
        <g>
          {/* Relaxed low/mid-rise wide-leg washed baggy jeans */}
          <path
            d="M100 280 L180 280 L187 336 L186 438 L149 438 L140 338 L131 438 L94 438 L93 336 Z"
            fill={config.bottomColor}
            stroke={OUTLINE}
            strokeWidth="2.3"
            strokeLinejoin="round"
          />
          {/* Waistband & belt loops */}
          <path d="M100 289 L180 289" stroke={bottomDark} strokeWidth="1.9" />
          <path d="M114 280 L114 290 M128 280 L128 290 M152 280 L152 290 M166 280 L166 290" stroke={bottomDark} strokeWidth="1.6" />
          {/* Curved front pockets & fly */}
          <path d="M102 294 Q114 306 119 290 M178 294 Q166 306 161 290" fill="none" stroke={bottomDark} strokeWidth="1.6" />
          <path d="M140 280 L140 320" stroke={bottomDark} strokeWidth="1.7" />
          <circle cx="140" cy="285" r="2.2" fill="#94A3B8" stroke={OUTLINE} strokeWidth="0.7" />
          {/* Subtle wide-leg denim folds & light wash sheen */}
          <path d="M106 332 L102 426 M124 344 L122 426 M156 344 L158 426 M174 332 L178 426" fill="none" stroke={bottomLight} strokeWidth="2.2" opacity="0.38" strokeLinecap="round" />
          <path d="M95 430 L130 430 M150 430 L185 430" stroke={bottomDark} strokeWidth="1.6" opacity="0.6" />
        </g>
      )}
      {!isDress && config.bottomStyle === 'skirt' && (
        <g>
          <path
            d="M102 280 L178 280 L196 348 Q140 362 84 348 Z"
            fill={config.bottomColor}
            stroke={OUTLINE}
            strokeWidth="2.4"
            strokeLinejoin="round"
          />
          <path d="M124 282 L112 352 M140 282 L140 356 M156 282 L168 352" stroke={bottomLight} strokeWidth="1.5" opacity="0.45" />
          <path d="M102 288 L178 288" stroke={bottomDark} strokeWidth="2.2" />
        </g>
      )}
      {!isDress && config.bottomStyle === 'pleated_skirt' && (
        <g>
          <path
            d="M101 280 L179 280 L200 352 Q140 362 80 352 Z"
            fill={config.bottomColor}
            stroke={OUTLINE}
            strokeWidth="2.3"
            strokeLinejoin="round"
          />
          {/* Waistband */}
          <rect x="101" y="280" width="78" height="9" rx="2" fill={bottomDark} stroke={OUTLINE} strokeWidth="1.8" />
          {/* Crisp pleats */}
          <path d="M111 289 L94 352 M122 289 L112 354 M134 289 L130 356 M146 289 L150 356 M158 289 L168 354 M169 289 L186 352" stroke={bottomDark} strokeWidth="2.2" opacity="0.72" />
          <path d="M115 292 L99 351 M127 292 L118 353 M153 292 L162 353 M165 292 L181 351" stroke={bottomLight} strokeWidth="1.2" opacity="0.38" />
        </g>
      )}
      {!isDress && config.bottomStyle === 'mini_skirt' && (
        <g>
          <path
            d="M102 281 L178 281 L186 332 Q140 340 94 332 Z"
            fill={config.bottomColor}
            stroke={OUTLINE}
            strokeWidth="2.3"
            strokeLinejoin="round"
          />
          <path d="M102 289 L178 289" stroke={bottomDark} strokeWidth="2.2" />
          {/* Chic side slit */}
          <path d="M164 316 L168 335 L161 335 Z" fill={config.skinTone} stroke={OUTLINE} strokeWidth="1.4" />
          {/* Belt loops & silver button */}
          <circle cx="140" cy="285" r="2.2" fill="#CBD5E1" stroke={OUTLINE} strokeWidth="0.9" />
          <path d="M118 281 L118 291 M162 281 L162 291" stroke={bottomLight} strokeWidth="2" opacity="0.65" />
        </g>
      )}
      {!isDress && config.bottomStyle === 'midi_skirt' && (
        <g>
          {/* Flowing knee-length skirt */}
          <path
            d="M102 280 L178 280 L196 340 Q206 372 204 384 Q186 392 170 385 Q155 394 140 387 Q125 394 110 385 Q94 392 76 384 Q74 372 84 340 Z"
            fill={config.bottomColor}
            stroke={OUTLINE}
            strokeWidth="2.3"
            strokeLinejoin="round"
          />
          <rect x="102" y="280" width="76" height="8" rx="2" fill={bottomDark} stroke={OUTLINE} strokeWidth="1.6" />
          <path d="M118 289 C110 326 102 356 98 384 M134 289 C130 326 128 358 126 387 M146 289 C150 326 152 358 154 387 M162 289 C170 326 178 356 182 384" fill="none" stroke={bottomLight} strokeWidth="1.8" opacity="0.4" />
        </g>
      )}
      {!isDress && config.bottomStyle === 'satin_skirt' && (
        <g>
          {/* Sleek silky bias-cut knee-length skirt */}
          <path
            d="M103 280 L177 280 C184 316 190 352 192 384 Q166 394 140 388 Q114 394 88 384 C90 352 96 316 103 280 Z"
            fill={config.bottomColor}
            stroke={OUTLINE}
            strokeWidth="2.2"
            strokeLinejoin="round"
          />
          <path
            d="M103 280 L177 280 C184 316 190 352 192 384 Q166 394 140 388 Q114 394 88 384 C90 352 96 316 103 280 Z"
            fill="url(#simsSatinSheen)"
          />
          <path d="M126 286 Q116 334 114 384 M156 286 Q166 334 170 384" fill="none" stroke="#FFFFFF" strokeWidth="2.2" opacity="0.22" strokeLinecap="round" />
        </g>
      )}
      {!isDress && config.bottomStyle === 'cargo' && (
        <g>
          <path
            d="M99 282 L181 282 L180 434 L149 434 L140 326 L131 434 L100 434 Z"
            fill={config.bottomColor}
            stroke={OUTLINE}
            strokeWidth="2.4"
            strokeLinejoin="round"
          />
          <rect x="99" y="346" width="14" height="24" rx="2.5" fill={bottomDark} stroke={OUTLINE} strokeWidth="1.6" />
          <rect x="167" y="346" width="14" height="24" rx="2.5" fill={bottomDark} stroke={OUTLINE} strokeWidth="1.6" />
          <path d="M100 291 L180 291" stroke={bottomDark} strokeWidth="2.4" />
        </g>
      )}
      {!isDress && config.bottomStyle === 'denim_jorts' && (
        <g>
          {/* Baggy mid-blue knee-length denim jorts */}
          <path
            d={
              isPlayfulPose
                ? 'M100 280 L180 280 L187 382 L149 382 L140 324 L95 368 L69 348 L92 310 Z'
                : 'M100 280 L180 280 L186 382 L149 382 L140 324 L131 382 L94 382 Z'
            }
            fill={config.bottomColor}
            stroke={OUTLINE}
            strokeWidth="2.3"
            strokeLinejoin="round"
          />
          <path d="M100 289 L180 289" stroke={bottomDark} strokeWidth="2" />
          <path d="M103 294 Q115 306 121 290 M177 294 Q165 306 159 290" fill="none" stroke={bottomDark} strokeWidth="1.6" />
          <path d="M140 280 L140 318" stroke={bottomDark} strokeWidth="1.7" />
          <circle cx="140" cy="285" r="2.2" fill="#CBD5E1" stroke={OUTLINE} strokeWidth="0.7" />
          <path d={isPlayfulPose ? 'M72 346 L96 364 M150 375 L184 375' : 'M96 375 L130 375 M150 375 L184 375'} stroke={bottomDark} strokeWidth="1.8" opacity="0.65" />
          <path d="M158 320 L160 368 M174 320 L176 368" fill="none" stroke={bottomLight} strokeWidth="2" opacity="0.35" strokeLinecap="round" />
        </g>
      )}
      {!isDress && config.bottomStyle === 'palazzo_pants' && (
        <g>
          {/* High-waisted draped black wide balloon/palazzo trousers */}
          <path
            d="M101 274 L179 274 C198 320 202 380 184 432 L150 434 L140 338 L130 434 L96 432 C78 380 82 320 101 274 Z"
            fill={config.bottomColor}
            stroke={OUTLINE}
            strokeWidth="2.3"
            strokeLinejoin="round"
          />
          <rect x="101" y="274" width="78" height="10" rx="2" fill={bottomDark} stroke={OUTLINE} strokeWidth="1.8" />
          <path d="M116 286 C100 330 96 382 106 426 M164 286 C180 330 184 382 174 426" fill="none" stroke={bottomLight} strokeWidth="2" opacity="0.36" strokeLinecap="round" />
        </g>
      )}
      {!isDress && config.bottomStyle === 'shorts' && (
        <g>
          <path
            d="M101 282 L179 282 L177 328 L149 328 L140 306 L131 328 L103 328 Z"
            fill={config.bottomColor}
            stroke={OUTLINE}
            strokeWidth="2.4"
            strokeLinejoin="round"
          />
          <path d="M102 290 L178 290" stroke={bottomDark} strokeWidth="2" />
          <path d="M103 322 L131 322 M149 322 L177 322" stroke="#F8FAFC" strokeWidth="1.4" opacity="0.35" strokeDasharray="3 2" />
        </g>
      )}
      {!isDress && config.bottomStyle === 'joggers' && (
        <g>
          <path
            d="M100 282 L180 282 L177 424 L152 424 L140 326 L128 424 L103 424 Z"
            fill={config.bottomColor}
            stroke={OUTLINE}
            strokeWidth="2.4"
            strokeLinejoin="round"
          />
          <rect x="103" y="420" width="25" height="12" rx="4" fill={bottomDark} stroke={OUTLINE} strokeWidth="2" />
          <rect x="152" y="420" width="25" height="12" rx="4" fill={bottomDark} stroke={OUTLINE} strokeWidth="2" />
          <path d="M136 286 Q132 302 135 314 M144 286 Q148 302 145 314" stroke="#F3F4F6" strokeWidth="1.8" fill="none" strokeLinecap="round" />
        </g>
      )}

      {/* SHOES & BOOTS (always rendered cleanly over legs/pants) */}
      {config.shoeStyle === 'sneakers' && (
        <g>
          {!isPlayfulPose && (
            <>
              <path d="M100 434 L130 434 L130 456 Q104 460 88 453 Q86 442 100 434 Z" fill={config.shoeColor} stroke={shoeEdge} strokeWidth="2.2" strokeLinejoin="round" />
              <path d="M88 451 L130 451 L130 457 Q105 460 88 456 Z" fill="#F8FAFC" stroke={OUTLINE} strokeWidth="1.6" />
              <path d="M97 440 L118 442" stroke="#F8FAFC" strokeWidth="2.2" opacity="0.82" strokeLinecap="round" />
            </>
          )}
          <path d="M150 434 L180 434 Q194 442 192 453 Q176 460 150 456 Z" fill={config.shoeColor} stroke={shoeEdge} strokeWidth="2.2" strokeLinejoin="round" />
          <path d="M150 451 L192 451 L192 456 Q175 460 150 457 Z" fill="#F8FAFC" stroke={OUTLINE} strokeWidth="1.6" />
          <path d="M162 442 L183 440" stroke="#F8FAFC" strokeWidth="2.2" opacity="0.82" strokeLinecap="round" />
        </g>
      )}
      {config.shoeStyle === 'boots' && (
        <g>
          <path d="M102 404 L130 404 L130 458 L89 458 Q87 444 102 435 Z" fill={config.shoeColor} stroke={shoeEdge} strokeWidth="2.2" strokeLinejoin="round" />
          <path d="M150 404 L178 404 L178 435 Q193 444 191 458 L150 458 Z" fill={config.shoeColor} stroke={shoeEdge} strokeWidth="2.2" strokeLinejoin="round" />
          <path d="M89 452 L130 452 M150 452 L191 452" stroke="#18181B" strokeWidth="3.2" />
          <path d="M109 412 L108 436 M171 412 L172 436" stroke={shoeLight} strokeWidth="2" opacity="0.6" strokeLinecap="round" />
        </g>
      )}
      {config.shoeStyle === 'ankle_boots' && (
        <g>
          <path d="M103 422 L130 422 L130 456 L118 456 L117 450 L90 455 Q88 443 103 437 Z" fill={config.shoeColor} stroke={shoeEdge} strokeWidth="2.1" strokeLinejoin="round" />
          <path d="M150 422 L177 422 L177 437 Q192 443 190 455 L163 450 L162 456 L150 456 Z" fill={config.shoeColor} stroke={shoeEdge} strokeWidth="2.1" strokeLinejoin="round" />
          <path d="M108 426 L108 440 M172 426 L172 440" stroke={shoeLight} strokeWidth="1.8" opacity="0.6" strokeLinecap="round" />
          <path d="M119 423 L119 442 M161 423 L161 442" stroke={shoeDark} strokeWidth="1.6" />
        </g>
      )}
      {config.shoeStyle === 'chelsea_boots' && (
        <g>
          {/* Pull tabs */}
          <rect x="125" y="405" width="4" height="8" rx="1.5" fill={shoeDark} stroke={shoeEdge} strokeWidth="1" />
          <rect x="151" y="405" width="4" height="8" rx="1.5" fill={shoeDark} stroke={shoeEdge} strokeWidth="1" />
          <path d="M102 412 L130 412 L130 458 L88 458 Q86 443 102 436 Z" fill={config.shoeColor} stroke={shoeEdge} strokeWidth="2.2" strokeLinejoin="round" />
          <path d="M150 412 L178 412 L178 436 Q194 443 192 458 L150 458 Z" fill={config.shoeColor} stroke={shoeEdge} strokeWidth="2.2" strokeLinejoin="round" />
          {/* Elastic side panels */}
          <rect x="111" y="416" width="9" height="22" rx="4" fill="#18181B" opacity="0.65" stroke={shoeLight} strokeWidth="0.9" />
          <rect x="160" y="416" width="9" height="22" rx="4" fill="#18181B" opacity="0.65" stroke={shoeLight} strokeWidth="0.9" />
          {/* Chunky lug sole */}
          <path d="M87 451 L130 451 L130 459 L87 459 Z M150 451 L193 451 L193 459 L150 459 Z" fill="#0F1014" stroke="#2D333F" strokeWidth="1" />
        </g>
      )}
      {config.shoeStyle === 'combat_boots' && (
        <g>
          {/* Tall laced Martinke shaft */}
          <path d="M101 392 L131 392 L130 459 L86 459 Q84 442 101 433 Z" fill={config.shoeColor} stroke={shoeEdge} strokeWidth="2.2" strokeLinejoin="round" />
          <path d="M149 392 L179 392 L179 433 Q196 442 194 459 L150 459 Z" fill={config.shoeColor} stroke={shoeEdge} strokeWidth="2.2" strokeLinejoin="round" />
          {/* Thick chunky sole + signature yellow welt stitch */}
          <path d="M85 450 L130 450 L130 460 L85 460 Z M150 450 L195 450 L195 460 L150 460 Z" fill="#0D0E12" />
          <path d="M86 450 L130 450 M150 450 L194 450" stroke="#EAB308" strokeWidth="1.6" strokeDasharray="3 2" />
          {/* Criss-cross laces */}
          <g stroke="#CBD5E1" strokeWidth="1.5" strokeLinecap="round" opacity="0.88">
            <path d="M102 400 L114 405 M102 408 L114 413 M102 416 L114 421 M102 424 L114 429" />
            <path d="M178 400 L166 405 M178 408 L166 413 M178 416 L166 421 M178 424 L166 429" />
          </g>
          <path d="M122 396 L122 444 M158 396 L158 444" stroke={shoeLight} strokeWidth="2" opacity="0.48" strokeLinecap="round" />
        </g>
      )}
      {config.shoeStyle === 'knee_boots' && (
        <g>
          {/* Sleek knee-high boots reaching knee */}
          <path d="M104 358 L131 358 L130 459 L118 459 L118 448 L86 455 Q85 441 102 434 Z" fill={config.shoeColor} stroke={shoeEdge} strokeWidth="2.2" strokeLinejoin="round" />
          <path d="M149 358 L176 358 L178 434 Q195 441 194 455 L162 448 L162 459 L150 459 Z" fill={config.shoeColor} stroke={shoeEdge} strokeWidth="2.2" strokeLinejoin="round" />
          {/* Top collar rim */}
          <path d="M104 360 Q117 365 131 360 M149 360 Q163 365 176 360" fill="none" stroke={shoeLight} strokeWidth="2.2" opacity="0.65" />
          {/* Glossy vertical leather highlight */}
          <path d="M111 366 L108 434 M169 366 L172 434" stroke={shoeLight} strokeWidth="3.2" opacity="0.5" strokeLinecap="round" />
          {/* Sole edge */}
          <path d="M86 453 L118 447 M162 447 L194 453" stroke="#0E0F13" strokeWidth="2.6" />
        </g>
      )}
      {config.shoeStyle === 'overknee_boots' && (
        <g>
          {/* Dramatic over-the-knee boots */}
          <path d="M104 328 L133 328 L130 459 L118 459 L118 448 L85 456 Q85 442 102 434 Z" fill={config.shoeColor} stroke={shoeEdge} strokeWidth="2.2" strokeLinejoin="round" />
          <path d="M147 328 L176 328 L178 434 Q195 442 195 456 L162 448 L162 459 L150 459 Z" fill={config.shoeColor} stroke={shoeEdge} strokeWidth="2.2" strokeLinejoin="round" />
          {/* Top tie-band cuff */}
          <path d="M104 332 Q119 338 133 332 M147 332 Q161 338 176 332" fill="none" stroke={shoeLight} strokeWidth="2.4" opacity="0.72" />
          <path d="M104 334 L98 345 M176 334 L182 345" stroke={shoeLight} strokeWidth="1.6" strokeLinecap="round" opacity="0.8" />
          {/* Long sleek sheen */}
          <path d="M111 340 L108 434 M169 340 L172 434" stroke={shoeLight} strokeWidth="3.4" opacity="0.45" strokeLinecap="round" />
          <path d="M85 453 L118 447 M162 447 L195 453" stroke="#0E0F13" strokeWidth="2.6" />
        </g>
      )}
      {config.shoeStyle === 'heeled_boots' && (
        <g>
          {/* Chic pointed ankle boots on tall stiletto/block heel */}
          <path d="M103 402 L130 402 L129 459 L123 459 L120 443 L85 456 Q83 445 103 433 Z" fill={config.shoeColor} stroke={shoeEdge} strokeWidth="2.2" strokeLinejoin="round" />
          <path d="M150 402 L177 402 L177 433 Q197 445 195 456 L160 443 L157 459 L151 459 Z" fill={config.shoeColor} stroke={shoeEdge} strokeWidth="2.2" strokeLinejoin="round" />
          {/* Side metal zipper & sheen */}
          <path d="M122 406 L122 438 M158 406 L158 438" stroke="#CBD5E1" strokeWidth="1.4" strokeDasharray="2 2" opacity="0.75" />
          <path d="M108 408 L106 436 M172 408 L174 436" stroke={shoeLight} strokeWidth="2.6" opacity="0.55" strokeLinecap="round" />
        </g>
      )}
      {config.shoeStyle === 'cowboy_boots' && (
        <g>
          {/* Western V-dip collar cowboy boots */}
          <path d="M101 386 Q116 396 131 386 L130 457 L119 457 L117 447 L84 454 Q83 442 101 434 Z" fill={config.shoeColor} stroke={shoeEdge} strokeWidth="2.2" strokeLinejoin="round" />
          <path d="M149 386 Q164 396 179 386 L179 434 Q197 442 196 454 L163 447 L161 457 L150 457 Z" fill={config.shoeColor} stroke={shoeEdge} strokeWidth="2.2" strokeLinejoin="round" />
          {/* Decorative Western stitch pattern */}
          <path d="M107 402 Q116 410 125 402 M109 412 Q116 418 123 412" fill="none" stroke="#EAB308" strokeWidth="1.5" opacity="0.75" strokeLinecap="round" />
          <path d="M155 402 Q164 410 173 402 M157 412 Q164 418 171 412" fill="none" stroke="#EAB308" strokeWidth="1.5" opacity="0.75" strokeLinecap="round" />
          <path d="M84 452 L117 446 M163 446 L196 452" stroke="#3B2518" strokeWidth="2.6" />
        </g>
      )}
      {config.shoeStyle === 'suede_boots' && (
        <g>
          {/* Soft slouchy mid-calf suede boots */}
          <path d="M100 388 L131 388 C134 402 128 416 131 432 L130 457 L88 457 Q86 443 101 434 C98 418 104 402 100 388 Z" fill={config.shoeColor} stroke={shoeEdge} strokeWidth="2.1" strokeLinejoin="round" />
          <path d="M149 388 L180 388 C176 402 182 418 179 434 Q194 443 192 457 L150 457 L149 432 C152 416 146 402 149 388 Z" fill={config.shoeColor} stroke={shoeEdge} strokeWidth="2.1" strokeLinejoin="round" />
          {/* Cozy horizontal slouch creases */}
          <path d="M102 402 Q116 407 129 402 M103 416 Q116 421 129 415 M102 428 Q116 433 129 427" fill="none" stroke={shoeLight} strokeWidth="1.8" opacity="0.48" strokeLinecap="round" />
          <path d="M151 402 Q164 407 178 402 M151 415 Q164 421 177 416 M151 427 Q164 433 178 428" fill="none" stroke={shoeLight} strokeWidth="1.8" opacity="0.48" strokeLinecap="round" />
          <path d="M88 452 L130 452 M150 452 L192 452" stroke={shoeDark} strokeWidth="3" />
        </g>
      )}
      {config.shoeStyle === 'knee_heeled' && (
        <g>
          {/* Sleek tall glossy leather knee-high heeled boots */}
          <path d="M104 358 L131 358 L130 459 L123 459 L120 442 L84 456 Q83 443 102 433 Z" fill={config.shoeColor} stroke={shoeEdge} strokeWidth="2.2" strokeLinejoin="round" />
          <path d="M149 358 L176 358 L178 433 Q197 443 196 456 L160 442 L157 459 L150 459 Z" fill={config.shoeColor} stroke={shoeEdge} strokeWidth="2.2" strokeLinejoin="round" />
          {/* Polished vertical leather reflection */}
          <path d="M104 358 L131 358 L130 452 L102 435 Z" fill="url(#simsLeatherSheen)" />
          <path d="M149 358 L176 358 L178 435 L150 452 Z" fill="url(#simsLeatherSheen)" />
          <path d="M104 360 Q117 365 131 360 M149 360 Q163 365 176 360" fill="none" stroke={shoeLight} strokeWidth="2" opacity="0.7" />
        </g>
      )}
      {config.shoeStyle === 'buckled_knee' && (
        <g>
          {/* Edgy leather moto knee-high boots with chunky sole & double buckles */}
          <path d="M102 360 L131 360 L130 459 L86 459 Q84 443 101 434 Z" fill={config.shoeColor} stroke={shoeEdge} strokeWidth="2.2" strokeLinejoin="round" />
          <path d="M149 360 L178 360 L179 434 Q196 443 194 459 L150 459 Z" fill={config.shoeColor} stroke={shoeEdge} strokeWidth="2.2" strokeLinejoin="round" />
          <path d="M102 360 L131 360 L130 450 L101 434 Z M149 360 L178 360 L179 434 L150 450 Z" fill="url(#simsLeatherSheen)" />
          {/* Built-in double silver moto buckles */}
          <path d="M102 374 L131 374 M101 428 L130 428 M149 374 L178 374 M150 428 L179 428" stroke="#0C0C0C" strokeWidth="4.2" />
          <rect x="103" y="371" width="7" height="6" rx="1" fill="none" stroke="#CBD5E1" strokeWidth="1.6" />
          <rect x="102" y="425" width="7" height="6" rx="1" fill="none" stroke="#CBD5E1" strokeWidth="1.6" />
          <rect x="170" y="371" width="7" height="6" rx="1" fill="none" stroke="#CBD5E1" strokeWidth="1.6" />
          <rect x="171" y="425" width="7" height="6" rx="1" fill="none" stroke="#CBD5E1" strokeWidth="1.6" />
          <path d="M85 451 L130 451 L130 460 L85 460 Z M150 451 L195 451 L195 460 L150 460 Z" fill="#0B0B0B" />
        </g>
      )}
      {config.shoeStyle === 'overknee_heeled' && (
        <g>
          {/* Dramatic fitted glossy leather thigh/over-the-knee stiletto boots */}
          <path d="M104 326 L133 326 L130 459 L123 459 L120 441 L84 456 Q82 443 102 433 Z" fill={config.shoeColor} stroke={shoeEdge} strokeWidth="2.2" strokeLinejoin="round" />
          <path d="M147 326 L176 326 L178 433 Q198 443 196 456 L160 441 L157 459 L150 459 Z" fill={config.shoeColor} stroke={shoeEdge} strokeWidth="2.2" strokeLinejoin="round" />
          <path d="M104 326 L133 326 L130 445 L102 433 Z M147 326 L176 326 L178 433 L150 445 Z" fill="url(#simsLeatherSheen)" />
          <path d="M104 330 Q119 336 133 330 M147 330 Q161 336 176 330" fill="none" stroke={shoeLight} strokeWidth="2.2" opacity="0.72" />
          <path d="M111 336 L108 432 M169 336 L172 432" stroke="#FFFFFF" strokeWidth="1.9" opacity="0.28" strokeLinecap="round" />
        </g>
      )}
      {config.shoeStyle === 'platform_boots' && (
        <g>
          {/* Trendy chunky leather platform heeled ankle boots */}
          <path d="M102 400 L130 400 L130 459 L118 459 L116 443 L92 449 L92 459 L84 459 Q82 444 102 433 Z" fill={config.shoeColor} stroke={shoeEdge} strokeWidth="2.2" strokeLinejoin="round" />
          <path d="M150 400 L178 400 L178 433 Q198 444 196 459 L188 459 L188 449 L164 443 L162 459 L150 459 Z" fill={config.shoeColor} stroke={shoeEdge} strokeWidth="2.2" strokeLinejoin="round" />
          <path d="M102 400 L130 400 L130 442 L102 434 Z M150 400 L178 400 L178 434 L150 442 Z" fill="url(#simsLeatherSheen)" />
          {/* Chunky front platform base */}
          <rect x="83" y="451" width="16" height="9" rx="2" fill="#0B0B0B" stroke="#333333" strokeWidth="1" />
          <rect x="181" y="451" width="16" height="9" rx="2" fill="#0B0B0B" stroke="#333333" strokeWidth="1" />
        </g>
      )}
      {config.shoeStyle === 'sock_boots' && (
        <g>
          {/* Ultra-fitted sleek ankle sock boots on sculpted block heel */}
          <path d="M105 398 L129 398 L129 459 L119 459 L118 442 L84 456 Q83 444 104 435 Z" fill={config.shoeColor} stroke={shoeEdge} strokeWidth="2.1" strokeLinejoin="round" />
          <path d="M151 398 L175 398 L176 435 Q197 444 196 456 L162 442 L161 459 L151 459 Z" fill={config.shoeColor} stroke={shoeEdge} strokeWidth="2.1" strokeLinejoin="round" />
          <path d="M106 402 Q117 406 128 402 M152 402 Q163 406 174 402" fill="none" stroke={shoeLight} strokeWidth="1.9" opacity="0.65" />
          <path d="M111 406 L109 435 M169 406 L171 435" stroke={shoeLight} strokeWidth="2" opacity="0.45" strokeLinecap="round" />
        </g>
      )}
      {config.shoeStyle === 'lace_heel_boots' && (
        <g>
          {/* Feminine leather lace-up ankle boots on tall heel */}
          <path d="M102 396 L130 396 L129 459 L123 459 L120 442 L85 456 Q84 443 102 433 Z" fill={config.shoeColor} stroke={shoeEdge} strokeWidth="2.2" strokeLinejoin="round" />
          <path d="M150 396 L178 396 L178 433 Q196 443 195 456 L160 442 L157 459 L151 459 Z" fill={config.shoeColor} stroke={shoeEdge} strokeWidth="2.2" strokeLinejoin="round" />
          <path d="M102 396 L130 396 L130 440 L102 433 Z M150 396 L178 396 L178 433 L150 440 Z" fill="url(#simsLeatherSheen)" />
          <g stroke="#D4D4D8" strokeWidth="1.4" strokeLinecap="round" opacity="0.9">
            <path d="M102 403 L113 407 M102 411 L113 415 M102 419 L113 423 M102 427 L113 431" />
            <path d="M178 403 L167 407 M178 411 L167 415 M178 419 L167 423 M178 427 L167 431" />
          </g>
        </g>
      )}
      {config.shoeStyle === 'heels' && (
        <g>
          <path d="M106 436 L128 436 L128 458 L122 458 L120 448 L92 458 Q88 451 106 436 Z" fill={config.shoeColor} stroke={shoeEdge} strokeWidth="2.2" strokeLinejoin="round" />
          <path d="M152 436 L174 436 Q192 451 188 458 L160 448 L158 458 L152 458 Z" fill={config.shoeColor} stroke={shoeEdge} strokeWidth="2.2" strokeLinejoin="round" />
        </g>
      )}
      {config.shoeStyle === 'loafers' && (
        <g>
          <path d="M102 434 L129 434 L129 456 Q104 459 90 454 Q90 444 102 434 Z" fill={config.shoeColor} stroke={shoeEdge} strokeWidth="2.2" />
          <path d="M151 434 L178 434 Q190 444 190 454 Q176 459 151 456 Z" fill={config.shoeColor} stroke={shoeEdge} strokeWidth="2.2" />
          <rect x="97" y="443" width="12" height="4" rx="2" fill={shoeLight} />
          <rect x="171" y="443" width="12" height="4" rx="2" fill={shoeLight} />
        </g>
      )}

      {/* CUSTOMIZABLE BOOT DETAILS OVERLAY */}
      {isBootShoe(config.shoeStyle) && config.bootDetail === 'buckles' && (
        <g>
          <path d={`M101 ${bootMetrics.ankleY} L130 ${bootMetrics.ankleY} M150 ${bootMetrics.ankleY} L179 ${bootMetrics.ankleY}`} stroke="#0D0D0D" strokeWidth="4.4" />
          <rect x="103" y={bootMetrics.ankleY - 3.5} width="8" height="7" rx="1.2" fill="none" stroke="#E2E8F0" strokeWidth="1.9" />
          <rect x="169" y={bootMetrics.ankleY - 3.5} width="8" height="7" rx="1.2" fill="none" stroke="#E2E8F0" strokeWidth="1.9" />
          {bootMetrics.topY < 395 && (
            <>
              <path d={`M103 ${bootMetrics.strapY} L131 ${bootMetrics.strapY} M149 ${bootMetrics.strapY} L177 ${bootMetrics.strapY}`} stroke="#0D0D0D" strokeWidth="4" />
              <rect x="105" y={bootMetrics.strapY - 3.2} width="7.5" height="6.4" rx="1.2" fill="none" stroke="#E2E8F0" strokeWidth="1.7" />
              <rect x="167.5" y={bootMetrics.strapY - 3.2} width="7.5" height="6.4" rx="1.2" fill="none" stroke="#E2E8F0" strokeWidth="1.7" />
            </>
          )}
        </g>
      )}
      {isBootShoe(config.shoeStyle) && config.bootDetail === 'chains' && (
        <g fill="none" stroke="#D4AF37" strokeWidth="2" strokeDasharray="3 1.5" strokeLinecap="round">
          <path d={`M101 ${bootMetrics.ankleY - 3} Q116 ${bootMetrics.ankleY + 9} 130 ${bootMetrics.ankleY - 3}`} />
          <path d={`M150 ${bootMetrics.ankleY - 3} Q164 ${bootMetrics.ankleY + 9} 179 ${bootMetrics.ankleY - 3}`} />
          <path d={`M102 ${bootMetrics.ankleY - 9} Q116 ${bootMetrics.ankleY + 2} 130 ${bootMetrics.ankleY - 9}`} stroke="#E2E8F0" strokeWidth="1.5" />
          <path d={`M150 ${bootMetrics.ankleY - 9} Q164 ${bootMetrics.ankleY + 2} 178 ${bootMetrics.ankleY - 9}`} stroke="#E2E8F0" strokeWidth="1.5" />
        </g>
      )}
      {isBootShoe(config.shoeStyle) && config.bootDetail === 'zipper' && (
        <g>
          <path d={`M122 ${bootMetrics.topY + 4} L122 442 M158 ${bootMetrics.topY + 4} L158 442`} stroke="#CBD5E1" strokeWidth="2.2" strokeDasharray="2.2 1.8" />
          <rect x="120.2" y={bootMetrics.topY + 5} width="3.6" height="6" rx="1" fill="#F1F5F9" stroke="#334155" strokeWidth="0.6" />
          <rect x="156.2" y={bootMetrics.topY + 5} width="3.6" height="6" rx="1" fill="#F1F5F9" stroke="#334155" strokeWidth="0.6" />
        </g>
      )}
      {isBootShoe(config.shoeStyle) && config.bootDetail === 'pearls' && (
        <g fill="#FFFDF8" stroke="#CBD5E1" strokeWidth="0.7">
          {[104, 110, 116, 122, 128].map((px) => (
            <circle key={`lp-${px}`} cx={px} cy={bootMetrics.topY + 5} r="2.5" />
          ))}
          {[152, 158, 164, 170, 176].map((px) => (
            <circle key={`rp-${px}`} cx={px} cy={bootMetrics.topY + 5} r="2.5" />
          ))}
          <circle cx="105" cy={bootMetrics.ankleY} r="2.1" />
          <circle cx="175" cy={bootMetrics.ankleY} r="2.1" />
        </g>
      )}
      {isBootShoe(config.shoeStyle) && config.bootDetail === 'fur_trim' && (
        <g fill="#F4EDE2" stroke="#D6C7B2" strokeWidth="1.2">
          <rect x="99" y={bootMetrics.topY - 3} width="35" height={bootMetrics.furH} rx={bootMetrics.furH / 2} />
          <rect x="146" y={bootMetrics.topY - 3} width="35" height={bootMetrics.furH} rx={bootMetrics.furH / 2} />
          <path d={`M105 ${bootMetrics.topY + 2} Q116 ${bootMetrics.topY + 6} 127 ${bootMetrics.topY + 2} M153 ${bootMetrics.topY + 2} Q164 ${bootMetrics.topY + 6} 175 ${bootMetrics.topY + 2}`} fill="none" stroke="#CBBAA0" strokeWidth="1.1" opacity="0.65" />
        </g>
      )}
      {isBootShoe(config.shoeStyle) && config.bootDetail === 'white_socks' && (
        <g>
          {/* Scrunched cozy white ribbed knit socks peeking right above boots */}
          <path
            d={`M103 ${bootMetrics.topY - 12} Q117 ${bootMetrics.topY - 15} 131 ${bootMetrics.topY - 12} L132 ${bootMetrics.topY + 4} Q117 ${bootMetrics.topY + 8} 102 ${bootMetrics.topY + 4} Z`}
            fill="#F6F5F1"
            stroke="#C7C4BC"
            strokeWidth="1.5"
            strokeLinejoin="round"
          />
          <path
            d={`M149 ${bootMetrics.topY - 12} Q163 ${bootMetrics.topY - 15} 177 ${bootMetrics.topY - 12} L178 ${bootMetrics.topY + 4} Q163 ${bootMetrics.topY + 8} 148 ${bootMetrics.topY + 4} Z`}
            fill="#F6F5F1"
            stroke="#C7C4BC"
            strokeWidth="1.5"
            strokeLinejoin="round"
          />
          {/* Subtle ribbed folds */}
          <path
            d={`M105 ${bootMetrics.topY - 6} Q117 ${bootMetrics.topY - 3} 129 ${bootMetrics.topY - 6} M151 ${bootMetrics.topY - 6} Q163 ${bootMetrics.topY - 3} 175 ${bootMetrics.topY - 6}`}
            fill="none"
            stroke="#D6D3CB"
            strokeWidth="1.3"
          />
          <path
            d={`M110 ${bootMetrics.topY - 12} L110 ${bootMetrics.topY + 4} M117 ${bootMetrics.topY - 13} L117 ${bootMetrics.topY + 5} M124 ${bootMetrics.topY - 12} L124 ${bootMetrics.topY + 4}`}
            stroke="#E5E2DA"
            strokeWidth="1.1"
          />
          <path
            d={`M156 ${bootMetrics.topY - 12} L156 ${bootMetrics.topY + 4} M163 ${bootMetrics.topY - 13} L163 ${bootMetrics.topY + 5} M170 ${bootMetrics.topY - 12} L170 ${bootMetrics.topY + 4}`}
            stroke="#E5E2DA"
            strokeWidth="1.1"
          />
        </g>
      )}
      {isBootShoe(config.shoeStyle) && config.bootDetail === 'straps' && (
        <g>
          <path d={`M100 ${bootMetrics.ankleY - 4} L131 ${bootMetrics.ankleY + 4} M100 ${bootMetrics.ankleY + 4} L131 ${bootMetrics.ankleY - 4}`} stroke={shoeDark} strokeWidth="3.2" strokeLinecap="round" />
          <path d={`M149 ${bootMetrics.ankleY - 4} L180 ${bootMetrics.ankleY + 4} M149 ${bootMetrics.ankleY + 4} L180 ${bootMetrics.ankleY - 4}`} stroke={shoeDark} strokeWidth="3.2" strokeLinecap="round" />
          <circle cx="116" cy={bootMetrics.ankleY} r="2.8" fill="#E2E8F0" stroke="#334155" strokeWidth="0.9" />
          <circle cx="164" cy={bootMetrics.ankleY} r="2.8" fill="#E2E8F0" stroke="#334155" strokeWidth="0.9" />
        </g>
      )}

      {/* WIDE PANTS OVERLAY: lets baggy jeans, cargo, and joggers drape naturally OVER boot shafts */}
      {pantsCoverBoots && config.bottomStyle === 'baggy_jeans' && (
        <g pointerEvents="none">
          <path
            d="M100 276 L180 276 L187 336 L186 442 L149 442 L140 338 L131 442 L94 442 L93 336 Z"
            fill={config.bottomColor}
            stroke={OUTLINE}
            strokeWidth="2.3"
            strokeLinejoin="round"
          />
          <path d="M100 285 L180 285" stroke={bottomDark} strokeWidth="1.9" />
          <path d="M114 276 L114 286 M128 276 L128 286 M152 276 L152 286 M166 276 L166 286" stroke={bottomDark} strokeWidth="1.6" />
          <path d="M102 290 Q114 303 119 286 M178 290 Q166 303 161 286" fill="none" stroke={bottomDark} strokeWidth="1.6" />
          <path d="M140 276 L140 318" stroke={bottomDark} strokeWidth="1.7" />
          <circle cx="140" cy="281" r="2.2" fill="#94A3B8" stroke={OUTLINE} strokeWidth="0.7" />
          <path d="M106 332 L102 432 M124 344 L122 432 M156 344 L158 432 M174 332 L178 432" fill="none" stroke={bottomLight} strokeWidth="2.2" opacity="0.38" strokeLinecap="round" />
          <path d="M95 434 L130 434 M150 434 L185 434" stroke={bottomDark} strokeWidth="1.8" opacity="0.65" />
        </g>
      )}
      {pantsCoverBoots && config.bottomStyle === 'palazzo_pants' && (
        <g pointerEvents="none">
          <path
            d="M101 274 L179 274 C198 320 202 382 184 438 L150 440 L140 338 L130 440 L96 438 C78 382 82 320 101 274 Z"
            fill={config.bottomColor}
            stroke={OUTLINE}
            strokeWidth="2.3"
            strokeLinejoin="round"
          />
          <rect x="101" y="274" width="78" height="10" rx="2" fill={bottomDark} stroke={OUTLINE} strokeWidth="1.8" />
          <path d="M116 286 C100 330 96 382 106 430 M164 286 C180 330 184 382 174 430" fill="none" stroke={bottomLight} strokeWidth="2" opacity="0.36" strokeLinecap="round" />
          {/* subtle wrap-pleat folds matching photo */}
          <path d="M126 284 C118 332 114 384 118 430 M154 284 C162 332 166 384 162 430" fill="none" stroke={bottomLight} strokeWidth="1.6" opacity="0.28" strokeLinecap="round" />
        </g>
      )}
      {pantsCoverBoots && config.bottomStyle === 'cargo' && (
        <g pointerEvents="none">
          <path
            d="M99 280 L181 280 L180 440 L149 440 L140 326 L131 440 L100 440 Z"
            fill={config.bottomColor}
            stroke={OUTLINE}
            strokeWidth="2.4"
            strokeLinejoin="round"
          />
          <rect x="99" y="346" width="14" height="24" rx="2.5" fill={bottomDark} stroke={OUTLINE} strokeWidth="1.6" />
          <rect x="167" y="346" width="14" height="24" rx="2.5" fill={bottomDark} stroke={OUTLINE} strokeWidth="1.6" />
          <path d="M100 289 L180 289" stroke={bottomDark} strokeWidth="2.4" />
        </g>
      )}
      {pantsCoverBoots && config.bottomStyle === 'joggers' && (
        <g pointerEvents="none">
          <path
            d="M100 280 L180 280 L177 428 L152 428 L140 326 L128 428 L103 428 Z"
            fill={config.bottomColor}
            stroke={OUTLINE}
            strokeWidth="2.4"
            strokeLinejoin="round"
          />
          <rect x="103" y="424" width="25" height="12" rx="4" fill={bottomDark} stroke={OUTLINE} strokeWidth="2" />
          <rect x="152" y="424" width="25" height="12" rx="4" fill={bottomDark} stroke={OUTLINE} strokeWidth="2" />
          <path d="M136 284 Q132 300 135 312 M144 284 Q148 300 145 312" stroke="#F3F4F6" strokeWidth="1.8" fill="none" strokeLinecap="round" />
        </g>
      )}

      {/* ARMS & SKIN TORSO */}
      <g>
        {/* Left Arm (when lowered) */}
        {!hasLeftArmSpecial && (
          <>
            <path
              d="M102 198 C86 210 80 242 78 292 C78 300 94 301 97 293 C100 258 104 230 112 214 Z"
              fill={config.skinTone}
              stroke={OUTLINE}
              strokeWidth="2.2"
              strokeLinejoin="round"
            />
            {/* Left Hand seamlessly joined to wrist */}
            <path
              d="M78 292 C77 300 79 309 86 309 C93 309 96 301 95 292"
              fill={config.skinTone}
              stroke={OUTLINE}
              strokeWidth="2.0"
              strokeLinejoin="round"
            />
            {has('gold_watch') && (
              <g>
                <rect x="77.5" y="281" width="18" height="6.5" rx="2" fill="#D4AF37" stroke="#856514" strokeWidth="1" />
                <circle cx="86.5" cy="284.2" r="3.4" fill="#FFFDF5" stroke="#B48A20" strokeWidth="1.2" />
              </g>
            )}
            {has('black_nails') && (
              <g fill="#0A0A0C" stroke="#000000" strokeWidth="0.6">
                <path d="M78.5 304 L76.2 312.5 L80.8 307 Z" />
                <path d="M82.2 307.5 L81.5 316.5 L84.8 308.5 Z" />
                <path d="M86.2 308.5 L86.5 317.2 L89 308.2 Z" />
                <path d="M90.2 306.8 L92.2 314.8 L92.8 306 Z" />
              </g>
            )}
            {has('white_nails') && (
              <g fill="#FAF8F4" stroke="#B8B0A6" strokeWidth="0.6">
                <path d="M78.5 304 L76.2 313 L80.8 307 Z" />
                <path d="M82.2 307.5 L81.5 317 L84.8 308.5 Z" />
                <path d="M86.2 308.5 L86.5 317.5 L89 308.2 Z" />
                <path d="M90.2 306.8 L92.2 315.2 L92.8 306 Z" />
              </g>
            )}
          </>
        )}

        {/* Right Arm (lowered OR replaced by special pose arm) */}
        {!hasRightArmSpecial && (
          <>
            <path
              d="M178 198 C194 210 200 242 202 292 C202 300 186 301 183 293 C180 258 176 230 168 214 Z"
              fill={config.skinTone}
              stroke={OUTLINE}
              strokeWidth="2.2"
              strokeLinejoin="round"
            />
            {/* Right Hand seamlessly joined to wrist */}
            <path
              d="M202 292 C203 300 201 309 194 309 C187 309 184 301 185 292"
              fill={config.skinTone}
              stroke={OUTLINE}
              strokeWidth="2.0"
              strokeLinejoin="round"
            />
            {has('black_nails') && (
              <g fill="#0A0A0C" stroke="#000000" strokeWidth="0.6">
                <path d="M201.5 304 L203.8 312.5 L199.2 307 Z" />
                <path d="M197.8 307.5 L198.5 316.5 L195.2 308.5 Z" />
                <path d="M193.8 308.5 L193.5 317.2 L191 308.2 Z" />
                <path d="M189.8 306.8 L187.8 314.8 L187.2 306 Z" />
              </g>
            )}
            {has('white_nails') && (
              <g fill="#FAF8F4" stroke="#B8B0A6" strokeWidth="0.6">
                <path d="M201.5 304 L203.8 313 L199.2 307 Z" />
                <path d="M197.8 307.5 L198.5 317 L195.2 308.5 Z" />
                <path d="M193.8 308.5 L193.5 317.5 L191 308.2 Z" />
                <path d="M189.8 306.8 L187.8 315.2 L187.2 306 Z" />
              </g>
            )}
          </>
        )}

        {/* Midriff / Soft rounded female shoulders */}
        <path
          d="M102 210 Q105 194 122 194 L158 194 Q175 194 178 210 L178 286 L102 286 Z"
          fill={config.skinTone}
          stroke={OUTLINE}
          strokeWidth="2"
          strokeLinejoin="round"
        />

        {/* Delicate gold belly chain peeking on midriff */}
        {has('belly_chain') && showMidriff && (
          <path
            d="M104 268 Q140 278 176 268"
            fill="none"
            stroke="#E5B94C"
            strokeWidth="1.6"
            strokeDasharray="2.5 1.8"
          />
        )}

        {/* Tattoos on skin */}
        {hasTat('arm_minimal') && (
          <g stroke="#1E293B" strokeWidth="1.4" opacity="0.72" strokeLinecap="round">
            <line x1="87" y1="248" x2="95" y2="248" />
            <line x1="88.5" y1="248" x2="88.5" y2="253.5" />
            <line x1="91" y1="248" x2="91" y2="253.5" />
            <line x1="93.5" y1="248" x2="93.5" y2="253.5" />
          </g>
        )}
        {hasTat('sleeve_botanical') && (
          <g fill="none" stroke="#1E293B" strokeWidth="1.6" opacity="0.72" strokeLinecap="round">
            <path d="M89 224 Q96 248 86 286" />
            <ellipse cx="85" cy="238" rx="4.5" ry="2.2" transform="rotate(-35 85 238)" fill="#334155" />
            <ellipse cx="95" cy="250" rx="4.8" ry="2.2" transform="rotate(28 95 250)" fill="#334155" />
            <ellipse cx="84" cy="264" rx="4.5" ry="2.2" transform="rotate(-30 84 264)" fill="#334155" />
            <circle cx="91" cy="274" r="3" fill="#475569" />
          </g>
        )}
        {hasTat('shoulder_rose') && sleeveless && (
          <g transform="translate(96, 208)">
            <circle cx="0" cy="0" r="5" fill="#991B1B" opacity="0.82" />
            <circle cx="-1" cy="-1" r="2.5" fill="#DC2626" opacity="0.85" />
            <ellipse cx="5" cy="4" rx="3.2" ry="1.6" transform="rotate(28 5 4)" fill="#166534" opacity="0.85" />
          </g>
        )}
        {hasTat('arm_butterfly') && (
          <g transform="translate(190, 238) rotate(-14)" opacity="0.82">
            <path d="M0 0 C-7 -6 -8 4 0 3 C8 4 7 -6 0 0 Z" fill="#1E293B" />
            <path d="M0 2 C-5 2 -5 9 0 6 C5 9 5 2 0 2 Z" fill="#334155" />
          </g>
        )}
        {hasTat('forearm_stars') && (
          <g fill="#1E293B" opacity="0.8">
            <polygon points="193,266 194.2,269 197.4,269 194.8,271 195.8,274 193,272.2 190.2,274 191.2,271 188.6,269 191.8,269" />
            <polygon points="189,278 189.9,280.2 192.2,280.2 190.3,281.6 191,283.8 189,282.4 187,283.8 187.7,281.6 185.8,280.2 188.1,280.2" />
            <circle cx="196" cy="282" r="1.4" />
          </g>
        )}
      </g>

      {/* NECK */}
      <rect x="128" y="168" width="24" height="32" rx="10" fill={config.skinTone} stroke={OUTLINE} strokeWidth="2.2" />
      <ellipse cx="140" cy="179" rx="11" ry="6" fill={skinDark} opacity="0.32" />

      {/* NECK / COLLARBONE HEART TATTOO */}
      {hasTat('neck_heart') && (
        <path
          d="M153 200 C150 197 147 200 153 205 C159 200 156 197 153 200 Z"
          fill="#1E293B"
          opacity="0.78"
        />
      )}

      {/* Subtle collarbone & natural bust contour lines on bare skin */}
      <g pointerEvents="none" opacity="0.48">
        <path d="M113 203 Q125 207 136 204 M167 203 Q155 207 144 204" fill="none" stroke={skinDark} strokeWidth="1.3" strokeLinecap="round" />
        <path d="M140 218 L140 232" stroke={skinDark} strokeWidth="1.5" strokeLinecap="round" opacity="0.78" />
        <path d="M112 228 Q126 244 139 233" fill="none" stroke={skinDark} strokeWidth="1.7" strokeLinecap="round" opacity="0.75" />
        <path d="M168 228 Q154 244 141 233" fill="none" stroke={skinDark} strokeWidth="1.7" strokeLinecap="round" opacity="0.75" />
        {/* Soft upper glow highlight */}
        <path d="M116 221 Q125 214 134 221 M146 221 Q155 214 164 221" fill="none" stroke="#FFFFFF" strokeWidth="1.8" opacity="0.3" strokeLinecap="round" />
      </g>

      {/* TOPS & DRESS */}
      {config.topStyle === 'lace_corset' && (
        <g>
          {/* Strapless nude/champagne lined corset base with pointed V-waist hem */}
          <path
            d="M106 212 Q123 203 140 214 Q157 203 174 212 L170 262 Q154 276 140 280 Q126 276 110 262 Z"
            fill={corsetUnder}
            stroke={OUTLINE}
            strokeWidth="2.2"
            strokeLinejoin="round"
          />
          {/* Intricate black floral lace overlay */}
          <path
            d="M106 212 Q123 203 140 214 Q157 203 174 212 L170 262 Q154 276 140 280 Q126 276 110 262 Z"
            fill="url(#simsLacePattern)"
          />
          {/* Scalloped delicate lace trim along sweetheart neckline */}
          <path
            d="M106 212 Q114 202 123 206 Q131 206 140 214 Q149 206 157 206 Q166 202 174 212"
            fill="none"
            stroke={isDarkTop ? '#0A0A0C' : topDark}
            strokeWidth="3.4"
            strokeLinecap="round"
            strokeDasharray="3 1.5"
          />
          {/* Sculpted corset vertical boning seams */}
          <g stroke={isDarkTop ? '#070709' : topDark} strokeWidth="2.2" strokeLinecap="round">
            <path d="M115 208 L117 265" />
            <path d="M127 210 L129 275" />
            <path d="M140 214 L140 280" />
            <path d="M153 210 L151 275" />
            <path d="M165 208 L163 265" />
          </g>
          {/* Crisp corset edge border */}
          <path
            d="M106 212 Q123 203 140 214 Q157 203 174 212 L170 262 Q154 276 140 280 Q126 276 110 262 Z"
            fill="none"
            stroke={isDarkTop ? '#08080A' : OUTLINE}
            strokeWidth="2.4"
            strokeLinejoin="round"
          />
          {/* Visible belly button right beneath V-hem */}
          <ellipse cx="140" cy="285" rx="1.6" ry="2.2" fill={skinDark} opacity="0.58" />
        </g>
      )}
      {config.topStyle === 'lace_sleeve_top' && (
        <g>
          {/* Sheer delicate floral lace long sleeves over visible skin */}
          {!hasLeftArmSpecial && (
            <>
              <path
                d="M104 196 C86 210 80 242 78 292 L97 293 C100 258 104 230 112 214 Z"
                fill="rgba(16,16,20,0.42)"
                stroke={isDarkTop ? '#0A0A0C' : OUTLINE}
                strokeWidth="1.9"
                strokeLinejoin="round"
              />
              <path
                d="M104 196 C86 210 80 242 78 292 L97 293 C100 258 104 230 112 214 Z"
                fill="url(#simsLacePattern)"
              />
            </>
          )}
          {!hasRightArmSpecial && (
            <>
              <path
                d="M176 196 C194 210 200 242 202 292 L183 293 C180 258 176 230 168 214 Z"
                fill="rgba(16,16,20,0.42)"
                stroke={isDarkTop ? '#0A0A0C' : OUTLINE}
                strokeWidth="1.9"
                strokeLinejoin="round"
              />
              <path
                d="M176 196 C194 210 200 242 202 292 L183 293 C180 258 176 230 168 214 Z"
                fill="url(#simsLacePattern)"
              />
            </>
          )}
          {/* Opaque fitted top bodice */}
          <path
            d="M104 196 Q140 208 176 196 L177 284 Q140 290 103 284 Z"
            fill={config.topColor}
            stroke={OUTLINE}
            strokeWidth="2.3"
            strokeLinejoin="round"
          />
          <path d="M122 198 Q140 212 158 198" fill="none" stroke={topLight} strokeWidth="1.6" opacity="0.55" />
        </g>
      )}
      {config.topStyle === 'cropped_turtleneck' && (
        <g>
          {!hasLeftArmSpecial && (
            <path
              d="M104 196 C84 210 78 242 77 286 L97 288 C100 254 104 228 114 214 Z"
              fill={config.topColor}
              stroke={OUTLINE}
              strokeWidth="2.3"
              strokeLinejoin="round"
            />
          )}
          {!hasRightArmSpecial && (
            <path
              d="M176 196 C196 210 202 242 203 286 L183 288 C180 254 176 228 166 214 Z"
              fill={config.topColor}
              stroke={OUTLINE}
              strokeWidth="2.3"
              strokeLinejoin="round"
            />
          )}
          {/* Cropped cozy knit sweater ending right above skirt waistband */}
          <path
            d="M104 195 L176 195 L179 276 Q140 282 101 276 Z"
            fill={config.topColor}
            stroke={OUTLINE}
            strokeWidth="2.3"
            strokeLinejoin="round"
          />
          <path d="M122 204 L122 272 M140 204 L140 274 M158 204 L158 272" stroke={topLight} strokeWidth="2.1" opacity="0.28" strokeDasharray="5 4" />
          <rect x="122" y="181" width="36" height="19" rx="6" fill={topDark} stroke={OUTLINE} strokeWidth="2.2" />
        </g>
      )}
      {config.topStyle === 'leather_crop_white' && (
        <g>
          {!hasLeftArmSpecial && (
            <path
              d="M102 196 C82 210 78 240 77 286 L97 288 C100 254 105 228 114 214 Z"
              fill={config.topColor}
              stroke={OUTLINE}
              strokeWidth="2.3"
            />
          )}
          {!hasRightArmSpecial && (
            <path
              d="M178 196 C198 210 202 240 203 286 L183 288 C180 254 175 228 166 214 Z"
              fill={config.topColor}
              stroke={OUTLINE}
              strokeWidth="2.3"
            />
          )}
          {/* Fitted white scoop-neck crop top underneath */}
          <path d="M121 206 Q140 220 159 206 L157 262 Q140 267 123 262 Z" fill="#F8FAFC" stroke={OUTLINE} strokeWidth="1.9" />
          <path d="M129 218 L129 258 M140 222 L140 260 M151 218 L151 258" stroke="#CBD5E1" strokeWidth="1" opacity="0.65" />
          {/* Open cropped leather biker jacket panels */}
          <path d="M102 195 L126 196 L122 258 L98 256 Z" fill={config.topColor} stroke={OUTLINE} strokeWidth="2.3" strokeLinejoin="round" />
          <path d="M178 195 L154 196 L158 258 L182 256 Z" fill={config.topColor} stroke={OUTLINE} strokeWidth="2.3" strokeLinejoin="round" />
          <path d="M102 195 L126 196 L122 258 L98 256 Z M178 195 L154 196 L158 258 L182 256 Z" fill="url(#simsLeatherSheen)" />
          <polygon points="114,195 129,224 112,226" fill={topLight} stroke={OUTLINE} strokeWidth="1.7" />
          <polygon points="166,195 151,224 168,226" fill={topLight} stroke={OUTLINE} strokeWidth="1.7" />
          <path d="M100 250 L122 252 M158 252 L180 250" stroke="#94A3B8" strokeWidth="1.7" />
        </g>
      )}
      {config.topStyle === 'jersey_92' && (
        <g>
          {/* Oversized sporty cropped football jersey #92 */}
          {!hasLeftArmSpecial && (
            <path d="M102 196 L78 228 L96 238 L113 214 Z" fill={config.topColor} stroke={OUTLINE} strokeWidth="2.2" strokeLinejoin="round" />
          )}
          {!hasRightArmSpecial && (
            <path d="M178 196 L202 228 L184 238 L167 214 Z" fill={config.topColor} stroke={OUTLINE} strokeWidth="2.2" strokeLinejoin="round" />
          )}
          <path
            d="M102 196 L178 196 L180 258 Q154 248 134 260 Q114 266 100 256 Z"
            fill={config.topColor}
            stroke={OUTLINE}
            strokeWidth="2.3"
            strokeLinejoin="round"
          />
          <path d="M124 195 L140 212 L156 195" fill="#F8FAFC" stroke={OUTLINE} strokeWidth="1.8" />
          <text
            x="140"
            y="246"
            textAnchor="middle"
            fill="#F8FAFC"
            stroke="#0F172A"
            strokeWidth="1.2"
            paintOrder="stroke"
            fontSize="31"
            fontWeight="900"
            fontFamily="sans-serif"
          >
            92
          </text>
        </g>
      )}
      {config.topStyle === 'halter_mini_dress' && (
        <g>
          {/* Halter neck straps tying behind neck */}
          <path d="M129 188 L114 216 M151 188 L166 216" stroke={config.topColor} strokeWidth="7" strokeLinecap="round" />
          {/* Sculpted plunging V-neck bodice */}
          <path
            d="M111 214 Q124 210 135 234 Q140 242 145 234 Q156 210 169 214 L170 264 Q140 270 110 264 Z"
            fill={config.topColor}
            stroke={isDarkTop ? '#000000' : OUTLINE}
            strokeWidth="2.2"
            strokeLinejoin="round"
          />
          {/* Flared playful ruffled mini skirt */}
          <path
            d="M110 262 C94 294 82 322 76 346 Q98 358 119 348 Q140 360 161 348 Q182 358 204 346 C198 322 186 294 170 262 Z"
            fill={config.topColor}
            stroke={isDarkTop ? '#000000' : OUTLINE}
            strokeWidth="2.2"
            strokeLinejoin="round"
          />
          <path d="M110 263 Q140 269 170 263" fill="none" stroke={topLight} strokeWidth="3.2" opacity="0.58" />
          <path d="M122 272 C110 302 100 326 94 348 M140 272 L140 352 M158 272 C170 302 180 326 186 348" fill="none" stroke={topLight} strokeWidth="2" opacity="0.45" strokeLinecap="round" />
        </g>
      )}
      {config.topStyle === 'sheer_mesh_top' && (
        <g>
          {/* Sheer transparent mesh long sleeves over visible skin arms */}
          <path
            d="M104 196 C86 210 80 242 78 292 L97 293 C100 258 104 230 112 214 Z"
            fill={config.topColor}
            fillOpacity="0.52"
            stroke={isDarkTop ? '#09090B' : OUTLINE}
            strokeWidth="1.9"
            strokeLinejoin="round"
          />
          {!isMirrorSelfie && (
            <path
              d="M176 196 C194 210 200 242 202 292 L183 293 C180 258 176 230 168 214 Z"
              fill={config.topColor}
              fillOpacity="0.52"
              stroke={isDarkTop ? '#09090B' : OUTLINE}
              strokeWidth="1.9"
              strokeLinejoin="round"
            />
          )}
          {/* Sheer transparent upper chest/yoke */}
          <path
            d="M104 196 L176 196 L176 226 L104 226 Z"
            fill={config.topColor}
            fillOpacity="0.48"
            stroke={isDarkTop ? '#09090B' : OUTLINE}
            strokeWidth="1.6"
          />
          {/* Opaque sleek fitted mock-neck collar */}
          <rect
            x="123"
            y="181"
            width="34"
            height="17"
            rx="5"
            fill={config.topColor}
            stroke={OUTLINE}
            strokeWidth="2.1"
          />
          {/* Opaque fitted bustier bodice */}
          <path
            d="M104 224 Q140 218 176 224 L177 286 Q140 292 103 286 Z"
            fill={config.topColor}
            stroke={OUTLINE}
            strokeWidth="2.3"
            strokeLinejoin="round"
          />
          {/* Crisp horizontal sheer-to-opaque seam & subtle shoulder seam */}
          <path d="M105 224 Q140 218 175 224" fill="none" stroke={topLight} strokeWidth="1.6" opacity="0.55" />
          <path d="M105 196 L112 218 M175 196 L168 218" stroke={topLight} strokeWidth="1.2" opacity="0.38" />
        </g>
      )}
      {config.topStyle === 'tshirt' && (
        <g>
          {/* Short sleeves */}
          <path d="M104 196 L83 224 L98 232 L112 212 Z" fill={config.topColor} stroke={OUTLINE} strokeWidth="2.2" strokeLinejoin="round" />
          <path d="M176 196 L197 224 L182 232 L168 212 Z" fill={config.topColor} stroke={OUTLINE} strokeWidth="2.2" strokeLinejoin="round" />
          {/* Body */}
          <path
            d="M104 196 Q140 206 176 196 L178 286 Q140 292 102 286 Z"
            fill={config.topColor}
            stroke={OUTLINE}
            strokeWidth="2.4"
            strokeLinejoin="round"
          />
          <path d="M124 198 Q140 212 156 198" fill="none" stroke={topDark} strokeWidth="2.2" />
        </g>
      )}

      {config.topStyle === 'crop_top' && (
        <g>
          {/* Straps */}
          <rect x="111" y="191" width="7" height="22" rx="2" fill={config.topColor} stroke={OUTLINE} strokeWidth="1.8" />
          <rect x="162" y="191" width="7" height="22" rx="2" fill={config.topColor} stroke={OUTLINE} strokeWidth="1.8" />
          {/* Cropped bodice */}
          <path
            d="M108 210 Q140 218 172 210 L172 256 Q140 261 108 256 Z"
            fill={config.topColor}
            stroke={OUTLINE}
            strokeWidth="2.4"
            strokeLinejoin="round"
          />
          {/* Subtle belly button on visible midriff */}
          {showMidriff && <ellipse cx="140" cy="272" rx="1.6" ry="2.6" fill={skinDark} opacity="0.6" />}
        </g>
      )}

      {config.topStyle === 'hoodie' && (
        <g>
          {/* Long sleeves */}
          <path
            d="M104 196 C84 210 78 240 76 286 L97 288 C100 254 104 228 114 214 Z"
            fill={config.topColor}
            stroke={OUTLINE}
            strokeWidth="2.4"
            strokeLinejoin="round"
          />
          <path
            d="M176 196 C196 210 202 240 204 286 L183 288 C180 254 176 228 166 214 Z"
            fill={config.topColor}
            stroke={OUTLINE}
            strokeWidth="2.4"
            strokeLinejoin="round"
          />
          {/* Main hoodie body */}
          <path
            d="M104 194 L176 194 L182 288 Q140 294 98 288 Z"
            fill={config.topColor}
            stroke={OUTLINE}
            strokeWidth="2.4"
            strokeLinejoin="round"
          />
          {/* Hood collar */}
          <path d="M116 192 Q140 216 164 192 Q158 182 140 184 Q122 182 116 192 Z" fill={topDark} stroke={OUTLINE} strokeWidth="2.2" />
          {/* Strings */}
          <path d="M132 204 L131 232 M148 204 L149 232" stroke="#F8FAFC" strokeWidth="2.2" strokeLinecap="round" />
          {/* Front kangaroo pocket */}
          <path d="M118 256 L162 256 L168 282 L112 282 Z" fill={topDark} opacity="0.45" stroke={OUTLINE} strokeWidth="1.6" />
          {/* Hem */}
          <rect x="99" y="281" width="82" height="8" rx="3" fill={topDark} stroke={OUTLINE} strokeWidth="2" />
        </g>
      )}

      {config.topStyle === 'sweater' && (
        <g>
          <path
            d="M104 196 C84 210 78 242 77 286 L97 288 C100 254 104 228 114 214 Z"
            fill={config.topColor}
            stroke={OUTLINE}
            strokeWidth="2.4"
          />
          <path
            d="M176 196 C196 210 202 242 203 286 L183 288 C180 254 176 228 166 214 Z"
            fill={config.topColor}
            stroke={OUTLINE}
            strokeWidth="2.4"
          />
          <path
            d="M104 195 L176 195 L180 288 Q140 294 100 288 Z"
            fill={config.topColor}
            stroke={OUTLINE}
            strokeWidth="2.4"
          />
          {/* Knit cable ribs */}
          <path d="M122 206 L122 282 M140 206 L140 284 M158 206 L158 282" stroke={topLight} strokeWidth="2.4" opacity="0.28" strokeDasharray="5 4" />
          {/* Cozy turtleneck collar */}
          <rect x="122" y="182" width="36" height="18" rx="6" fill={topDark} stroke={OUTLINE} strokeWidth="2.2" />
        </g>
      )}

      {config.topStyle === 'leather_jacket' && (
        <g>
          {/* Sleeves */}
          <path
            d="M102 196 C82 210 78 240 77 286 L97 288 C100 254 105 228 114 214 Z"
            fill={config.topColor}
            stroke={OUTLINE}
            strokeWidth="2.4"
          />
          <path
            d="M178 196 C198 210 202 240 203 286 L183 288 C180 254 175 228 166 214 Z"
            fill={config.topColor}
            stroke={OUTLINE}
            strokeWidth="2.4"
          />
          {/* White inner tee */}
          <path d="M126 196 L154 196 L154 282 L126 282 Z" fill="#F8FAFC" stroke={OUTLINE} strokeWidth="1.8" />
          {/* Left & Right jacket panels */}
          <path d="M102 195 L130 195 L126 284 L100 282 Z" fill={config.topColor} stroke={OUTLINE} strokeWidth="2.4" />
          <path d="M150 195 L178 195 L180 282 L154 284 Z" fill={config.topColor} stroke={OUTLINE} strokeWidth="2.4" />
          {/* Lapels */}
          <polygon points="122,195 136,222 120,224" fill={topLight} stroke={OUTLINE} strokeWidth="1.8" />
          <polygon points="158,195 144,222 160,224" fill={topLight} stroke={OUTLINE} strokeWidth="1.8" />
          {/* Zipper line */}
          <line x1="158" y1="226" x2="158" y2="278" stroke="#CBD5E1" strokeWidth="2.2" />
        </g>
      )}

      {config.topStyle === 'racing_jersey' && (
        <g>
          {/* Sleeves */}
          <path d="M104 196 L80 226 L96 234 L112 212 Z" fill={config.topColor} stroke={OUTLINE} strokeWidth="2.2" strokeLinejoin="round" />
          <path d="M176 196 L200 226 L184 234 L168 212 Z" fill={config.topColor} stroke={OUTLINE} strokeWidth="2.2" strokeLinejoin="round" />
          {/* Jersey torso */}
          <path
            d="M104 196 L176 196 L178 286 Q140 292 102 286 Z"
            fill={config.topColor}
            stroke={OUTLINE}
            strokeWidth="2.4"
          />
          {/* Racing chevron stripes */}
          <rect x="103" y="232" width="74" height="12" fill="#F8FAFC" opacity="0.92" />
          <rect x="103" y="244" width="74" height="5" fill="#FACC15" />
          {/* Collar */}
          <path d="M124 194 L140 208 L156 194" fill="#18181B" stroke={OUTLINE} strokeWidth="2" />
        </g>
      )}

      {config.topStyle === 'dress' && (
        <g>
          {/* Straps */}
          <rect x="112" y="191" width="6.5" height="22" rx="2" fill={config.topColor} stroke={OUTLINE} strokeWidth="1.8" />
          <rect x="161.5" y="191" width="6.5" height="22" rx="2" fill={config.topColor} stroke={OUTLINE} strokeWidth="1.8" />
          {/* Flowing A-line mini dress */}
          <path
            d="M108 210 Q140 218 172 210 L170 264 L204 358 Q140 374 76 358 L110 264 Z"
            fill={config.topColor}
            stroke={OUTLINE}
            strokeWidth="2.4"
            strokeLinejoin="round"
          />
          <path d="M110 262 Q140 268 170 262" stroke={topFold} strokeWidth="4.5" fill="none" />
          <path d="M124 272 L106 362 M140 272 L140 366 M156 272 L174 362" stroke={topFold} strokeWidth="1.8" opacity="0.5" />
        </g>
      )}

      {config.topStyle === 'midi_flow_dress' && (
        <g>
          {/* Delicate flutter short sleeves */}
          <path d="M108 198 C90 202 82 216 82 226 L102 222 L110 208 Z" fill={config.topColor} stroke={OUTLINE} strokeWidth="2.1" strokeLinejoin="round" />
          <path d="M172 198 C190 202 198 216 198 226 L178 222 L170 208 Z" fill={config.topColor} stroke={OUTLINE} strokeWidth="2.1" strokeLinejoin="round" />
          {/* Fitted sweetheart bodice */}
          <path
            d="M108 198 Q124 206 140 214 Q156 206 172 198 L170 260 Q140 268 110 260 Z"
            fill={config.topColor}
            stroke={OUTLINE}
            strokeWidth="2.2"
            strokeLinejoin="round"
          />
          {/* Voluminous flowy knee-length tiered skirt with wavy hem */}
          <path
            d="M110 258 C96 296 80 342 68 386 Q86 398 104 388 Q122 400 140 390 Q158 400 176 388 Q194 398 212 386 C200 342 184 296 170 258 Z"
            fill={config.topColor}
            stroke={OUTLINE}
            strokeWidth="2.3"
            strokeLinejoin="round"
          />
          {/* Cinched waist sash */}
          <path d="M109 258 Q140 266 171 258" fill="none" stroke={topLight} strokeWidth="4.2" opacity="0.65" strokeLinecap="round" />
          {/* Tier ruffle line for extra floaty movement */}
          <path d="M84 334 Q112 344 140 338 Q168 344 196 334" fill="none" stroke={topLight} strokeWidth="1.9" opacity="0.48" />
          {/* Graceful vertical fabric drapes (clearly visible even in jet black!) */}
          <path d="M120 266 C110 304 102 348 92 388 M136 266 C132 308 130 350 128 391 M148 266 C152 308 154 350 156 391 M162 266 C172 304 180 348 188 388" fill="none" stroke={topLight} strokeWidth="2.2" opacity="0.46" strokeLinecap="round" />
        </g>
      )}

      {config.topStyle === 'wrap_midi_dress' && (
        <g>
          {/* Draped short sleeves */}
          <path d="M106 196 L84 222 L98 228 L112 210 Z" fill={config.topColor} stroke={OUTLINE} strokeWidth="2.1" strokeLinejoin="round" />
          <path d="M174 196 L196 222 L182 228 L168 210 Z" fill={config.topColor} stroke={OUTLINE} strokeWidth="2.1" strokeLinejoin="round" />
          {/* V-neck wrap bodice + flowing asymmetrical knee-length skirt */}
          <path
            d="M106 196 L124 196 L140 226 L156 196 L174 196 L171 262 C188 300 202 340 208 382 Q178 398 144 388 Q106 400 74 378 C84 338 96 300 109 262 Z"
            fill={config.topColor}
            stroke={OUTLINE}
            strokeWidth="2.3"
            strokeLinejoin="round"
          />
          {/* Wrap diagonal fold line */}
          <path d="M124 196 L156 260 L124 390" fill="none" stroke={topLight} strokeWidth="2.1" opacity="0.55" strokeLinecap="round" />
          {/* Side tie belt & hanging ribbons */}
          <path d="M109 260 Q140 268 171 260" fill="none" stroke={topLight} strokeWidth="4" opacity="0.65" />
          <path d="M156 262 L166 294 M156 262 L150 298" fill="none" stroke={topLight} strokeWidth="2.6" opacity="0.72" strokeLinecap="round" />
          {/* Soft fabric fold highlights */}
          <path d="M116 274 C104 310 96 346 90 380 M168 274 C178 310 186 346 190 382" fill="none" stroke={topLight} strokeWidth="2" opacity="0.4" strokeLinecap="round" />
        </g>
      )}

      {config.topStyle === 'lace_midi_dress' && (
        <g>
          {/* Thin straps */}
          <rect x="112" y="191" width="5.5" height="20" rx="2" fill={config.topColor} stroke={OUTLINE} strokeWidth="1.6" />
          <rect x="162.5" y="191" width="5.5" height="20" rx="2" fill={config.topColor} stroke={OUTLINE} strokeWidth="1.6" />
          {/* Flowing lace midi silhouette */}
          <path
            d="M108 208 Q140 218 172 208 L170 262 C186 300 202 342 206 384 Q174 398 140 388 Q106 398 74 384 C78 342 94 300 110 262 Z"
            fill={config.topColor}
            stroke={OUTLINE}
            strokeWidth="2.3"
            strokeLinejoin="round"
          />
          {/* Scalloped lace neckline & hem trim */}
          <path d="M109 211 Q124 220 140 216 Q156 220 171 211" fill="none" stroke={topLight} strokeWidth="2.4" strokeDasharray="3 2" opacity="0.82" />
          <path d="M77 372 Q96 384 114 374 Q140 388 166 374 Q184 384 203 372" fill="none" stroke={topLight} strokeWidth="2.2" strokeDasharray="4 3" opacity="0.72" />
          <path d="M110 262 Q140 269 170 262" fill="none" stroke={topLight} strokeWidth="3.2" opacity="0.58" />
          <path d="M126 270 L108 378 M140 270 L140 380 M154 270 L172 378" fill="none" stroke={topLight} strokeWidth="1.7" opacity="0.38" />
        </g>
      )}

      {config.topStyle === 'trench_coat' && (
        <g>
          {/* Inner fitted black mock-neck mini dress */}
          <rect x="123" y="182" width="34" height="17" rx="5" fill="#101012" stroke="#000000" strokeWidth="1.9" />
          <path
            d="M112 198 L168 198 L170 330 Q140 337 110 330 Z"
            fill="#121215"
            stroke="#000000"
            strokeWidth="2"
            strokeLinejoin="round"
          />
          {/* Flowing beige/sand trench coat open left panel */}
          <path
            d="M103 196 L124 198 L120 386 Q100 390 79 380 C84 328 94 272 99 224 Z"
            fill="#D8C7A8"
            stroke="#5C4D38"
            strokeWidth="2.1"
            strokeLinejoin="round"
          />
          {/* Flowing beige/sand trench coat open right panel */}
          <path
            d="M177 196 L156 198 L160 386 Q180 390 201 380 C196 328 186 272 181 224 Z"
            fill="#D8C7A8"
            stroke="#5C4D38"
            strokeWidth="2.1"
            strokeLinejoin="round"
          />
          {/* Left sleeve + buckled cuff */}
          <path
            d="M104 196 C83 210 76 244 74 288 L98 290 C101 256 105 228 113 212 Z"
            fill="#D8C7A8"
            stroke="#5C4D38"
            strokeWidth="2.1"
            strokeLinejoin="round"
          />
          <rect x="74" y="274" width="23" height="6" rx="2" fill="#C4B190" stroke="#5C4D38" strokeWidth="1.2" />
          {/* Right sleeve (when lowered) */}
          {!isMirrorSelfie && (
            <>
              <path
                d="M176 196 C197 210 204 244 206 288 L182 290 C179 256 175 228 167 212 Z"
                fill="#D8C7A8"
                stroke="#5C4D38"
                strokeWidth="2.1"
                strokeLinejoin="round"
              />
              <rect x="183" y="274" width="23" height="6" rx="2" fill="#C4B190" stroke="#5C4D38" strokeWidth="1.2" />
            </>
          )}
          {/* Oversized trench lapels & shoulder epaulets */}
          <polygon points="103,196 126,198 119,240 98,224" fill="#E4D6BB" stroke="#5C4D38" strokeWidth="1.8" strokeLinejoin="round" />
          <polygon points="177,196 154,198 161,240 182,224" fill="#E4D6BB" stroke="#5C4D38" strokeWidth="1.8" strokeLinejoin="round" />
          <path d="M102 197 L119 194 M178 197 L161 194" stroke="#C4B190" strokeWidth="5.5" strokeLinecap="round" />
          {/* Double-breasted dark brown trench buttons */}
          {[246, 274, 304].map((by) => (
            <g key={`tb-${by}`} fill="#4B2F1D" stroke="#2D1B10" strokeWidth="0.7">
              <circle cx="110" cy={by} r="2.7" />
              <circle cx="170" cy={by} r="2.7" />
            </g>
          ))}
        </g>
      )}

      {config.topStyle === 'cropped_blazer_dress' && (
        <g>
          {/* Sleek fitted black sweetheart mini dress underneath */}
          <path
            d="M111 206 Q126 218 140 222 Q154 218 169 206 L172 332 Q140 339 108 332 Z"
            fill="#121215"
            stroke="#000000"
            strokeWidth="2.1"
            strokeLinejoin="round"
          />
          <path d="M116 208 Q126 220 140 223 Q154 220 164 208" fill="none" stroke="#2F2F34" strokeWidth="1.4" opacity="0.65" />
          {/* Tailored cropped open black blazer left & right panels */}
          <path
            d="M102 194 L125 196 L122 254 L99 252 Z"
            fill="#18181B"
            stroke="#000000"
            strokeWidth="2.2"
            strokeLinejoin="round"
          />
          <path
            d="M178 194 L155 196 L158 254 L181 252 Z"
            fill="#18181B"
            stroke="#000000"
            strokeWidth="2.2"
            strokeLinejoin="round"
          />
          {/* Sharp blazer lapels */}
          <polygon points="109,194 126,196 121,234 106,222" fill="#252529" stroke="#000000" strokeWidth="1.6" strokeLinejoin="round" />
          <polygon points="171,194 154,196 159,234 174,222" fill="#252529" stroke="#000000" strokeWidth="1.6" strokeLinejoin="round" />
          {/* Blazer long sleeves */}
          <path
            d="M102 195 C83 209 78 242 76 288 L97 289 C100 256 104 229 112 214 Z"
            fill="#18181B"
            stroke="#000000"
            strokeWidth="2.1"
            strokeLinejoin="round"
          />
          {!isMirrorSelfie && (
            <path
              d="M178 195 C197 209 202 242 204 288 L183 289 C180 256 176 229 168 214 Z"
              fill="#18181B"
              stroke="#000000"
              strokeWidth="2.1"
              strokeLinejoin="round"
            />
          )}
          {/* Subtle charcoal sheen lines so black blazer reads clearly */}
          <path d="M105 204 L103 246 M175 204 L177 246" stroke="#3D3D42" strokeWidth="1.4" opacity="0.7" />
        </g>
      )}

      {config.topStyle === 'ruffle_mini_dress' && (
        <g>
          {/* Strapless gathered sweetheart bodice */}
          <path
            d="M106 212 Q123 203 140 214 Q157 203 174 212 L171 262 Q140 268 109 262 Z"
            fill={config.topColor}
            stroke={isDarkTop ? '#000000' : OUTLINE}
            strokeWidth="2.2"
            strokeLinejoin="round"
          />
          {/* Cute center front tie bow & hanging ribbons */}
          <path d="M140 215 L133 211 L133 220 Z M140 215 L147 211 L147 220 Z" fill={topLight} stroke={OUTLINE} strokeWidth="1.1" />
          <path d="M139 216 L136 240 M141 216 L144 240" stroke={topLight} strokeWidth="2.1" strokeLinecap="round" />
          {/* Smocked waist texture */}
          <path d="M111 238 L169 238 M110 245 L170 245 M110 252 L170 252" stroke={topLight} strokeWidth="1.2" opacity="0.34" />
          {/* Three cascading ruffle mini skirt tiers */}
          <path
            d="M95 304 C98 286 104 270 109 262 L171 262 C176 270 182 286 185 304 Q168 310 152 304 Q140 311 128 304 Q112 310 95 304 Z"
            fill={config.topColor}
            stroke={isDarkTop ? '#000000' : OUTLINE}
            strokeWidth="2"
            strokeLinejoin="round"
          />
          <path
            d="M86 326 C90 312 94 300 98 292 L182 292 C186 300 190 312 194 326 Q175 333 158 326 Q140 334 122 326 Q105 333 86 326 Z"
            fill={config.topColor}
            stroke={isDarkTop ? '#000000' : OUTLINE}
            strokeWidth="2"
            strokeLinejoin="round"
          />
          <path
            d="M80 348 C84 334 88 322 92 316 L188 316 C192 322 196 334 200 348 Q180 356 160 348 Q140 357 120 348 Q100 356 80 348 Z"
            fill={config.topColor}
            stroke={isDarkTop ? '#000000' : OUTLINE}
            strokeWidth="2.1"
            strokeLinejoin="round"
          />
          {/* Subtle ruffle edge highlights so tiers pop clearly in pure black */}
          <path d="M98 302 Q140 309 182 302 M90 324 Q140 332 190 324 M84 346 Q140 355 196 346" fill="none" stroke={topLight} strokeWidth="1.4" opacity="0.48" />
        </g>
      )}

      {config.topStyle === 'off_shoulder' && (
        <g>
          {/* Off-the-shoulder draped long sleeves */}
          <path
            d="M104 206 C84 214 76 244 76 286 L97 288 C99 258 103 234 112 218 Z"
            fill={config.topColor}
            stroke={OUTLINE}
            strokeWidth="2.3"
            strokeLinejoin="round"
          />
          <path
            d="M176 206 C196 214 204 244 204 286 L183 288 C181 258 177 234 168 218 Z"
            fill={config.topColor}
            stroke={OUTLINE}
            strokeWidth="2.3"
            strokeLinejoin="round"
          />
          {/* Chic wide neckline bodice exposing collarbones */}
          <path
            d="M104 212 Q140 220 176 212 L178 286 Q140 292 102 286 Z"
            fill={config.topColor}
            stroke={OUTLINE}
            strokeWidth="2.3"
            strokeLinejoin="round"
          />
          {/* Soft folded Bardot band */}
          <path
            d="M92 214 Q140 228 188 214 L186 227 Q140 241 94 227 Z"
            fill={topLight}
            stroke={OUTLINE}
            strokeWidth="1.9"
            strokeLinejoin="round"
          />
        </g>
      )}

      {/* Subtle feminine bust shaping over fitted tops & dresses */}
      {config.topStyle !== 'trench_coat' && (
        <g pointerEvents="none">
          <path
            d="M113 230 Q126 245 139 235 M167 230 Q154 245 141 235"
            fill="none"
            stroke={isDarkTop ? '#000000' : topDark}
            strokeWidth="2.1"
            strokeLinecap="round"
            opacity={isDarkTop ? 0.56 : 0.34}
          />
          <path
            d="M117 222 Q126 216 135 223 M145 223 Q154 216 163 222"
            fill="none"
            stroke={isDarkTop ? '#FFFFFF' : topLight}
            strokeWidth="2.2"
            strokeLinecap="round"
            opacity={isDarkTop ? 0.14 : 0.32}
          />
        </g>
      )}

      {/* STERNUM STAR TATTOO (between chest/bust — visible cleanly on open necklines) */}
      {hasTat('sternum_star') &&
        (config.topStyle === 'halter_mini_dress' ||
          config.topStyle === 'lace_corset' ||
          config.topStyle === 'off_shoulder' ||
          config.topStyle === 'crop_top' ||
          config.topStyle === 'ruffle_mini_dress' ||
          config.topStyle === 'dress' ||
          config.topStyle === 'lace_midi_dress' ||
          config.topStyle === 'wrap_midi_dress' ||
          config.topStyle === 'midi_flow_dress' ||
          config.topStyle === 'cropped_blazer_dress' ||
          config.topStyle === 'leather_crop_white') && (
          <g
            transform={`translate(140, ${
              config.topStyle === 'halter_mini_dress'
                ? 222
                : config.topStyle === 'wrap_midi_dress'
                  ? 214
                  : config.topStyle === 'cropped_blazer_dress'
                    ? 212
                    : config.topStyle === 'leather_crop_white'
                      ? 209
                      : 207
            })`}
            pointerEvents="none"
          >
            {/* Fine-line 4-point main star + flanking tiny stars/dots */}
            <path
              d="M0 -6.8 L1.4 -1.6 L6.4 0 L1.4 1.6 L0 6.8 L-1.4 1.6 L-6.4 0 L-1.4 -1.6 Z"
              fill="#1E293B"
              opacity="0.86"
            />
            <circle cx="0" cy="-9.2" r="0.95" fill="#1E293B" opacity="0.72" />
            <circle cx="0" cy="9.2" r="0.95" fill="#1E293B" opacity="0.72" />
            <path
              d="M-8.5 -1.5 L-7.8 0 L-6.3 0.5 L-7.8 1 L-8.5 2.5 L-9.2 1 L-10.7 0.5 L-9.2 0 Z"
              fill="#1E293B"
              opacity="0.7"
            />
            <path
              d="M8.5 -1.5 L9.2 0 L10.7 0.5 L9.2 1 L8.5 2.5 L7.8 1 L6.3 0.5 L7.8 0 Z"
              fill="#1E293B"
              opacity="0.7"
            />
          </g>
        )}

      {/* NECK ACCESSORIES */}
      {has('choker') && (
        <rect x="126" y="182" width="28" height="6" rx="2.5" fill="#18181B" stroke={OUTLINE} strokeWidth="1.4" />
      )}
      {has('silver_pendant') && (
        <g>
          <path d="M124 190 Q140 214 156 190" fill="none" stroke="#E2E8F0" strokeWidth="1.4" />
          <circle cx="140" cy="204" r="2.7" fill="#FFFFFF" stroke="#94A3B8" strokeWidth="1.1" />
          <circle cx="139.2" cy="203.2" r="0.9" fill="#E0F2FE" />
        </g>
      )}
      {has('necklace') && (
        <g>
          <path d="M124 190 Q140 212 156 190" fill="none" stroke="#FACC15" strokeWidth="2.2" />
          <circle cx="140" cy="203" r="3.4" fill="#FDE047" stroke="#A16207" strokeWidth="1.2" />
        </g>
      )}

      {/* HEAD GROUP (with optional selfie tilt) */}
      <g transform={headTransform}>
        {/* EARS, HOOPS & STACKED SILVER HELIX PIERCINGS */}
        <ellipse cx="98" cy="142" rx="8" ry="11" fill={config.skinTone} stroke={OUTLINE} strokeWidth="2" />
        <ellipse cx="182" cy="142" rx="8" ry="11" fill={config.skinTone} stroke={OUTLINE} strokeWidth="2" />
        {has('hoops') && (
          <>
            <circle cx="96" cy="158" r="7.5" fill="none" stroke="#F5C451" strokeWidth="2.6" />
            <circle cx="184" cy="158" r="7.5" fill="none" stroke="#F5C451" strokeWidth="2.6" />
          </>
        )}
        {has('ear_piercings') && (
          <g fill="none" stroke="#E2E8F0" strokeLinecap="round">
            {/* Stacked triple silver helix hoops on left upper ear */}
            <ellipse cx="91.5" cy="133" rx="3.2" ry="1.8" transform="rotate(-18 91.5 133)" strokeWidth="1.6" />
            <ellipse cx="91.2" cy="137.5" rx="3.3" ry="1.8" transform="rotate(-8 91.2 137.5)" strokeWidth="1.6" />
            <ellipse cx="91.6" cy="142" rx="3.1" ry="1.7" transform="rotate(4 91.6 142)" strokeWidth="1.6" />
            {/* Stacked triple silver helix hoops on right upper ear */}
            <ellipse cx="188.5" cy="133" rx="3.2" ry="1.8" transform="rotate(18 188.5 133)" strokeWidth="1.6" />
            <ellipse cx="188.8" cy="137.5" rx="3.3" ry="1.8" transform="rotate(8 188.8 137.5)" strokeWidth="1.6" />
            <ellipse cx="188.4" cy="142" rx="3.1" ry="1.7" transform="rotate(-4 188.4 142)" strokeWidth="1.6" />
            {/* Dainty silver sparkle stud + small hoop on lobes */}
            <circle cx="95" cy="151" r="2.2" fill="#FFFFFF" stroke="#94A3B8" strokeWidth="0.9" />
            <circle cx="185" cy="151" r="2.2" fill="#FFFFFF" stroke="#94A3B8" strokeWidth="0.9" />
          </g>
        )}

        {/* FACE SHAPE */}
        {config.faceShape === 'oval' && (
          <path
            d="M100 132 C100 94 180 94 180 132 C180 166 164 182 140 182 C116 182 100 166 100 132 Z"
            fill={config.skinTone}
            stroke={OUTLINE}
            strokeWidth="2.4"
          />
        )}
        {config.faceShape === 'round' && (
          <ellipse cx="140" cy="140" rx="42" ry="40" fill={config.skinTone} stroke={OUTLINE} strokeWidth="2.4" />
        )}
        {config.faceShape === 'heart' && (
          <path
            d="M99 128 C99 95 181 95 181 128 C181 154 159 180 140 183 C121 180 99 154 99 128 Z"
            fill={config.skinTone}
            stroke={OUTLINE}
            strokeWidth="2.4"
          />
        )}

        {/* BLUSH & FRECKLES */}
        {(config.blushStyle === 'blush' || config.blushStyle === 'both') && (
          <g fill="#E57373" opacity={config.makeupStyle === 'natural' ? 0.34 : 0.44}>
            <ellipse cx="115" cy="151" rx="9" ry="5" />
            <ellipse cx="165" cy="151" rx="9" ry="5" />
          </g>
        )}
        {(config.blushStyle === 'freckles' || config.blushStyle === 'both') && (
          <g fill="#8D5524" opacity="0.55">
            <circle cx="114" cy="148" r="1.2" />
            <circle cx="119" cy="150" r="1" />
            <circle cx="122" cy="147" r="1.1" />
            <circle cx="158" cy="147" r="1.1" />
            <circle cx="162" cy="150" r="1" />
            <circle cx="167" cy="148" r="1.2" />
          </g>
        )}

        {/* SOFT GLAM / GLOSSY GLAM HIGHLIGHTER & ROSY GLOW */}
        {(config.makeupStyle === 'soft_glam' || config.makeupStyle === 'glossy_glam') && (
          <g>
            {/* Extra warm rosy blush glow on high cheekbones */}
            <ellipse cx="114" cy="149" rx="11" ry="6.2" fill="#E8799B" opacity={config.makeupStyle === 'glossy_glam' ? 0.36 : 0.28} />
            <ellipse cx="166" cy="149" rx="11" ry="6.2" fill="#E8799B" opacity={config.makeupStyle === 'glossy_glam' ? 0.36 : 0.28} />
            {/* Luminous pearly cheekbone highlighter */}
            <path d="M107 146 Q113 142 120 146" fill="none" stroke="#FFF7FB" strokeWidth={config.makeupStyle === 'glossy_glam' ? 2.6 : 1.9} opacity="0.58" strokeLinecap="round" />
            <path d="M160 146 Q167 142 173 146" fill="none" stroke="#FFF7FB" strokeWidth={config.makeupStyle === 'glossy_glam' ? 2.6 : 1.9} opacity="0.58" strokeLinecap="round" />
            {/* Subtle soft eyeshadow wash */}
            <ellipse cx="122" cy="131.5" rx="9" ry="4" fill="#B57B84" opacity={config.makeupStyle === 'glossy_glam' ? 0.38 : 0.24} />
            <ellipse cx="158" cy="131.5" rx="9" ry="4" fill="#B57B84" opacity={config.makeupStyle === 'glossy_glam' ? 0.38 : 0.24} />
            {/* Soft nose-bridge & tip highlighter shimmer */}
            <line x1="140" y1="141" x2="140" y2="148" stroke="#FFF7FB" strokeWidth="1.6" opacity="0.48" strokeLinecap="round" />
            <circle cx="140" cy="151.5" r={config.makeupStyle === 'glossy_glam' ? 2.3 : 1.8} fill="#FFFFFF" opacity="0.62" />
          </g>
        )}

        {/* ANGRY FOREHEAD FLUSH */}
        {mood === 'angry' && (
          <g>
            <rect x="102" y="102" width="76" height="28" rx="14" fill="#DC2626" opacity="0.22" />
            <ellipse cx="114" cy="150" rx="11" ry="6" fill="#EF4444" opacity="0.48" />
            <ellipse cx="166" cy="150" rx="11" ry="6" fill="#EF4444" opacity="0.48" />
            {/* Comic anger vein pop */}
            <g transform="translate(174 102)" stroke="#EF4444" strokeWidth="2.8" fill="none" strokeLinecap="round">
              <path d="M-7 -3 Q-2 -2 -3 -7" />
              <path d="M7 -3 Q2 -2 3 -7" />
              <path d="M-7 5 Q-2 4 -3 9" />
              <path d="M7 5 Q2 4 3 9" />
            </g>
          </g>
        )}

        {/* HAPPY SPARKLE GLOW */}
        {mood === 'happy' && (
          <g>
            <ellipse cx="114" cy="151" rx="11.5" ry="6.2" fill="#FB7185" opacity="0.5" />
            <ellipse cx="166" cy="151" rx="11.5" ry="6.2" fill="#FB7185" opacity="0.5" />
          </g>
        )}

        {/* EYEBROWS */}
        <g fill="none" stroke={hairDark} strokeLinecap="round">
          {mood === 'thinking' && (
            <>
              <path d="M110 126 Q122 124 132 126" strokeWidth="3.2" />
              <path d="M148 122 Q158 112 170 119" strokeWidth="3.2" />
            </>
          )}
          {mood === 'happy' && (
            <>
              <path d="M110 121 Q122 113 132 120" strokeWidth="3.2" />
              <path d="M148 120 Q158 113 170 121" strokeWidth="3.2" />
            </>
          )}
          {mood === 'angry' && (
            <>
              <path d="M109 117 L133 128" strokeWidth="4.2" />
              <path d="M147 128 L171 117" strokeWidth="4.2" />
            </>
          )}
          {mood === 'neutral' && config.browStyle === 'natural' && (
            <>
              <path d="M111 124 Q122 121 131 125" strokeWidth="2.8" />
              <path d="M149 125 Q158 121 169 124" strokeWidth="2.8" />
            </>
          )}
          {mood === 'neutral' && config.browStyle === 'arched' && (
            <>
              <path d="M110 126 Q122 117 132 124" strokeWidth="2.8" />
              <path d="M148 124 Q158 117 170 126" strokeWidth="2.8" />
            </>
          )}
          {mood === 'neutral' && config.browStyle === 'bold' && (
            <>
              <path d="M110 125 Q122 119 132 124" strokeWidth="4.4" />
              <path d="M148 124 Q158 119 170 125" strokeWidth="4.4" />
            </>
          )}
        </g>

        {/* EYES */}
        <g>
          {/* Left Eye */}
          {mood === 'happy' ? (
            <path d="M112 139 Q122 126 132 139" fill="none" stroke={OUTLINE} strokeWidth="3.4" strokeLinecap="round" />
          ) : mood === 'neutral' && config.eyeStyle === 'wink' ? (
            <path d="M113 138 Q122 130 131 138" fill="none" stroke={OUTLINE} strokeWidth="3" strokeLinecap="round" />
          ) : (
            <g>
              <ellipse
                cx="122"
                cy="137"
                rx={config.eyeStyle === 'big' ? 9 : 8.5}
                ry={mood === 'angry' ? 5.6 : config.eyeStyle === 'big' ? 8.5 : 6.4}
                fill="#FFFFFF"
                stroke={OUTLINE}
                strokeWidth="1.9"
              />
              <circle
                cx={mood === 'thinking' ? 124.2 : 122}
                cy={mood === 'thinking' ? 134.8 : 137}
                r={mood === 'angry' ? 4.3 : config.eyeStyle === 'big' ? 5.6 : 4.8}
                fill={config.eyeColor}
              />
              <circle
                cx={mood === 'thinking' ? 124.4 : 122}
                cy={mood === 'thinking' ? 134.6 : 137}
                r={mood === 'angry' ? 2.1 : 2.6}
                fill="#0F172A"
              />
              <circle cx={mood === 'thinking' ? 125.8 : 124.2} cy={mood === 'thinking' ? 133.2 : 134.8} r="1.7" fill="#FFFFFF" />
              {mood !== 'angry' && config.eyeStyle === 'cat' && (
                <path d="M111 134 Q121 128 132 135 M111 134 L106 130" fill="none" stroke={OUTLINE} strokeWidth="2.4" strokeLinecap="round" />
              )}
              {mood !== 'angry' && config.eyeStyle !== 'cat' && (
                <path d="M112 133 Q122 128 131 134" fill="none" stroke={OUTLINE} strokeWidth="2" strokeLinecap="round" />
              )}
              {mood === 'angry' && (
                <path d="M111 130 L132 136" fill="none" stroke={OUTLINE} strokeWidth="2.8" strokeLinecap="round" />
              )}
              {mood === 'neutral' && (config.makeupStyle === 'soft_glam' || config.makeupStyle === 'glossy_glam') && (
                <g fill="none" stroke="#141010" strokeLinecap="round">
                  {/* Winged liner flick + lush wispy lashes */}
                  <path d="M112 133 Q122 127 132 134" strokeWidth={config.makeupStyle === 'glossy_glam' ? 3 : 2.3} />
                  <path d="M113 133 L105.5 129.5" strokeWidth={config.makeupStyle === 'glossy_glam' ? 2.6 : 2} />
                  <path d="M113 132 L109 127.5 M116 130.5 L113.5 126 M119.5 129.5 L118 125.5" strokeWidth="1.35" />
                </g>
              )}
            </g>
          )}

          {/* Right Eye */}
          {mood === 'happy' ? (
            <path d="M148 139 Q158 126 168 139" fill="none" stroke={OUTLINE} strokeWidth="3.4" strokeLinecap="round" />
          ) : (
            <g>
              <ellipse
                cx="158"
                cy="137"
                rx={config.eyeStyle === 'big' ? 9 : 8.5}
                ry={mood === 'angry' ? 5.6 : config.eyeStyle === 'big' ? 8.5 : 6.4}
                fill="#FFFFFF"
                stroke={OUTLINE}
                strokeWidth="1.9"
              />
              <circle
                cx={mood === 'thinking' ? 160.2 : 158}
                cy={mood === 'thinking' ? 134.8 : 137}
                r={mood === 'angry' ? 4.3 : config.eyeStyle === 'big' ? 5.6 : 4.8}
                fill={config.eyeColor}
              />
              <circle
                cx={mood === 'thinking' ? 160.4 : 158}
                cy={mood === 'thinking' ? 134.6 : 137}
                r={mood === 'angry' ? 2.1 : 2.6}
                fill="#0F172A"
              />
              <circle cx={mood === 'thinking' ? 161.8 : 160.2} cy={mood === 'thinking' ? 133.2 : 134.8} r="1.7" fill="#FFFFFF" />
              {mood !== 'angry' && config.eyeStyle === 'cat' && (
                <path d="M148 135 Q159 128 169 134 M169 134 L174 130" fill="none" stroke={OUTLINE} strokeWidth="2.4" strokeLinecap="round" />
              )}
              {mood !== 'angry' && config.eyeStyle !== 'cat' && (
                <path d="M149 134 Q158 128 168 133" fill="none" stroke={OUTLINE} strokeWidth="2" strokeLinecap="round" />
              )}
              {mood === 'angry' && (
                <path d="M148 136 L169 130" fill="none" stroke={OUTLINE} strokeWidth="2.8" strokeLinecap="round" />
              )}
              {mood === 'neutral' && (config.makeupStyle === 'soft_glam' || config.makeupStyle === 'glossy_glam') && (
                <g fill="none" stroke="#141010" strokeLinecap="round">
                  <path d="M148 134 Q158 127 168 133" strokeWidth={config.makeupStyle === 'glossy_glam' ? 3 : 2.3} />
                  <path d="M167 133 L174.5 129.5" strokeWidth={config.makeupStyle === 'glossy_glam' ? 2.6 : 2} />
                  <path d="M167 132 L171 127.5 M164 130.5 L166.5 126 M160.5 129.5 L162 125.5" strokeWidth="1.35" />
                </g>
              )}
            </g>
          )}
        </g>

        {/* NOSE */}
        <path d="M140 144 Q143 151 138 153" fill="none" stroke={skinDark} strokeWidth="2" strokeLinecap="round" />

        {/* LIPS / EXPRESSION */}
        {mood === 'thinking' && (
          <g>
            <path d="M131 165 Q138 161 146 165 Q150 167 152 163" fill="none" stroke={config.lipColor} strokeWidth="3.6" strokeLinecap="round" />
            <circle cx="144" cy="164" r="1.4" fill="#FFFFFF" opacity="0.55" />
          </g>
        )}
        {mood === 'happy' && (
          <g>
            <path
              d="M124 159 Q140 179 156 159 Q140 162 124 159 Z"
              fill="#7F1D1D"
              stroke={config.lipColor}
              strokeWidth="2.8"
              strokeLinejoin="round"
            />
            <path d="M128 161 Q140 165.5 152 161" fill="none" stroke="#FFFFFF" strokeWidth="3.2" strokeLinecap="round" />
            <path d="M134 170 Q140 166 146 170" fill="none" stroke="#FB7185" strokeWidth="2.8" strokeLinecap="round" />
          </g>
        )}
        {mood === 'angry' && (
          <g>
            <path
              d="M127 170 Q140 156 153 170"
              fill="none"
              stroke={OUTLINE}
              strokeWidth="2.4"
              strokeLinecap="round"
            />
            <path
              d="M128 170 Q140 159 152 170 Z"
              fill="#FFFFFF"
              stroke={config.lipColor}
              strokeWidth="2.2"
              strokeLinejoin="round"
            />
            <line x1="131" y1="168" x2="149" y2="168" stroke="#94A3B8" strokeWidth="1" />
          </g>
        )}
        {mood === 'neutral' && config.lipStyle === 'smile' && (
          <g>
            <path d="M128 162 Q140 173 152 162 Q140 165 128 162 Z" fill={config.lipColor} stroke={OUTLINE} strokeWidth="1.6" strokeLinejoin="round" />
            <path d="M132 163 Q140 167 148 163" fill="none" stroke="#FFFFFF" strokeWidth="1.8" opacity="0.85" />
          </g>
        )}
        {mood === 'neutral' && config.lipStyle === 'pout' && (
          <g>
            {/* Cute expressive pouty lips ("pući se") */}
            <path d="M126 160 Q124 163 126 166" fill="none" stroke={skinDark} strokeWidth="1.2" strokeLinecap="round" opacity="0.7" />
            <path d="M154 160 Q156 163 154 166" fill="none" stroke={skinDark} strokeWidth="1.2" strokeLinecap="round" opacity="0.7" />
            {/* Full raised cupid's bow upper lip */}
            <path
              d="M129 162 C132 156 138 156.5 140 159 C142 156.5 148 156 151 162 Q140 163.5 129 162 Z"
              fill={config.lipColor}
              stroke={OUTLINE}
              strokeWidth="1.4"
              strokeLinejoin="round"
            />
            {/* Plump pushed-out lower lip */}
            <path
              d="M129 162 C131 171.5 149 171.5 151 162 Q140 164 129 162 Z"
              fill={config.lipColor}
              stroke={OUTLINE}
              strokeWidth="1.45"
              strokeLinejoin="round"
            />
            {/* Subtle lip crease & juicy gloss highlight */}
            <path d="M131 162 Q140 164 149 162" fill="none" stroke={OUTLINE} strokeWidth="1" opacity="0.55" />
            <ellipse cx="140" cy="166.2" rx="4.2" ry="1.5" fill="#FFFFFF" opacity="0.55" />
            <ellipse cx="140" cy="171.6" rx="4.8" ry="1.6" fill={skinDark} opacity="0.28" />
          </g>
        )}
        {mood === 'neutral' && config.lipStyle === 'lined_pout' && (
          <g>
            {/* Soft selfie pout corners */}
            <path d="M125 161 Q123 164 125 166.5" fill="none" stroke={skinDark} strokeWidth="1.15" strokeLinecap="round" opacity="0.72" />
            <path d="M155 161 Q157 164 155 166.5" fill="none" stroke={skinDark} strokeWidth="1.15" strokeLinecap="round" opacity="0.72" />
            {/* Darker lip liner sculpted full upper lip */}
            <path
              d="M127.5 162.5 C131 154.5 137.5 155.2 140 158 C142.5 155.2 149 154.5 152.5 162.5 Q140 164 127.5 162.5 Z"
              fill={config.lipColor}
              stroke={lipLinerColor}
              strokeWidth="2.1"
              strokeLinejoin="round"
            />
            {/* Plump glossy lower lip with visible darker lip liner */}
            <path
              d="M127.5 162.5 C130 173 150 173 152.5 162.5 Q140 164.5 127.5 162.5 Z"
              fill={config.lipColor}
              stroke={lipLinerColor}
              strokeWidth="2.1"
              strokeLinejoin="round"
            />
            {/* Soft parted crease */}
            <path d="M131 162.6 Q140 164.6 149 162.6" fill="none" stroke={OUTLINE} strokeWidth="1" opacity="0.48" />
            {/* Juicy wet lip gloss highlights */}
            <ellipse cx="140" cy="166.8" rx="4.9" ry="1.8" fill="#FFFFFF" opacity="0.72" />
            <ellipse cx="136.5" cy="158.6" rx="2.1" ry="0.8" fill="#FFFFFF" opacity="0.58" />
            <ellipse cx="143.5" cy="158.6" rx="2.1" ry="0.8" fill="#FFFFFF" opacity="0.58" />
            <ellipse cx="140" cy="172.8" rx="5.2" ry="1.6" fill={skinDark} opacity="0.3" />
          </g>
        )}
        {mood === 'neutral' && config.lipStyle === 'smirk' && (
          <path d="M130 165 Q143 167 153 160" fill="none" stroke={config.lipColor} strokeWidth="3.6" strokeLinecap="round" />
        )}
        {mood === 'neutral' && config.lipStyle === 'kiss' && (
          <g>
            <path d="M134 162 C135 157 139 158 140 160.5 C141 158 145 157 146 162 C145 168 135 168 134 162 Z" fill={config.lipColor} stroke={OUTLINE} strokeWidth="1.3" strokeLinejoin="round" />
            <ellipse cx="139" cy="164" rx="2.1" ry="1" fill="#FFFFFF" opacity="0.48" />
          </g>
        )}
        {mood === 'neutral' && config.lipStyle === 'neutral' && (
          <path d="M131 164 Q140 166 149 164" fill="none" stroke={config.lipColor} strokeWidth="3.2" strokeLinecap="round" />
        )}

        {/* GLASSES / SUNGLASSES */}
        {has('thin_wire_glasses') && (
          <g fill="url(#simsLensGrad)" stroke="#7D838E" strokeWidth="1.35">
            <circle cx="121" cy="140" r="15.4" />
            <circle cx="159" cy="140" r="15.4" />
            <path d="M136.4 139 Q140 135 143.6 139" fill="none" strokeWidth="1.3" />
            <path d="M105.6 137 L98 135 M174.4 137 L182 135" fill="none" strokeWidth="1.2" />
            <path d="M111 132 L117 144" stroke="#FFFFFF" strokeWidth="1.3" opacity="0.42" strokeLinecap="round" />
            <path d="M149 132 L155 144" stroke="#FFFFFF" strokeWidth="1.3" opacity="0.42" strokeLinecap="round" />
          </g>
        )}
        {has('round_glasses') && (
          <g fill="url(#simsLensGrad)" stroke="#2A2420" strokeWidth="2.4">
            <circle cx="122" cy="138" r="13.5" />
            <circle cx="158" cy="138" r="13.5" />
            <path d="M135.5 137 Q140 133 144.5 137" fill="none" />
            <path d="M108.5 136 L100 134 M171.5 136 L180 134" fill="none" />
            <path d="M113 132 L117 140" stroke="#FFFFFF" strokeWidth="1.3" opacity="0.45" strokeLinecap="round" />
            <path d="M149 132 L153 140" stroke="#FFFFFF" strokeWidth="1.3" opacity="0.45" strokeLinecap="round" />
          </g>
        )}
        {has('cat_eye_glasses') && (
          <g fill="url(#simsLensGrad)" strokeLinecap="round">
            <path
              d="M107 132 C108 150 132 152 135 136 C135 132 132 128 122 128 C113 128 107 129 107 132 Z"
              stroke="#9C7A54"
              strokeWidth="1.7"
            />
            <path
              d="M173 132 C172 150 148 152 145 136 C145 132 148 128 158 128 C167 128 173 129 173 132 Z"
              stroke="#9C7A54"
              strokeWidth="1.7"
            />
            <path d="M104 130 C112 124 129 125 135 131" fill="none" stroke="#4A2E23" strokeWidth="3.3" />
            <path d="M145 131 C151 125 168 124 176 130" fill="none" stroke="#4A2E23" strokeWidth="3.3" />
            <path d="M135 134 Q140 131 145 134" fill="none" stroke="#9C7A54" strokeWidth="1.9" />
            <path d="M105 131 L99 130 M175 131 L181 130" fill="none" stroke="#4A2E23" strokeWidth="2.1" />
            <path d="M112 135 L117 142" stroke="#FFFFFF" strokeWidth="1.3" opacity="0.48" />
            <path d="M152 135 L157 142" stroke="#FFFFFF" strokeWidth="1.3" opacity="0.48" />
          </g>
        )}
        {has('rect_glasses') && (
          <g fill="url(#simsLensGrad)" stroke="#231D1A" strokeWidth="2.6" strokeLinejoin="round">
            <rect x="106" y="128" width="29" height="19" rx="4.5" />
            <rect x="145" y="128" width="29" height="19" rx="4.5" />
            <path d="M135 134 Q140 131 145 134" fill="none" strokeWidth="2.4" />
            <path d="M106 133 L99 132 M174 133 L181 132" fill="none" strokeWidth="2.2" />
            <path d="M112 132 L117 141" stroke="#FFFFFF" strokeWidth="1.3" opacity="0.45" strokeLinecap="round" />
            <path d="M151 132 L156 141" stroke="#FFFFFF" strokeWidth="1.3" opacity="0.45" strokeLinecap="round" />
          </g>
        )}
        {has('gold_rim_glasses') && (
          <g fill="url(#simsLensGrad)" stroke="#D4AF37" strokeWidth="2" strokeLinejoin="round">
            <polygon points="108,131 122,126 135,131 133,146 116,149 107,142" />
            <polygon points="172,131 158,126 145,131 147,146 164,149 173,142" />
            <path d="M135 134 Q140 131 145 134" fill="none" strokeWidth="1.9" />
            <path d="M108 133 L99 132 M172 133 L181 132" fill="none" strokeWidth="1.7" />
            <path d="M113 134 L117 142" stroke="#FFFFFF" strokeWidth="1.3" opacity="0.48" strokeLinecap="round" />
            <path d="M152 134 L156 142" stroke="#FFFFFF" strokeWidth="1.3" opacity="0.48" strokeLinecap="round" />
          </g>
        )}
        {has('tinted_sunglasses') && (
          <g stroke="#4E3424" strokeWidth="1.9">
            {/* Tortoiseshell retro tinted brown oval sunglasses */}
            <ellipse cx="121" cy="138" rx="15" ry="10.5" fill="rgba(92, 56, 38, 0.56)" />
            <ellipse cx="159" cy="138" rx="15" ry="10.5" fill="rgba(92, 56, 38, 0.56)" />
            <path d="M136 137 Q140 133 144 137" fill="none" strokeWidth="2.2" />
            <path d="M106 135 L98 134 M174 135 L182 134" fill="none" strokeWidth="1.9" />
            <path d="M112 133 L118 143 M150 133 L156 143" stroke="#FFFFFF" strokeWidth="1.4" opacity="0.34" strokeLinecap="round" />
          </g>
        )}
        {has('oval_sunglasses') && (
          <g stroke="#0A0A0C" strokeWidth="2.2">
            {/* Sleek 90s narrow black oval retro sunglasses */}
            <ellipse cx="121" cy="137" rx="14.5" ry="7.8" fill="#121216" />
            <ellipse cx="159" cy="137" rx="14.5" ry="7.8" fill="#121216" />
            <path d="M135.5 137 L144.5 137" strokeWidth="2.8" />
            <path d="M106.5 136 L98 134 M173.5 136 L182 134" fill="none" strokeWidth="2" />
            <path d="M112 133.5 L117 140 M150 133.5 L155 140" stroke="#FFFFFF" strokeWidth="1.4" opacity="0.36" strokeLinecap="round" />
          </g>
        )}
        {has('sunglasses') && (
          <g stroke="#111827" strokeWidth="2.2">
            <path d="M105 130 L135 130 Q136 148 121 148 Q106 148 105 130 Z" fill="#18181B" />
            <path d="M145 130 L175 130 Q174 148 159 148 Q144 148 145 130 Z" fill="#18181B" />
            <path d="M135 133 L145 133" strokeWidth="2.8" />
            <path d="M111 134 L117 143" stroke="#FFFFFF" strokeWidth="1.8" opacity="0.35" strokeLinecap="round" />
            <path d="M151 134 L157 143" stroke="#FFFFFF" strokeWidth="1.8" opacity="0.35" strokeLinecap="round" />
          </g>
        )}
        {has('earmuffs') && (
          <g>
            {/* Fluffy plush black winter earmuffs headband + ear cushions */}
            <path
              d="M93 136 C91 80 189 80 187 136"
              fill="none"
              stroke="#141416"
              strokeWidth="9"
              strokeLinecap="round"
            />
            <path
              d="M93 136 C91 80 189 80 187 136"
              fill="none"
              stroke="#2C2C30"
              strokeWidth="3.2"
              strokeLinecap="round"
              opacity="0.7"
            />
            <ellipse cx="92" cy="142" rx="14" ry="18" fill="#151518" stroke="#000000" strokeWidth="1.8" />
            <ellipse cx="92" cy="142" rx="10" ry="13" fill="#232327" opacity="0.65" />
            <ellipse cx="188" cy="142" rx="14" ry="18" fill="#151518" stroke="#000000" strokeWidth="1.8" />
            <ellipse cx="188" cy="142" rx="10" ry="13" fill="#232327" opacity="0.65" />
          </g>
        )}
      </g>

      {/* HANDBAGS / TORBICE */}
      {config.bagStyle === 'crossbody' && (
        <g>
          {/* Gold chain crossbody strap */}
          <path d="M108 197 Q142 252 178 308" fill="none" stroke="#D4AF37" strokeWidth="2.5" strokeDasharray="3.5 1.8" />
          {/* Quilted leather crossbody bag */}
          <rect x="164" y="294" width="38" height="30" rx="5" fill={config.bagColor} stroke={bagEdge} strokeWidth="2" />
          <path d="M164 301 L183 313 L202 301" fill="none" stroke={bagLight} strokeWidth="1.6" opacity="0.8" />
          <path d="M174 294 L164 316 M186 294 L174 324 M196 298 L184 324" fill="none" stroke={bagLight} strokeWidth="0.9" opacity="0.38" />
          <rect x="180" y="309" width="6" height="5" rx="1.2" fill="#D4AF37" stroke={OUTLINE} strokeWidth="0.7" />
        </g>
      )}
      {config.bagStyle === 'shoulder' && (
        <g>
          {/* Chic Y2K baguette shoulder bag neatly tucked under shoulder */}
          <path d="M170 197 Q182 224 185 256" fill="none" stroke={bagDark} strokeWidth="3.2" strokeLinecap="round" />
          <path d="M168 252 Q188 245 208 252 L210 272 Q188 279 166 272 Z" fill={config.bagColor} stroke={bagEdge} strokeWidth="2" strokeLinejoin="round" />
          <path d="M170 254 Q188 261 206 254" fill="none" stroke={bagLight} strokeWidth="1.8" opacity="0.75" />
          <circle cx="188" cy="260" r="2.4" fill="#CBD5E1" stroke={OUTLINE} strokeWidth="0.8" />
        </g>
      )}
      {config.bagStyle === 'canvas_tote' && (
        <g>
          {/* Casual cream canvas tote bag hanging over right shoulder */}
          <path d="M172 198 C176 226 184 258 188 286" fill="none" stroke="#EAE2D3" strokeWidth="4.4" strokeLinecap="round" />
          <path d="M176 198 C184 226 194 258 198 286" fill="none" stroke="#EAE2D3" strokeWidth="4.4" strokeLinecap="round" />
          <path
            d="M172 284 L208 284 L212 344 Q190 352 168 344 Z"
            fill="#F3ECE0"
            stroke="#8A7E6B"
            strokeWidth="1.9"
            strokeLinejoin="round"
          />
          {/* Minimal printed graphic lines on canvas tote */}
          <path d="M179 306 L199 306 M181 314 L196 314 M184 322 L195 322" stroke="#2D2A26" strokeWidth="1.8" opacity="0.65" strokeLinecap="round" />
        </g>
      )}
      {config.bagStyle === 'tote' && (
        <g>
          {/* Structured luxury tote bag hanging from right hand */}
          <path d="M188 298 C188 282 204 282 204 298" fill="none" stroke={bagDark} strokeWidth="3" strokeLinecap="round" />
          <path d="M176 300 L218 300 L224 344 Q199 350 170 344 Z" fill={config.bagColor} stroke={bagEdge} strokeWidth="2.1" strokeLinejoin="round" />
          <path d="M178 303 L216 303 L221 340 L174 340 Z" fill="url(#simsLeatherSheen)" />
          <path d="M194 313 L200 313" stroke="#D4AF37" strokeWidth="2.4" strokeLinecap="round" />
        </g>
      )}
      {config.bagStyle === 'clutch' && (
        <g>
          {/* Sleek evening clutch tucked under arm/hand */}
          <rect x="64" y="290" width="38" height="22" rx="4" transform="rotate(-10 83 301)" fill={config.bagColor} stroke={bagEdge} strokeWidth="2" />
          <path d="M66 297 L84 303 L100 293" fill="none" stroke={bagLight} strokeWidth="1.5" opacity="0.72" />
          <rect x="81" y="298" width="6" height="4" rx="1" transform="rotate(-10 84 300)" fill="#E2E8F0" />
        </g>
      )}
      {config.bagStyle === 'mini_bag' && (
        <g>
          {/* Cute luxury top-handle mini purse hanging from left hand */}
          <path d="M77 302 C77 289 93 289 93 302" fill="none" stroke={bagEdge} strokeWidth="2.8" strokeLinecap="round" />
          <path d="M70 304 L100 304 L104 328 Q85 332 66 328 Z" fill={config.bagColor} stroke={bagEdge} strokeWidth="2" strokeLinejoin="round" />
          <path d="M71 308 Q85 316 99 308" fill="none" stroke={bagLight} strokeWidth="1.5" opacity="0.72" />
          <circle cx="85" cy="314" r="2.2" fill="#D4AF37" />
        </g>
      )}
      {config.bagStyle === 'heart_bag' && (
        <g>
          {/* Adorable glossy heart-shaped purse on gold chain */}
          <path d="M172 197 Q140 250 100 300" fill="none" stroke="#D4AF37" strokeWidth="2.2" strokeDasharray="3 1.5" />
          <path
            d="M84 304 C78 294 64 297 65 310 C66 322 84 333 84 333 C84 333 102 322 103 310 C104 297 90 294 84 304 Z"
            fill={config.bagColor}
            stroke={bagEdge}
            strokeWidth="2"
            strokeLinejoin="round"
          />
          <path d="M72 305 Q75 301 79 303" fill="none" stroke="#FFFFFF" strokeWidth="2" opacity="0.45" strokeLinecap="round" />
        </g>
      )}
      {config.bagStyle === 'backpack' && (
        <g>
          {/* Stylish mini leather backpack straps over shoulders */}
          <path d="M107 196 Q103 230 101 264" fill="none" stroke={config.bagColor} strokeWidth="5.2" strokeLinecap="round" />
          <path d="M173 196 Q177 230 179 264" fill="none" stroke={config.bagColor} strokeWidth="5.2" strokeLinecap="round" />
          <path d="M107 196 Q103 230 101 264" fill="none" stroke={bagLight} strokeWidth="1.4" strokeDasharray="3 4" opacity="0.7" />
          <path d="M173 196 Q177 230 179 264" fill="none" stroke={bagLight} strokeWidth="1.4" strokeDasharray="3 4" opacity="0.7" />
          {/* Little backpack body peeking on right hip */}
          <rect x="176" y="250" width="24" height="32" rx="8" fill={config.bagColor} stroke={bagEdge} strokeWidth="1.8" />
          <path d="M180 268 L196 268" stroke="#D4AF37" strokeWidth="1.8" strokeDasharray="2 1.5" />
        </g>
      )}

      {/* FRONT HAIR & BANGS (seamless overlap, zero gaps, pure true black when selected) */}
      <g transform={frontHairTransform}>
        {config.hairStyle === 'signature_waves' && (
          <g>
            {/* Full lush rounded crown seamlessly connecting to both side locks */}
            <path
              d="M88 134 C86 84 118 76 142 82 C168 76 196 84 192 134 C180 108 160 98 143 106 C124 98 102 108 88 134 Z"
              fill={hairFrontFill}
              stroke={hairStroke}
              strokeWidth="2.0"
              strokeLinejoin="round"
            />
            {/* Softly tapered face-framing side locks ending cleanly at collarbones so outfit/arms stay unobstructed */}
            <path
              d="M94 102 C82 134 81 164 89 194 C99 182 104 156 108 112 Z"
              fill={hairFrontFill}
              stroke={hairStroke}
              strokeWidth="1.9"
              strokeLinejoin="round"
            />
            <path
              d="M186 102 C198 134 199 164 191 194 C181 182 176 156 172 112 Z"
              fill={hairFrontFill}
              stroke={hairStroke}
              strokeWidth="1.9"
              strokeLinejoin="round"
            />
            {/* Wispy feathered cheek-framing curtain strands framing temples (leaving glasses clear) */}
            <path
              d="M140 98 C122 100 102 116 94 156 C98 136 110 118 128 107 Z"
              fill={hairBaseFill}
              stroke={hairStroke}
              strokeWidth="1.4"
              strokeLinejoin="round"
            />
            <path
              d="M144 98 C162 100 180 116 188 156 C184 136 170 118 154 107 Z"
              fill={hairBaseFill}
              stroke={hairStroke}
              strokeWidth="1.4"
              strokeLinejoin="round"
            />
            {/* Neutral glossy wave shading (no blue tint!) */}
            <path d="M97 148 C90 166 96 178 92 188 M183 148 C190 166 184 178 188 188" fill="none" stroke={hairSheen} strokeWidth="1.9" opacity="0.45" strokeLinecap="round" />
            <path d="M142 84 L142 105" stroke={hairDark} strokeWidth="1.6" opacity="0.65" />
            <path d="M108 98 Q124 89 137 94 M147 94 Q160 89 173 98" fill="none" stroke={hairSheen} strokeWidth="3.2" strokeLinecap="round" opacity="0.48" />
          </g>
        )}
        {config.hairStyle === 'long_wave' && (
          <g>
            <path
              d="M88 132 C88 80 192 80 192 132 C182 110 164 102 142 112 C122 102 100 110 88 132 Z"
              fill={hairFrontFill}
              stroke={hairStroke}
              strokeWidth="2.0"
            />
            <path
              d="M93 108 C83 140 84 170 94 196 C104 180 105 148 109 112 Z"
              fill={hairFrontFill}
              stroke={hairStroke}
              strokeWidth="1.9"
              strokeLinejoin="round"
            />
            <path
              d="M187 108 C197 140 196 170 186 196 C176 180 175 148 171 112 Z"
              fill={hairFrontFill}
              stroke={hairStroke}
              strokeWidth="1.9"
              strokeLinejoin="round"
            />
            <path d="M140 85 L140 110" stroke={hairDark} strokeWidth="1.6" opacity="0.6" />
            <path d="M109 98 Q138 86 168 98" fill="none" stroke={hairSheen} strokeWidth="3.2" strokeLinecap="round" opacity="0.48" />
          </g>
        )}
        {config.hairStyle === 'straight_long' && (
          <g>
            <path
              d="M89 132 C89 80 191 80 191 132 C176 108 158 102 140 110 C122 102 104 108 89 132 Z"
              fill={hairFrontFill}
              stroke={hairStroke}
              strokeWidth="2.0"
            />
            {/* Sleek tapered side strands resting softly at collarbones (never covering arms, corset, or phone!) */}
            <path d="M91 114 C86 146 86 172 91 196 C99 186 103 160 106 116 Z" fill={hairFrontFill} stroke={hairStroke} strokeWidth="1.8" strokeLinejoin="round" />
            <path d="M189 114 C194 146 194 172 189 196 C181 186 177 160 174 116 Z" fill={hairFrontFill} stroke={hairStroke} strokeWidth="1.8" strokeLinejoin="round" />
            <path d="M140 86 L140 110" stroke={hairDark} strokeWidth="1.6" opacity="0.6" />
            <path d="M110 98 Q140 87 170 98" fill="none" stroke={hairSheen} strokeWidth="3.4" strokeLinecap="round" opacity="0.48" />
          </g>
        )}
        {config.hairStyle === 'curtain_bangs' && (
          <g>
            <path
              d="M88 134 C87 80 193 80 192 134 Z"
              fill={hairFrontFill}
              stroke={hairStroke}
              strokeWidth="2.0"
            />
            <path d="M140 94 C122 100 102 120 92 162 C86 132 96 98 130 90 Z" fill={hairFrontFill} stroke={hairStroke} strokeWidth="1.9" />
            <path d="M140 94 C158 100 178 120 188 162 C194 132 184 98 150 90 Z" fill={hairFrontFill} stroke={hairStroke} strokeWidth="1.9" />
            <path d="M108 97 Q124 88 136 93 M144 93 Q156 88 172 97" fill="none" stroke={hairSheen} strokeWidth="3.2" strokeLinecap="round" opacity="0.48" />
          </g>
        )}
        {config.hairStyle === 'wolf_cut' && (
          <g>
            <path
              d="M88 132 C88 80 192 80 192 132 L178 118 L164 124 L152 110 L140 120 L128 110 L116 124 L102 118 Z"
              fill={hairFrontFill}
              stroke={hairStroke}
              strokeWidth="2.1"
              strokeLinejoin="round"
            />
            <path d="M92 112 L81 162 L95 158 L95 186 L108 170 L108 116 Z" fill={hairFrontFill} stroke={hairStroke} strokeWidth="1.9" />
            <path d="M188 112 L199 162 L185 158 L185 186 L172 170 L172 116 Z" fill={hairFrontFill} stroke={hairStroke} strokeWidth="1.9" />
            <path d="M112 97 Q140 86 168 97" fill="none" stroke={hairSheen} strokeWidth="3.2" strokeLinecap="round" opacity="0.48" />
          </g>
        )}
        {config.hairStyle === 'half_up' && (
          <g>
            <path
              d="M89 132 C89 82 191 82 191 132 C178 110 158 104 140 112 C122 104 102 110 89 132 Z"
              fill={hairFrontFill}
              stroke={hairStroke}
              strokeWidth="2.0"
            />
            <path d="M92 112 C85 144 87 174 96 196 C104 176 104 144 108 114 Z" fill={hairFrontFill} stroke={hairStroke} strokeWidth="1.9" strokeLinejoin="round" />
            <path d="M188 112 C195 144 193 174 184 196 C176 176 176 144 172 114 Z" fill={hairFrontFill} stroke={hairStroke} strokeWidth="1.9" strokeLinejoin="round" />
            <path d="M112 99 Q140 89 168 99" fill="none" stroke={hairSheen} strokeWidth="3.2" strokeLinecap="round" opacity="0.48" />
          </g>
        )}
        {config.hairStyle === 'sleek_bob' && (
          <g>
            <path
              d="M88 132 C88 82 192 82 192 132 C178 110 158 106 140 114 C122 106 102 110 88 132 Z"
              fill={hairFrontFill}
              stroke={hairStroke}
              strokeWidth="2.0"
            />
            <path d="M92 110 L83 212 Q94 218 105 210 L107 114 Z" fill={hairFrontFill} stroke={hairStroke} strokeWidth="1.9" />
            <path d="M188 110 L197 212 Q186 218 175 210 L173 114 Z" fill={hairFrontFill} stroke={hairStroke} strokeWidth="1.9" />
            <path d="M114 98 Q140 88 166 98" fill="none" stroke={hairSheen} strokeWidth="3.2" strokeLinecap="round" opacity="0.48" />
          </g>
        )}
        {config.hairStyle === 'bob' && (
          <g>
            <path
              d="M89 134 C87 82 193 82 191 134 C178 110 158 108 140 118 C122 108 102 110 89 134 Z"
              fill={hairFrontFill}
              stroke={hairStroke}
              strokeWidth="2.0"
            />
            <path d="M92 112 L85 186 Q95 192 105 184 L107 114 Z" fill={hairFrontFill} stroke={hairStroke} strokeWidth="1.9" />
            <path d="M188 112 L195 186 Q185 192 175 184 L173 114 Z" fill={hairFrontFill} stroke={hairStroke} strokeWidth="1.9" />
            <path d="M114 98 Q140 88 166 98" fill="none" stroke={hairSheen} strokeWidth="3.0" strokeLinecap="round" opacity="0.46" />
          </g>
        )}
        {(config.hairStyle === 'high_bun' ||
          config.hairStyle === 'ponytail' ||
          config.hairStyle === 'space_buns') && (
          <g>
            <path
              d="M93 130 C93 84 187 84 187 130 C176 112 158 104 140 112 C122 104 104 112 93 130 Z"
              fill={hairFrontFill}
              stroke={hairStroke}
              strokeWidth="2.0"
            />
            <path d="M116 99 Q140 90 164 99" fill="none" stroke={hairSheen} strokeWidth="3.0" strokeLinecap="round" opacity="0.46" />
          </g>
        )}
        {config.hairStyle === 'curly' && (
          <g fill={hairBaseFill} stroke={hairStroke} strokeWidth="2.0">
            <circle cx="106" cy="108" r="19" />
            <circle cx="128" cy="95" r="20" />
            <circle cx="152" cy="95" r="20" />
            <circle cx="174" cy="108" r="19" />
            <circle cx="95" cy="126" r="16" />
            <circle cx="185" cy="126" r="16" />
          </g>
        )}
        {config.hairStyle === 'braids' && (
          <g>
            <path
              d="M92 132 C92 84 188 84 188 132 C176 112 156 106 140 116 C124 106 104 112 92 132 Z"
              fill={hairFrontFill}
              stroke={hairStroke}
              strokeWidth="2.0"
            />
            <path d="M140 92 L140 115" stroke={hairDark} strokeWidth="2" />
          </g>
        )}
        {config.hairStyle === 'short_pixie' && (
          <g>
            <path
              d="M90 134 C88 84 182 78 190 124 C190 132 184 138 180 132 C172 114 152 108 134 116 C118 106 102 116 96 134 Z"
              fill={hairFrontFill}
              stroke={hairStroke}
              strokeWidth="2.0"
            />
            <path d="M114 97 Q142 86 168 97" fill="none" stroke={hairSheen} strokeWidth="3.0" strokeLinecap="round" opacity="0.46" />
          </g>
        )}

        {/* BLONDE BLEACHED HIGHLIGHTS / STREAKS ("blajhovani pramenovi") */}
        {config.hairHighlights === 'blonde_streaks' && (
          <g fill="none" strokeLinecap="round">
            {/* Lush multi-width bleached ribbons along both sides & crown */}
            <path d="M104 102 C95 144 90 192 97 254" stroke="#F6E9BE" strokeWidth="4.4" opacity="0.88" />
            <path d="M176 102 C185 144 190 192 183 254" stroke="#F6E9BE" strokeWidth="4.4" opacity="0.88" />
            <path d="M95 124 C86 164 83 210 90 268" stroke="#E6C27D" strokeWidth="3.2" opacity="0.82" />
            <path d="M185 124 C194 164 197 210 190 268" stroke="#E6C27D" strokeWidth="3.2" opacity="0.82" />
            <path d="M126 98 Q112 122 101 156" stroke="#F8EBC4" strokeWidth="3.3" opacity="0.85" />
            <path d="M154 98 Q168 122 179 156" stroke="#F8EBC4" strokeWidth="3.3" opacity="0.85" />
            <path d="M135 95 Q122 110 112 132" stroke="#E8C783" strokeWidth="2.4" opacity="0.78" />
            <path d="M145 95 Q158 110 168 132" stroke="#E8C783" strokeWidth="2.4" opacity="0.78" />
          </g>
        )}
        {config.hairHighlights === 'honey_balayage' && (
          <g fill="none" stroke={highlightHex} strokeLinecap="round" opacity="0.78">
            <path d="M96 158 Q88 206 96 270" strokeWidth="7.5" />
            <path d="M184 158 Q192 206 184 270" strokeWidth="7.5" />
            <path d="M104 172 Q96 212 103 262" stroke="#F5DFAB" strokeWidth="4.2" opacity="0.85" />
            <path d="M176 172 Q184 212 177 262" stroke="#F5DFAB" strokeWidth="4.2" opacity="0.85" />
          </g>
        )}
        {config.hairHighlights === 'money_piece' && (
          <g fill="none" stroke={highlightHex} strokeLinecap="round" opacity="0.92">
            <path d="M132 100 C116 112 103 132 95 170" strokeWidth="5.4" />
            <path d="M148 100 C164 112 177 132 185 170" strokeWidth="5.4" />
          </g>
        )}
        {config.hairHighlights === 'half_half' && (
          <line x1="140" y1="84" x2="140" y2="112" stroke="#1A1614" strokeWidth="1.8" opacity="0.7" />
        )}
        {config.hairHighlights === 'half_satirana' && (
          <line x1="140" y1="84" x2="140" y2="112" stroke="#1A1614" strokeWidth="1.8" opacity="0.7" />
        )}

        {/* NATURAL DARKER ROOT SHADOW for bronde_roots hair color */}
        {isBrondeRoots && (
          <g opacity="0.58" pointerEvents="none">
            <path
              d="M96 112 C102 82 178 82 184 112 C170 96 154 94 140 100 C126 94 110 96 96 112 Z"
              fill="#4E4237"
            />
            <path d="M140 85 L140 106" stroke="#362D25" strokeWidth="2.1" />
          </g>
        )}
      </g>

      {/* MIRROR SELFIE RAISED ARM + BURGUNDY IPHONE (renders cleanly over hair/outfit) */}
      {isMirrorSelfie && (
        <g>
          {/* Smoothly proportioned bent right arm reaching up beside face */}
          <path
            d="M174 198 C196 200 218 214 221 226 C224 236 218 240 209 236 C201 232 193 216 172 212 Z"
            fill={config.skinTone}
            stroke={OUTLINE}
            strokeWidth="2.1"
            strokeLinejoin="round"
          />
          <path
            d="M210 228 L201 158 L215 155 L223 224 C223 232 211 234 210 228 Z"
            fill={config.skinTone}
            stroke={OUTLINE}
            strokeWidth="2.1"
            strokeLinejoin="round"
          />
          {/* Optional sheer mesh, trench coat, or cropped blazer sleeve over raised mirror-selfie arm */}
          {config.topStyle === 'sheer_mesh_top' && (
            <>
              <path d="M174 198 C196 200 218 214 221 226 C224 236 218 240 209 236 C201 232 193 216 172 212 Z" fill={config.topColor} fillOpacity="0.52" stroke={isDarkTop ? '#09090B' : OUTLINE} strokeWidth="1.6" strokeLinejoin="round" />
              <path d="M210 228 L201 158 L215 155 L223 224 C223 232 211 234 210 228 Z" fill={config.topColor} fillOpacity="0.52" stroke={isDarkTop ? '#09090B' : OUTLINE} strokeWidth="1.6" strokeLinejoin="round" />
            </>
          )}
          {config.topStyle === 'trench_coat' && (
            <>
              <path d="M174 198 C196 200 218 214 221 226 C224 236 218 240 209 236 C201 232 193 216 172 212 Z" fill="#D8C7A8" stroke="#5C4D38" strokeWidth="1.9" strokeLinejoin="round" />
              <path d="M210 228 L201 158 L215 155 L223 224 C223 232 211 234 210 228 Z" fill="#D8C7A8" stroke="#5C4D38" strokeWidth="1.9" strokeLinejoin="round" />
            </>
          )}
          {config.topStyle === 'cropped_blazer_dress' && (
            <>
              <path d="M174 198 C196 200 218 214 221 226 C224 236 218 240 209 236 C201 232 193 216 172 212 Z" fill="#18181B" stroke="#000000" strokeWidth="1.9" strokeLinejoin="round" />
              <path d="M210 228 L201 158 L215 155 L223 224 C223 232 211 234 210 228 Z" fill="#18181B" stroke="#000000" strokeWidth="1.9" strokeLinejoin="round" />
            </>
          )}
          {/* Burgundy smartphone body */}
          <rect
            x="189"
            y="112"
            width="29"
            height="54"
            rx="5.5"
            fill="#4A0F1D"
            stroke="#1F060C"
            strokeWidth="1.8"
          />
          {/* Camera island & triple lenses */}
          <rect x="192" y="115" width="13.5" height="14" rx="3" fill="#320913" stroke="#6B1B2E" strokeWidth="0.9" />
          <circle cx="195.8" cy="118.8" r="2.2" fill="#0B0E14" stroke="#6B7280" strokeWidth="0.7" />
          <circle cx="195.8" cy="125" r="2.2" fill="#0B0E14" stroke="#6B7280" strokeWidth="0.7" />
          <circle cx="201.8" cy="121.9" r="2.2" fill="#0B0E14" stroke="#6B7280" strokeWidth="0.7" />
          {/* Hand fingers wrapping around the phone */}
          <path d="M214 142 C221 144 221 154 212 158" fill={config.skinTone} stroke={OUTLINE} strokeWidth="1.6" />
          <ellipse cx="192" cy="138" rx="4.5" ry="2.2" fill={config.skinTone} stroke={OUTLINE} strokeWidth="1.2" />
          <ellipse cx="192" cy="144" rx="4.8" ry="2.2" fill={config.skinTone} stroke={OUTLINE} strokeWidth="1.2" />
          <ellipse cx="192.5" cy="150" rx="4.3" ry="2.1" fill={config.skinTone} stroke={OUTLINE} strokeWidth="1.2" />
          {/* Sharp black or white stiletto nails peeking on phone grip */}
          {has('black_nails') && (
            <g fill="#0A0A0C">
              <path d="M188.5 137 L182 135.5 L188.5 139 Z" />
              <path d="M188.2 143 L181.5 142.2 L188.2 145 Z" />
              <path d="M189 149 L182.8 148.8 L189 151 Z" />
            </g>
          )}
          {has('white_nails') && (
            <g fill="#FAF8F4" stroke="#B8B0A6" strokeWidth="0.5">
              <path d="M188.5 137 L181.5 135.5 L188.5 139 Z" />
              <path d="M188.2 143 L181 142.2 L188.2 145 Z" />
              <path d="M189 149 L182.4 148.8 L189 151 Z" />
            </g>
          )}
        </g>
      )}

      {/* HAND UNDER CHIN POSE (IMG_4461 cozy selfie vibe) */}
      {isHandChin && (
        <g>
          <path
            d="M174 198 C196 202 214 222 214 238 C214 248 203 252 195 246 C188 240 184 222 172 212 Z"
            fill={config.skinTone}
            stroke={OUTLINE}
            strokeWidth="2.1"
            strokeLinejoin="round"
          />
          <path
            d="M204 242 L154 186 L165 177 L213 232 Z"
            fill={config.skinTone}
            stroke={OUTLINE}
            strokeWidth="2.1"
            strokeLinejoin="round"
          />
          {config.topStyle === 'lace_sleeve_top' && (
            <>
              <path d="M174 198 C196 202 214 222 214 238 C214 248 203 252 195 246 C188 240 184 222 172 212 Z" fill="url(#simsLacePattern)" />
              <path d="M204 242 L154 186 L165 177 L213 232 Z" fill="url(#simsLacePattern)" />
            </>
          )}
          {config.topStyle === 'sheer_mesh_top' && (
            <>
              <path d="M174 198 C196 202 214 222 214 238 C214 248 203 252 195 246 C188 240 184 222 172 212 Z" fill={config.topColor} fillOpacity="0.52" stroke={isDarkTop ? '#09090B' : OUTLINE} strokeWidth="1.6" strokeLinejoin="round" />
              <path d="M204 242 L154 186 L165 177 L213 232 Z" fill={config.topColor} fillOpacity="0.52" stroke={isDarkTop ? '#09090B' : OUTLINE} strokeWidth="1.6" strokeLinejoin="round" />
            </>
          )}
          {(config.topStyle === 'cropped_turtleneck' ||
            config.topStyle === 'sweater' ||
            config.topStyle === 'hoodie' ||
            config.topStyle === 'leather_crop_white' ||
            config.topStyle === 'leather_jacket' ||
            config.topStyle === 'trench_coat' ||
            config.topStyle === 'cropped_blazer_dress') && (
            <g
              fill={
                config.topStyle === 'trench_coat'
                  ? '#D8C7A8'
                  : config.topStyle === 'cropped_blazer_dress'
                    ? '#18181B'
                    : config.topColor
              }
              stroke={config.topStyle === 'trench_coat' ? '#5C4D38' : OUTLINE}
              strokeWidth="1.9"
              strokeLinejoin="round"
            >
              <path d="M174 198 C196 202 214 222 214 238 C214 248 203 252 195 246 C188 240 184 222 172 212 Z" />
              <path d="M204 242 L160 193 L171 184 L213 232 Z" />
            </g>
          )}
          {has('gold_watch') && (
            <g transform="rotate(-41 169 192)">
              <rect x="160" y="189" width="18" height="6.5" rx="2" fill="#D4AF37" stroke="#856514" strokeWidth="1" />
              <circle cx="169" cy="192.2" r="3.4" fill="#FFFDF5" stroke="#B48A20" strokeWidth="1.2" />
            </g>
          )}
          {/* Hand gracefully resting beneath chin */}
          <path
            d="M161 182 Q144 186 135 179 Q142 173 157 174 Z"
            fill={config.skinTone}
            stroke={OUTLINE}
            strokeWidth="1.7"
            strokeLinejoin="round"
          />
          {(has('white_nails') || has('black_nails')) && (
            <path
              d="M136 179 L127 176 L137 175 Z"
              fill={has('white_nails') ? '#FAF8F4' : '#0A0A0C'}
              stroke={has('white_nails') ? '#B8B0A6' : '#000000'}
              strokeWidth="0.6"
            />
          )}
        </g>
      )}

      {/* HANDS UP BY HEAD / EARMUFFS POSE (IMG_4460 & IMG_4464) */}
      {hasBothArmsUp && (
        <g>
          {/* Left raised bent arm */}
          <path
            d="M104 198 C82 198 62 210 62 222 C62 232 72 234 80 226 C88 218 96 210 108 212 Z"
            fill={config.skinTone}
            stroke={OUTLINE}
            strokeWidth="2.1"
            strokeLinejoin="round"
          />
          <path
            d="M64 220 L82 146 L95 149 L79 224 Z"
            fill={config.skinTone}
            stroke={OUTLINE}
            strokeWidth="2.1"
            strokeLinejoin="round"
          />
          {/* Right raised bent arm */}
          <path
            d="M176 198 C198 198 218 210 218 222 C218 232 208 234 200 226 C192 218 184 210 172 212 Z"
            fill={config.skinTone}
            stroke={OUTLINE}
            strokeWidth="2.1"
            strokeLinejoin="round"
          />
          <path
            d="M216 220 L198 146 L185 149 L201 224 Z"
            fill={config.skinTone}
            stroke={OUTLINE}
            strokeWidth="2.1"
            strokeLinejoin="round"
          />
          {/* Matching sleeves on raised arms for sweater/hoodie/turtleneck/jacket */}
          {(config.topStyle === 'cropped_turtleneck' ||
            config.topStyle === 'sweater' ||
            config.topStyle === 'hoodie' ||
            config.topStyle === 'leather_crop_white' ||
            config.topStyle === 'leather_jacket') && (
            <g fill={config.topColor} stroke={OUTLINE} strokeWidth="2" strokeLinejoin="round">
              <path d="M104 198 C82 198 62 210 62 222 C62 232 72 234 80 226 C88 218 96 210 108 212 Z" />
              <path d="M64 220 L82 150 L95 153 L79 224 Z" />
              <path d="M176 198 C198 198 218 210 218 222 C218 232 208 234 200 226 C192 218 184 210 172 212 Z" />
              <path d="M216 220 L198 150 L185 153 L201 224 Z" />
            </g>
          )}
          {/* Matching hands gently touching earmuffs or sunglasses */}
          <ellipse cx="89" cy="144" rx="8.5" ry="7" fill={config.skinTone} stroke={OUTLINE} strokeWidth="1.7" />
          <ellipse cx="191" cy="144" rx="8.5" ry="7" fill={config.skinTone} stroke={OUTLINE} strokeWidth="1.7" />
        </g>
      )}
    </svg>
  );
}

interface SimsCatSvgProps {
  config: CharacterConfig;
  className?: string;
}

export function SimsCatSvg({ config, className = '' }: SimsCatSvgProps) {
  if (!config.catEnabled) return null;

  let bodyColor = '#E08B3C';
  let spotColor = '#C46822';
  let chestColor = '#FFF3DF';
  let earInner = '#F5B5B5';
  let tailTip = bodyColor;

  if (config.catBreed === 'calico') {
    bodyColor = '#F5EEE4';
    spotColor = '#D97B29';
    chestColor = '#FFFFFF';
    tailTip = '#2C2A2E';
  } else if (config.catBreed === 'tuxedo') {
    bodyColor = '#282C34';
    spotColor = '#1C1F24';
    chestColor = '#F8FAFC';
    tailTip = '#F8FAFC';
  } else if (config.catBreed === 'siamese') {
    bodyColor = '#E6D5BE';
    spotColor = '#6B4D38';
    chestColor = '#F5ECE0';
    tailTip = '#5C402E';
  } else if (config.catBreed === 'black') {
    bodyColor = '#23262C';
    spotColor = '#181A1F';
    chestColor = '#2E323A';
    earInner = '#4B3A42';
    tailTip = '#23262C';
  } else if (config.catBreed === 'white') {
    bodyColor = '#F7F5F0';
    spotColor = '#E2DDD4';
    chestColor = '#FFFFFF';
    tailTip = '#F7F5F0';
  } else if (config.catBreed === 'gray_tabby') {
    bodyColor = '#919AA5';
    spotColor = '#616A75';
    chestColor = '#E5E8EC';
    tailTip = '#616A75';
  } else if (config.catBreed === 'ginger_cream') {
    bodyColor = '#F2C18D';
    spotColor = '#D99152';
    chestColor = '#FFF9F0';
    tailTip = '#D99152';
  } else if (config.catBreed === 'brown_spotted') {
    bodyColor = '#B58458';
    spotColor = '#5E3A1E';
    chestColor = '#EEDEC9';
    tailTip = '#4E2E16';
  } else if (config.catBreed === 'pink_sphinx') {
    bodyColor = '#E4B8A8';
    spotColor = '#C78E7B';
    chestColor = '#F2D3C7';
    earInner = '#E89B9B';
    tailTip = '#D39C89';
  }

  const species = config.catSpecies ?? 'domaca';
  const mood = config.catMood ?? 'cute';
  const size = config.catSize ?? 'medium';

  const isSiameseMask =
    config.catBreed === 'siamese' || species === 'siamese_type' || species === 'ragdoll';
  const isTabby = config.catBreed === 'orange_tabby' || config.catBreed === 'gray_tabby';
  const isSpotted = config.catBreed === 'brown_spotted' || species === 'bengal';
  const isFluffy = species === 'persian' || species === 'mainecoon' || species === 'ragdoll';
  const isSphinx = species === 'sphinx';
  const isBritish = species === 'british';
  const isMaineCoon = species === 'mainecoon';

  const scaleTransform =
    size === 'small'
      ? 'translate(60, 126) scale(0.8) translate(-60, -126)'
      : size === 'large'
        ? 'translate(60, 126) scale(1.12) translate(-60, -126)'
        : size === 'chonky'
          ? 'translate(60, 126) scale(1.16, 0.96) translate(-60, -126)'
          : undefined;

  const bodyRx = isSphinx ? 21 : isBritish || isFluffy ? 32 : 28;
  const headRx = isSphinx ? 24 : isBritish || species === 'persian' ? 32 : 28;
  const tailStroke = isSphinx ? 5.5 : isFluffy ? 14 : 9;
  const tailOutline = tailStroke + 4;

  return (
    <svg
      viewBox="0 0 130 140"
      className={`select-none ${className}`}
      role="img"
      aria-label={config.catName ? `Mačka ${config.catName}` : 'Tvoja mačka'}
    >
      {/* Ground shadow */}
      <ellipse
        cx="64"
        cy="126"
        rx={size === 'small' ? 30 : size === 'large' || size === 'chonky' ? 44 : 38}
        ry="8.5"
        fill="rgba(42, 28, 18, 0.3)"
      />

      <g transform={scaleTransform}>
        {/* Wagging tail */}
        <g className="cat-tail-wag">
          <path
            d="M84 114 C112 114 122 86 110 66"
            fill="none"
            stroke={OUTLINE}
            strokeWidth={tailOutline}
            strokeLinecap="round"
          />
          <path
            d="M84 114 C112 114 122 86 110 66"
            fill="none"
            stroke={bodyColor}
            strokeWidth={tailStroke}
            strokeLinecap="round"
          />
          <circle cx="110" cy="66" r={isFluffy ? 7.2 : isSphinx ? 3.2 : 5} fill={tailTip} />
        </g>

        {/* Body */}
        <ellipse cx="60" cy="96" rx={bodyRx} ry="30" fill={bodyColor} stroke={OUTLINE} strokeWidth="2.4" />
        <ellipse cx="60" cy="100" rx={isSphinx ? 12 : 17} ry="20" fill={chestColor} />

        {/* Fluffy chest ruff for Persian / Maine Coon / Ragdoll */}
        {isFluffy && (
          <path
            d="M36 82 Q44 92 50 86 Q56 97 60 90 Q66 97 70 86 Q76 92 84 82 Q76 74 60 76 Q44 74 36 82 Z"
            fill={chestColor}
            stroke={OUTLINE}
            strokeWidth="1.6"
            strokeLinejoin="round"
          />
        )}

        {/* Coat markings on body */}
        {isTabby && (
          <g stroke={spotColor} strokeWidth="3.2" strokeLinecap="round" opacity="0.72">
            <path d="M35 88 L43 90" />
            <path d="M34 99 L42 100" />
            <path d="M77 90 L85 88" />
            <path d="M78 100 L86 99" />
          </g>
        )}
        {isSpotted && (
          <g fill={spotColor} opacity="0.78">
            <ellipse cx="42" cy="91" rx="4.2" ry="3.2" />
            <ellipse cx="46" cy="104" rx="3.4" ry="2.6" />
            <ellipse cx="77" cy="92" rx="4.2" ry="3.2" />
            <ellipse cx="74" cy="106" rx="3.5" ry="2.8" />
          </g>
        )}
        {config.catBreed === 'calico' && (
          <>
            <ellipse cx="42" cy="92" rx="10" ry="12" fill="#D97B29" opacity="0.9" />
            <ellipse cx="78" cy="100" rx="9" ry="10" fill="#2C2A2E" opacity="0.9" />
          </>
        )}

        {/* Front paws */}
        <ellipse cx="48" cy="121" rx="9.5" ry="6.5" fill={chestColor} stroke={OUTLINE} strokeWidth="2" />
        <ellipse cx="72" cy="121" rx="9.5" ry="6.5" fill={chestColor} stroke={OUTLINE} strokeWidth="2" />

        {/* Ears (larger for Sphinx, lynx-tufted for Maine Coon, rounder for British) */}
        {isSphinx ? (
          <>
            <polygon points="33,58 18,16 54,42" fill={bodyColor} stroke={OUTLINE} strokeWidth="2.2" strokeLinejoin="round" />
            <polygon points="36,52 24,25 49,43" fill={earInner} />
            <polygon points="87,58 102,16 66,42" fill={bodyColor} stroke={OUTLINE} strokeWidth="2.2" strokeLinejoin="round" />
            <polygon points="84,52 96,25 71,43" fill={earInner} />
          </>
        ) : (
          <>
            <polygon
              points={isBritish ? '36,56 35,31 53,43' : '36,56 32,24 54,42'}
              fill={isSiameseMask ? spotColor : bodyColor}
              stroke={OUTLINE}
              strokeWidth="2.2"
              strokeLinejoin="round"
            />
            <polygon points={isBritish ? '39,51 39,37 49,44' : '39,50 37,32 50,43'} fill={earInner} />
            <polygon
              points={isBritish ? '84,56 85,31 67,43' : '84,56 88,24 66,42'}
              fill={isSiameseMask ? spotColor : bodyColor}
              stroke={OUTLINE}
              strokeWidth="2.2"
              strokeLinejoin="round"
            />
            <polygon points={isBritish ? '81,51 81,37 71,44' : '81,50 83,32 70,43'} fill={earInner} />
            {isMaineCoon && (
              <g stroke={spotColor} strokeWidth="2.2" strokeLinecap="round">
                <line x1="32" y1="24" x2="29" y2="17" />
                <line x1="88" y1="24" x2="91" y2="17" />
              </g>
            )}
          </>
        )}

        {/* Head */}
        <ellipse cx="60" cy="58" rx={headRx} ry={isBritish ? 26 : 24} fill={bodyColor} stroke={OUTLINE} strokeWidth="2.4" />
        {isFluffy && (
          <g fill={bodyColor}>
            <circle cx="31" cy="60" r="8" />
            <circle cx="89" cy="60" r="8" />
          </g>
        )}
        {isSphinx && (
          <g stroke={spotColor} strokeWidth="1.2" opacity="0.55" fill="none" strokeLinecap="round">
            <path d="M51 40 Q60 37 69 40" />
            <path d="M53 44 Q60 42 67 44" />
          </g>
        )}
        {isSiameseMask && (
          <ellipse
            cx="60"
            cy="64"
            rx="17"
            ry="13"
            fill={species === 'ragdoll' ? '#6D7A8C' : spotColor}
            opacity="0.86"
          />
        )}
        {config.catBreed === 'calico' && (
          <>
            <path d="M35 46 C44 36 58 40 54 54 C46 58 36 54 35 46 Z" fill="#2C2A2E" />
            <path d="M70 38 C82 40 86 52 80 58 C70 58 65 48 70 38 Z" fill="#D97B29" />
          </>
        )}
        {isTabby && (
          <g stroke={spotColor} strokeWidth="2.6" strokeLinecap="round" opacity="0.72">
            <path d="M54 39 L56 46" />
            <path d="M60 37 L60 45" />
            <path d="M66 39 L64 46" />
          </g>
        )}
        {isSpotted && (
          <g fill={spotColor} opacity="0.72">
            <circle cx="44" cy="46" r="2.2" />
            <circle cx="76" cy="46" r="2.2" />
            <circle cx="60" cy="41" r="2.4" />
          </g>
        )}
        {config.catBreed === 'tuxedo' && (
          <path d="M52 60 Q60 54 68 60 Q72 74 60 77 Q48 74 52 60 Z" fill="#F8FAFC" />
        )}

        {/* Cat Eyes based on Mood */}
        {mood === 'sleepy' ? (
          <g fill="none" stroke={OUTLINE} strokeWidth="2.4" strokeLinecap="round">
            <path d="M43 58 Q49 62 55 58" />
            <path d="M65 58 Q71 62 77 58" />
          </g>
        ) : mood === 'happy' ? (
          <g fill="none" stroke={OUTLINE} strokeWidth="2.6" strokeLinecap="round">
            <path d="M43 59 Q49 51 55 59" />
            <path d="M65 59 Q71 51 77 59" />
          </g>
        ) : (
          <g>
            <circle cx="49" cy="57" r="5.6" fill={config.catEyeColor} stroke={OUTLINE} strokeWidth="1.6" />
            <circle cx="71" cy="57" r="5.6" fill={config.catEyeColor} stroke={OUTLINE} strokeWidth="1.6" />
            <ellipse cx="49" cy="57" rx={mood === 'sassy' ? 1.5 : 2} ry="4.2" fill="#0F172A" />
            <ellipse cx="71" cy="57" rx={mood === 'sassy' ? 1.5 : 2} ry="4.2" fill="#0F172A" />
            <circle cx="51" cy="54.8" r="1.4" fill="#FFFFFF" />
            <circle cx="73" cy="54.8" r="1.4" fill="#FFFFFF" />
            {mood === 'sassy' && (
              <g stroke={OUTLINE} strokeWidth="2.3" strokeLinecap="round">
                <line x1="42" y1="50" x2="55" y2="54" />
                <line x1="78" y1="50" x2="65" y2="54" />
              </g>
            )}
          </g>
        )}

        {/* Nose & Mouth */}
        <polygon points="57,64 63,64 60,68" fill="#E87A90" />
        <path
          d={mood === 'sassy' ? 'M54 71 Q60 68 66 71' : 'M54 70 Q57 73 60 69 Q63 73 66 70'}
          fill="none"
          stroke={OUTLINE}
          strokeWidth="1.6"
          strokeLinecap="round"
        />

        {/* Rosy cheeks for cute/happy mood */}
        {(mood === 'cute' || mood === 'happy') && (
          <g fill="#F472B6" opacity="0.34">
            <ellipse cx="40" cy="64" rx="4.2" ry="2.4" />
            <ellipse cx="80" cy="64" rx="4.2" ry="2.4" />
          </g>
        )}

        {/* Whiskers */}
        <g stroke={OUTLINE} strokeWidth="1.3" opacity="0.65" strokeLinecap="round">
          <line x1="25" y1="62" x2="41" y2="64" />
          <line x1="24" y1="68" x2="40" y2="67" />
          <line x1="79" y1="64" x2="95" y2="62" />
          <line x1="80" y1="67" x2="96" y2="68" />
        </g>

        {/* CAT ACCESSORIES */}
        {(config.catAccessory === 'red_collar' || config.catAccessory === 'bell_collar') && (
          <g>
            <path d="M38 78 Q60 88 82 78" fill="none" stroke="#DC2626" strokeWidth="6" strokeLinecap="round" />
            {config.catAccessory === 'bell_collar' && (
              <>
                <circle cx="60" cy="86" r="5" fill="#FACC15" stroke="#92400E" strokeWidth="1.4" />
                <line x1="56.5" y1="87" x2="63.5" y2="87" stroke="#92400E" strokeWidth="1.2" />
              </>
            )}
          </g>
        )}
        {config.catAccessory === 'scarf' && (
          <g>
            <path d="M35 77 Q60 90 85 77" fill="none" stroke="#E11D48" strokeWidth="9" strokeLinecap="round" />
            <path d="M39 78 Q60 89 81 78" fill="none" stroke="#FECDD3" strokeWidth="2.5" strokeDasharray="4 4" />
            <path d="M68 82 L76 105 L66 108 L60 86 Z" fill="#E11D48" stroke="#881337" strokeWidth="1.4" strokeLinejoin="round" />
          </g>
        )}
        {config.catAccessory === 'bow_pink' && (
          <g transform="translate(60, 81)">
            <polygon points="0,0 -11,-5 -11,5" fill="#EC4899" stroke="#831843" strokeWidth="1.3" strokeLinejoin="round" />
            <polygon points="0,0 11,-5 11,5" fill="#EC4899" stroke="#831843" strokeWidth="1.3" strokeLinejoin="round" />
            <circle cx="0" cy="0" r="3.4" fill="#F9A8D4" stroke="#831843" strokeWidth="1.2" />
          </g>
        )}
        {config.catAccessory === 'glasses' && (
          <g fill="rgba(255,255,255,0.22)" stroke="#18181B" strokeWidth="2">
            <circle cx="49" cy="57" r="8.5" />
            <circle cx="71" cy="57" r="8.5" />
            <line x1="57.5" y1="57" x2="62.5" y2="57" />
          </g>
        )}
        {config.catAccessory === 'hat' && (
          <g>
            <path d="M40 38 Q60 12 80 38 Z" fill="#EC4899" stroke="#831843" strokeWidth="1.8" strokeLinejoin="round" />
            <rect x="37" y="36" width="46" height="8" rx="4" fill="#FFF1F2" stroke="#831843" strokeWidth="1.3" />
            <circle cx="60" cy="18" r="5" fill="#FFF1F2" stroke="#831843" strokeWidth="1.2" />
          </g>
        )}
        {config.catAccessory === 'crown' && (
          <polygon
            points="44,39 48,22 55,33 60,18 65,33 72,22 76,39"
            fill="#FACC15"
            stroke="#92400E"
            strokeWidth="1.8"
            strokeLinejoin="round"
          />
        )}
      </g>
    </svg>
  );
}
