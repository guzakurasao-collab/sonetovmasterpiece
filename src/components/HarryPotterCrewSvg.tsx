import { AvatarMood } from './SimsAvatarSvg';

export type HpCrewId = 'harry' | 'hermione' | 'ron' | 'dumbledore';

interface CrewSvgProps {
  id: HpCrewId;
  mood?: AvatarMood;
  className?: string;
}

const OUTLINE = '#1E1614';

export function HarryPotterCrewSvg({ id, mood = 'neutral', className = '' }: CrewSvgProps) {
  const isHarry = id === 'harry';
  const isHermione = id === 'hermione';
  const isRon = id === 'ron';
  const isDumbledore = id === 'dumbledore';

  const skin = isDumbledore ? '#F2D5BE' : isRon ? '#F8D4BA' : '#F4CEB2';
  const skinDark = '#D7A584';
  const hair = isHarry
    ? '#171414'
    : isHermione
      ? '#6B3E26'
      : isRon
        ? '#C2531F'
        : '#E5E7EB';
  const hairDark = isHarry
    ? '#0A0909'
    : isHermione
      ? '#4A2817'
      : isRon
        ? '#923711'
        : '#B8BDC7';

  const eyeColor = isHarry ? '#16A34A' : isHermione ? '#6D4C2F' : isRon ? '#38BDF8' : '#60A5FA';

  const robeFill = isDumbledore ? '#4C1D95' : '#18181B';
  const robeAccent = isDumbledore ? '#FACC15' : '#7F1D1D';

  return (
    <svg
      viewBox="0 0 180 280"
      className={`select-none ${className}`}
      role="img"
      aria-label={
        isHarry
          ? 'Hari Poter'
          : isHermione
            ? 'Hermiona Grejndžer'
            : isRon
              ? 'Ron Vizli'
              : 'Albus Dambldor'
      }
    >
      {/* Ground shadow */}
      <ellipse cx="90" cy="266" rx="44" ry="8" fill="#000000" opacity="0.35" />

      {/* Back hair for Hermione */}
      {isHermione && (
        <path
          d="M42 98 C30 120 26 168 38 198 C44 210 56 212 64 205 L116 205 C124 212 136 210 142 198 C154 168 150 120 138 98 C128 60 52 60 42 98 Z"
          fill={hair}
          stroke={OUTLINE}
          strokeWidth="2.5"
        />
      )}

      {/* Robe body */}
      <path
        d="M52 162 L128 162 L144 252 L36 252 Z"
        fill={robeFill}
        stroke={OUTLINE}
        strokeWidth="2.6"
        strokeLinejoin="round"
      />

      {/* Shoes */}
      <ellipse cx="70" cy="258" rx="14" ry="7" fill="#1F1D1D" stroke={OUTLINE} strokeWidth="2" />
      <ellipse cx="110" cy="258" rx="14" ry="7" fill="#1F1D1D" stroke={OUTLINE} strokeWidth="2" />

      {/* Dumbledore starry robe accents */}
      {isDumbledore && (
        <g fill="#FACC15" opacity="0.88">
          <path d="M90 162 L90 252" stroke="#FACC15" strokeWidth="3" />
          <polygon points="64,195 66,200 71,200 67,203 68,208 64,205 60,208 61,203 57,200 62,200" />
          <polygon points="116,214 118,219 123,219 119,222 120,227 116,224 112,227 113,222 109,219 114,219" />
          <circle cx="70" cy="232" r="2.2" />
          <circle cx="112" cy="186" r="2.2" />
        </g>
      )}

      {/* Hogwarts uniform inner sweater + tie for trio */}
      {!isDumbledore && (
        <g>
          <path d="M74 162 L106 162 L112 214 L68 214 Z" fill="#374151" stroke={OUTLINE} strokeWidth="2" />
          {/* White shirt collar */}
          <polygon points="78,162 90,178 102,162" fill="#F8FAFC" stroke={OUTLINE} strokeWidth="1.6" />
          {/* Gryffindor tie */}
          <path d="M87 172 L93 172 L95 204 L90 212 L85 204 Z" fill="#991B1B" stroke={OUTLINE} strokeWidth="1.5" />
          <line x1="86" y1="184" x2="94" y2="180" stroke="#FACC15" strokeWidth="2.4" />
          <line x1="85.5" y1="196" x2="94.5" y2="192" stroke="#FACC15" strokeWidth="2.4" />
          {/* Inner red lining */}
          <path d="M68 162 L75 162 L72 252 L60 252 Z" fill={robeAccent} opacity="0.65" />
          <path d="M105 162 L112 162 L120 252 L108 252 Z" fill={robeAccent} opacity="0.65" />
        </g>
      )}

      {/* Gryffindor Scarf for Harry & Ron */}
      {(isHarry || isRon) && (
        <g>
          <path
            d="M58 156 Q90 174 122 156 L124 170 Q90 186 56 170 Z"
            fill="#991B1B"
            stroke={OUTLINE}
            strokeWidth="2.2"
          />
          <rect x="64" y="159" width="7" height="12" fill="#FACC15" />
          <rect x="82" y="164" width="7" height="12" fill="#FACC15" />
          <rect x="102" y="161" width="7" height="12" fill="#FACC15" />
          {/* Hanging scarf tail */}
          <path d="M104 168 L119 167 L122 214 L106 214 Z" fill="#991B1B" stroke={OUTLINE} strokeWidth="2" />
          <rect x="105" y="178" width="15" height="6" fill="#FACC15" />
          <rect x="105.5" y="194" width="15.5" height="6" fill="#FACC15" />
        </g>
      )}

      {/* Sleeves & hands */}
      <path d="M52 166 L32 216 L46 222 L62 184" fill={robeFill} stroke={OUTLINE} strokeWidth="2.2" />
      <path d="M128 166 L148 216 L134 222 L118 184" fill={robeFill} stroke={OUTLINE} strokeWidth="2.2" />
      <circle cx="39" cy="221" r="8" fill={skin} stroke={OUTLINE} strokeWidth="2" />
      <circle cx="141" cy="221" r="8" fill={skin} stroke={OUTLINE} strokeWidth="2" />

      {/* Harry's glowing wand */}
      {isHarry && (
        <g>
          <line x1="142" y1="219" x2="168" y2="178" stroke="#6B3E26" strokeWidth="4.2" strokeLinecap="round" />
          <circle cx="169" cy="176" r="5" fill="#FDE047" opacity="0.85" />
          <circle cx="169" cy="176" r="2.6" fill="#FFFFFF" />
        </g>
      )}

      {/* Hermione's spellbook */}
      {isHermione && (
        <g transform="translate(22 198) rotate(-14)">
          <rect x="0" y="0" width="32" height="38" rx="3" fill="#7C2D12" stroke={OUTLINE} strokeWidth="2" />
          <rect x="4" y="4" width="24" height="30" rx="1" fill="none" stroke="#FACC15" strokeWidth="1.5" />
          <circle cx="16" cy="19" r="5" fill="#FACC15" opacity="0.8" />
        </g>
      )}

      {/* Neck */}
      <rect x="81" y="142" width="18" height="22" rx="6" fill={skin} stroke={OUTLINE} strokeWidth="2" />

      {/* Ears */}
      <circle cx="52" cy="112" r="7.5" fill={skin} stroke={OUTLINE} strokeWidth="2" />
      <circle cx="128" cy="112" r="7.5" fill={skin} stroke={OUTLINE} strokeWidth="2" />

      {/* Head */}
      <ellipse cx="90" cy="108" rx="39" ry="41" fill={skin} stroke={OUTLINE} strokeWidth="2.6" />

      {/* Ron's freckles */}
      {isRon && (
        <g fill="#B45309" opacity="0.65">
          <circle cx="66" cy="118" r="1.4" />
          <circle cx="71" cy="121" r="1.2" />
          <circle cx="75" cy="117" r="1.3" />
          <circle cx="105" cy="117" r="1.3" />
          <circle cx="109" cy="121" r="1.2" />
          <circle cx="114" cy="118" r="1.4" />
        </g>
      )}

      {/* Rosy cheeks */}
      <ellipse cx="66" cy="120" rx="8" ry="4.5" fill="#F472B6" opacity={mood === 'happy' ? 0.5 : 0.25} />
      <ellipse cx="114" cy="120" rx="8" ry="4.5" fill="#F472B6" opacity={mood === 'happy' ? 0.5 : 0.25} />

      {/* Dumbledore long silver beard */}
      {isDumbledore && (
        <g>
          <path
            d="M54 122 C52 152 60 198 90 228 C120 198 128 152 126 122 C112 134 100 132 90 132 C80 132 68 134 54 122 Z"
            fill="#E5E7EB"
            stroke={OUTLINE}
            strokeWidth="2.2"
            strokeLinejoin="round"
          />
          <path d="M76 134 Q90 144 104 134" fill="none" stroke="#9CA3AF" strokeWidth="2" />
          <path d="M84 186 Q90 190 96 186" fill="none" stroke="#7C3AED" strokeWidth="4" strokeLinecap="round" />
        </g>
      )}

      {/* Brows */}
      <g fill="none" stroke={hairDark} strokeWidth="2.8" strokeLinecap="round">
        {mood === 'angry' ? (
          <>
            <path d="M63 92 L82 99" />
            <path d="M98 99 L117 92" />
          </>
        ) : mood === 'happy' ? (
          <>
            <path d="M64 93 Q73 86 82 92" />
            <path d="M98 92 Q107 86 116 93" />
          </>
        ) : (
          <>
            <path d="M64 94 Q73 91 82 95" />
            <path d="M98 95 Q107 91 116 94" />
          </>
        )}
      </g>

      {/* Eyes */}
      {mood === 'happy' ? (
        <g fill="none" stroke={OUTLINE} strokeWidth="3" strokeLinecap="round">
          <path d="M65 109 Q73 99 81 109" />
          <path d="M99 109 Q107 99 115 109" />
        </g>
      ) : (
        <g>
          <ellipse cx="73" cy="107" rx="7.5" ry="6.8" fill="#FFFFFF" stroke={OUTLINE} strokeWidth="1.9" />
          <circle cx="73" cy="107" r="4.2" fill={eyeColor} />
          <circle cx="73" cy="107" r="2.1" fill="#0F172A" />
          <circle cx="74.8" cy="105" r="1.4" fill="#FFFFFF" />

          <ellipse cx="107" cy="107" rx="7.5" ry="6.8" fill="#FFFFFF" stroke={OUTLINE} strokeWidth="1.9" />
          <circle cx="107" cy="107" r="4.2" fill={eyeColor} />
          <circle cx="107" cy="107" r="2.1" fill="#0F172A" />
          <circle cx="108.8" cy="105" r="1.4" fill="#FFFFFF" />
        </g>
      )}

      {/* Nose */}
      <path d="M90 112 Q93 118 88 120" fill="none" stroke={skinDark} strokeWidth="2" strokeLinecap="round" />

      {/* Mouth */}
      {mood === 'happy' ? (
        <path
          d="M78 128 Q90 143 102 128 Z"
          fill="#991B1B"
          stroke={OUTLINE}
          strokeWidth="2"
          strokeLinejoin="round"
        />
      ) : mood === 'angry' ? (
        <path d="M80 135 Q90 125 100 135" fill="none" stroke={OUTLINE} strokeWidth="2.6" strokeLinecap="round" />
      ) : (
        <path d="M80 130 Q90 137 100 130" fill="none" stroke={OUTLINE} strokeWidth="2.5" strokeLinecap="round" />
      )}

      {/* Harry round glasses + lightning scar */}
      {isHarry && (
        <g>
          {/* Scar */}
          <path
            d="M90 77 L86 85 L92 85 L88 94"
            fill="none"
            stroke="#B91C1C"
            strokeWidth="2.4"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          {/* Round glasses */}
          <circle cx="73" cy="107" r="12" fill="rgba(255,255,255,0.12)" stroke="#111827" strokeWidth="2.4" />
          <circle cx="107" cy="107" r="12" fill="rgba(255,255,255,0.12)" stroke="#111827" strokeWidth="2.4" />
          <path d="M85 106 Q90 102 95 106" fill="none" stroke="#111827" strokeWidth="2.2" />
        </g>
      )}

      {/* Dumbledore half-moon glasses */}
      {isDumbledore && (
        <g>
          <path d="M62 108 A11 9 0 0 0 84 108 Z" fill="rgba(255,255,255,0.22)" stroke="#D4AF37" strokeWidth="2.2" />
          <path d="M96 108 A11 9 0 0 0 118 108 Z" fill="rgba(255,255,255,0.22)" stroke="#D4AF37" strokeWidth="2.2" />
          <line x1="84" y1="108" x2="96" y2="108" stroke="#D4AF37" strokeWidth="2" />
        </g>
      )}

      {/* Hair & hats */}
      {isHarry && (
        <path
          d="M48 104 C44 64 70 50 92 52 C116 54 134 68 132 104 C122 86 114 78 104 82 C96 74 88 82 82 78 C72 74 62 84 48 104 Z"
          fill={hair}
          stroke={OUTLINE}
          strokeWidth="2.4"
          strokeLinejoin="round"
        />
      )}
      {isHermione && (
        <path
          d="M45 108 C42 64 68 50 92 50 C118 50 138 66 135 108 C124 88 108 78 92 78 C74 78 58 88 45 108 Z"
          fill={hair}
          stroke={OUTLINE}
          strokeWidth="2.5"
          strokeLinejoin="round"
        />
      )}
      {isRon && (
        <path
          d="M48 102 C46 60 72 52 92 52 C114 52 134 64 132 102 C118 82 106 80 92 84 C76 80 62 84 48 102 Z"
          fill={hair}
          stroke={OUTLINE}
          strokeWidth="2.4"
          strokeLinejoin="round"
        />
      )}
      {isDumbledore && (
        <g>
          {/* Silver hair framing sides */}
          <path d="M50 86 L42 138 C48 140 54 136 56 124 L58 88 Z" fill={hair} stroke={OUTLINE} strokeWidth="2" />
          <path d="M130 86 L138 138 C132 140 126 136 124 124 L122 88 Z" fill={hair} stroke={OUTLINE} strokeWidth="2" />
          {/* Tall starry purple wizard hat */}
          <path
            d="M40 84 L90 14 L140 84 Z"
            fill="#4C1D95"
            stroke={OUTLINE}
            strokeWidth="2.6"
            strokeLinejoin="round"
          />
          <ellipse cx="90" cy="84" rx="54" ry="12" fill="#5B21B6" stroke={OUTLINE} strokeWidth="2.4" />
          <path d="M56 76 Q90 88 124 76" fill="none" stroke="#FACC15" strokeWidth="5" />
          <polygon points="90,38 92,43 97,43 93,46 94,51 90,48 86,51 87,46 83,43 88,43" fill="#FDE047" />
        </g>
      )}
    </svg>
  );
}
