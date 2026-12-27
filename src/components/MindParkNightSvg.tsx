export function MindParkNightSvg() {
  return (
    <svg
      viewBox="0 0 1033 599"
      className="absolute inset-0 w-full h-full block select-none pointer-events-none"
      aria-label="Animirana noćna raskrsnica za MIND Park"
    >
      <defs>
        <linearGradient id="mpSky" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#030714" />
          <stop offset="52%" stopColor="#0B1938" />
          <stop offset="100%" stopColor="#16294F" />
        </linearGradient>
        <linearGradient id="mpAsphalt" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#1D2534" />
          <stop offset="45%" stopColor="#171D28" />
          <stop offset="100%" stopColor="#0F131B" />
        </linearGradient>
        <linearGradient id="mpGrass" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#0C1C1B" />
          <stop offset="100%" stopColor="#081211" />
        </linearGradient>
        <radialGradient id="mpLampConeRight" cx="50%" cy="0%" r="85%">
          <stop offset="0%" stopColor="#FEF08A" stopOpacity="0.62" />
          <stop offset="40%" stopColor="#F59E0B" stopOpacity="0.22" />
          <stop offset="100%" stopColor="#F59E0B" stopOpacity="0" />
        </radialGradient>
        <radialGradient id="mpLampConeLeft" cx="50%" cy="0%" r="85%">
          <stop offset="0%" stopColor="#FEF08A" stopOpacity="0.48" />
          <stop offset="45%" stopColor="#F59E0B" stopOpacity="0.16" />
          <stop offset="100%" stopColor="#F59E0B" stopOpacity="0" />
        </radialGradient>
        <linearGradient id="mpBrickWall" x1="0" y1="0" x2="1" y2="0">
          <stop offset="0%" stopColor="#7C2D12" />
          <stop offset="55%" stopColor="#9A3412" />
          <stop offset="100%" stopColor="#6B2410" />
        </linearGradient>
        <pattern id="mpBrickPattern" width="24" height="12" patternUnits="userSpaceOnUse">
          <rect width="24" height="12" fill="url(#mpBrickWall)" />
          <path d="M0 6 H24 M12 0 V6 M0 6 V12 M24 6 V12" stroke="#451A03" strokeWidth="1" opacity="0.55" />
        </pattern>
        <linearGradient id="mpTileRoof" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#6B2D1F" />
          <stop offset="100%" stopColor="#3B160F" />
        </linearGradient>
      </defs>

      {/* NIGHT SKY */}
      <rect width="1033" height="340" fill="url(#mpSky)" />

      {/* Drifting soft clouds */}
      <g className="movie-cloud-drift-slow" opacity="0.22">
        <ellipse cx="210" cy="96" rx="115" ry="26" fill="#334155" />
        <ellipse cx="260" cy="86" rx="80" ry="24" fill="#475569" />
      </g>
      <g className="movie-cloud-drift" opacity="0.18">
        <ellipse cx="760" cy="82" rx="125" ry="24" fill="#334155" />
        <ellipse cx="810" cy="72" rx="70" ry="22" fill="#475569" />
      </g>

      {/* Glowing crescent moon */}
      <g transform="translate(838, 68)">
        <circle r="34" fill="#FEF9C3" opacity="0.16" />
        <circle r="21" fill="#FEF9C3" />
        <circle cx="8" cy="-6" r="18" fill="#07122B" />
      </g>

      {/* Stars */}
      {[
        [95, 42, 2], [178, 72, 1.8], [268, 36, 2.3], [362, 68, 1.6],
        [458, 40, 2.2], [540, 76, 1.8], [678, 48, 2.4], [748, 92, 1.6],
        [930, 52, 2], [968, 114, 1.7], [58, 108, 1.7], [412, 112, 1.5],
      ].map(([cx, cy, r], i) => (
        <circle
          key={i}
          cx={cx}
          cy={cy}
          r={r}
          fill="#F8FAFC"
          className="hp-star"
          style={{ '--star-dur': `${2.4 + (i % 4) * 0.6}s`, '--star-delay': `${i * 0.25}s` } as React.CSSProperties}
        />
      ))}

      {/* Distant horizon greenery & dark ground */}
      <rect y="280" width="1033" height="90" fill="url(#mpGrass)" />
      {/* Left tree silhouettes */}
      <g fill="#0A1A18">
        <circle cx="48" cy="272" r="46" />
        <circle cx="102" cy="264" r="52" />
        <circle cx="152" cy="278" r="38" />
        <circle cx="195" cy="282" r="30" />
        <circle cx="465" cy="282" r="24" />
        <circle cx="515" cy="280" r="26" />
      </g>

      {/* LEFT PINK-PEACH TWO-STORY HOUSE */}
      <g transform="translate(212, 232)">
        {/* Roof */}
        <polygon points="-8,30 62,0 132,30" fill="#5A2A22" stroke="#2D1510" strokeWidth="2" />
        {/* Walls */}
        <rect x="4" y="28" width="116" height="62" fill="#4E3B42" stroke="#292025" strokeWidth="1.5" />
        {/* Warm glowing windows */}
        <rect x="18" y="40" width="14" height="16" rx="2" fill="#FDE68A" opacity="0.72" />
        <rect x="52" y="40" width="14" height="16" rx="2" fill="#FDE68A" opacity="0.58" />
        <rect x="86" y="40" width="14" height="16" rx="2" fill="#FDE68A" opacity="0.65" />
        <rect x="18" y="66" width="16" height="16" rx="2" fill="#FBBF24" opacity="0.32" />
        <rect x="84" y="66" width="16" height="16" rx="2" fill="#FDE68A" opacity="0.5" />
      </g>

      {/* CENTER-LEFT ORANGE-ROOFED HOUSE */}
      <g transform="translate(342, 240)">
        <polygon points="-4,26 52,0 108,26" fill="#6D3220" stroke="#361810" strokeWidth="1.8" />
        <rect x="4" y="25" width="96" height="58" fill="#5A3C36" stroke="#2A1D1B" strokeWidth="1.5" />
        <rect x="20" y="38" width="14" height="15" rx="2" fill="#FDE68A" opacity="0.55" />
        <rect x="66" y="38" width="14" height="15" rx="2" fill="#FDE68A" opacity="0.7" />
        <rect x="42" y="60" width="18" height="22" rx="2" fill="#1F1A1C" />
      </g>

      {/* Distant small houses along the MIND Park road */}
      <g transform="translate(462, 266)" opacity="0.85">
        <polygon points="0,16 26,0 52,16" fill="#4A251B" />
        <rect x="4" y="15" width="44" height="28" fill="#3D3135" />
        <rect x="14" y="22" width="8" height="8" fill="#FDE68A" opacity="0.65" />
        <rect x="30" y="22" width="8" height="8" fill="#FDE68A" opacity="0.5" />
      </g>

      {/* ROAD & INTERSECTION GEOMETRY */}
      {/* Wide curving asphalt covering lower half */}
      <path d="M0 302 L1033 302 L1033 599 L0 599 Z" fill="url(#mpAsphalt)" />

      {/* Right curb & raised concrete sidewalk along brick garage */}
      <path
        d="M526 306 Q504 338 564 366 Q664 402 1033 466 L1033 442 Q686 382 590 348 Q538 328 552 306 Z"
        fill="#2B3442"
        stroke="#475569"
        strokeWidth="1.5"
      />
      {/* Left dirt/asphalt shoulder leading straight */}
      <path d="M0 304 L268 304 L120 356 L0 364 Z" fill="#1A222F" />

      {/* Subtle crosswalk bars on the curving MIND Park road */}
      <g fill="#CBD5E1" opacity="0.34">
        {[0, 1, 2, 3, 4].map((i) => (
          <rect
            key={i}
            x={426 + i * 16}
            y={308}
            width="10"
            height="14"
            transform={`skewX(-24)`}
          />
        ))}
      </g>

      {/* Right-lane curving center edge guide line */}
      <path
        d="M840 492 Q668 446 574 406 Q466 364 434 328"
        fill="none"
        stroke="#E2E8F0"
        strokeWidth="3"
        opacity="0.32"
        strokeDasharray="18 16"
      />

      {/* ICONIC WHITE STRIPED TRAFFIC ISLAND (bottom-left to center nose) */}
      <g opacity="0.82">
        <path
          d="M 88 358 Q 204 334 396 346 L 866 599 L 520 599 Q 252 478 102 384 Q 76 370 88 358 Z"
          fill="#1B2330"
          stroke="#CBD5E1"
          strokeWidth="5"
        />
        {/* Diagonal crisp white stripes inside island */}
        <clipPath id="mpIslandClip">
          <path d="M 88 358 Q 204 334 396 346 L 866 599 L 520 599 Q 252 478 102 384 Q 76 370 88 358 Z" />
        </clipPath>
        <g clipPath="url(#mpIslandClip)" fill="#E2E8F0" opacity="0.82">
          {Array.from({ length: 13 }).map((_, idx) => (
            <polygon
              key={idx}
              points={`${90 + idx * 60},320 ${122 + idx * 60},320 ${210 + idx * 60},610 ${172 + idx * 60},610`}
              transform={`skewX(16)`}
            />
          ))}
        </g>
        {/* Inner nose split line curving right */}
        <path
          d="M 382 346 Q 406 322 444 316"
          fill="none"
          stroke="#CBD5E1"
          strokeWidth="4"
          opacity="0.65"
        />
      </g>

      {/* RIGHT WHITE TWO-STORY HOUSE (behind brick shed) */}
      <g transform="translate(778, 72)">
        {/* Dark timber gable roof */}
        <polygon points="0,84 134,0 268,84" fill="#1C1917" stroke="#0C0A09" strokeWidth="2.5" />
        <polygon points="28,76 134,12 240,76" fill="#291E18" />
        {/* Wooden attic balcony */}
        <rect x="78" y="64" width="112" height="32" fill="#3B251A" stroke="#1C120D" strokeWidth="1.5" />
        {/* Warm upstairs window */}
        <rect x="116" y="70" width="28" height="20" rx="2" fill="#FDE68A" opacity="0.62" />
        {/* White/light-grey night-tinted walls */}
        <rect x="14" y="84" width="248" height="190" fill="#2B3240" stroke="#111827" strokeWidth="2" />
        {/* Porch slab */}
        <rect x="-20" y="156" width="282" height="16" fill="#374151" />
        <rect x="-12" y="172" width="272" height="80" fill="#1F2937" />
        {/* Lit downstairs windows */}
        <rect x="180" y="188" width="38" height="32" rx="2" fill="#FDE68A" opacity="0.34" />
        <rect x="226" y="188" width="26" height="32" rx="2" fill="#FDE68A" opacity="0.28" />
        {/* Gently swaying white hanging laundry/sheets */}
        <g className="movie-curtain-sway" opacity="0.68">
          <rect x="92" y="176" width="22" height="44" rx="2" fill="#CBD5E1" />
          <rect x="118" y="176" width="20" height="40" rx="2" fill="#E2E8F0" />
          <rect x="142" y="176" width="24" height="48" rx="2" fill="#CBD5E1" />
          <rect x="170" y="176" width="20" height="36" rx="2" fill="#E2E8F0" />
        </g>
      </g>

      {/* ICONIC RED-BRICK SHED / GARAGE ON THE RIGHT */}
      <g>
        {/* Shed wall in front of the house */}
        <polygon points="576,274 872,272 872,366 576,326" fill="url(#mpBrickPattern)" stroke="#3B1206" strokeWidth="2" />
        {/* Concrete plastered front edge */}
        <polygon points="576,274 614,274 614,332 576,326" fill="#3F3F46" stroke="#1F2937" strokeWidth="1.5" />
        {/* Plastered right gable extension */}
        <polygon points="872,272 918,248 922,362 872,366" fill="#333842" stroke="#111827" strokeWidth="1.5" />
        {/* Terracotta sloped roof */}
        <polygon points="564,278 616,256 882,238 928,266 870,276 572,282" fill="url(#mpTileRoof)" stroke="#2A0F0A" strokeWidth="2" />
        {/* Roof ridge line */}
        <line x1="616" y1="256" x2="882" y2="238" stroke="#9A3412" strokeWidth="3" opacity="0.6" />
        {/* Support post under overhang */}
        <rect x="898" y="266" width="7" height="96" fill="#3B251A" />
      </g>

      {/* WOODEN UTILITY POLES & OVERHEAD POWER LINES */}
      {/* Right main wooden pole */}
      <rect x="616" y="102" width="9" height="190" fill="#2A2622" />
      <rect x="608" y="104" width="26" height="5" fill="#1F1D1A" />
      {/* Left utility pole */}
      <rect x="306" y="208" width="7" height="128" fill="#2A2622" />
      <rect x="299" y="210" width="22" height="4" fill="#1F1D1A" />
      {/* Sagging power cables across sky */}
      <g fill="none" stroke="#111827" strokeWidth="1.6" opacity="0.72">
        <path d="M 310 212 Q 460 184 620 108" />
        <path d="M 310 220 Q 470 194 620 116" />
        <path d="M 620 108 Q 820 76 1033 28" />
        <path d="M 620 116 Q 825 88 1033 44" />
      </g>

      {/* WARM AMBER STREETLAMPS & GOLDEN LIGHT CONES */}
      {/* Right pole lamp cone */}
      <polygon points="620,118 462,428 796,428" fill="url(#mpLampConeRight)" />
      <circle cx="620" cy="116" r="16" fill="#FDE68A" opacity="0.28" />
      <circle cx="620" cy="116" r="6.5" fill="#FEF9C3" />

      {/* Left pole lamp cone */}
      <polygon points="310,218 218,374 412,374" fill="url(#mpLampConeLeft)" />
      <circle cx="310" cy="216" r="12" fill="#FDE68A" opacity="0.24" />
      <circle cx="310" cy="216" r="5" fill="#FEF9C3" />

      {/* Subtle headlight reflection glow sweeping across MIND Park sign */}
      <circle
        cx="350"
        cy="252"
        r="118"
        fill="url(#mpLampConeLeft)"
        className="mindpark-sign-glow"
      />

      {/* ICONIC MIND PARK / SIEMENS DIRECTIONAL SIGN CLUSTER */}
      <g>
        {/* Sign poles */}
        <rect x="319" y="218" width="4" height="122" fill="#64748B" />
        <rect x="364" y="218" width="4" height="122" fill="#64748B" />

        {/* Stacked white directional arrows pointing RIGHT */}
        <g fontFamily="sans-serif" fontWeight="800" fill="#0F172A">
          {/* Top sign: MIND Park */}
          <polygon points="315,212 370,212 380,224 370,236 315,236" fill="#E2E8F0" stroke="#334155" strokeWidth="1.2" />
          <text x="322" y="227" fontSize="10.2">MIND Park</text>
          <circle cx="371" cy="224" r="2.2" fill="#DC2626" />

          {/* Middle sign: Siemens Mobility */}
          <polygon points="315,238 370,238 380,250 370,262 315,262" fill="#CBD5E1" stroke="#334155" strokeWidth="1.2" />
          <text x="320" y="248" fontSize="6.6">Сименс Мобилити</text>
          <text x="320" y="257" fontSize="6.8">Siemens Mobility</text>

          {/* Bottom sign: Siemens Avenija */}
          <polygon points="315,264 370,264 380,276 370,288 315,288" fill="#CBD5E1" stroke="#334155" strokeWidth="1.2" />
          <text x="321" y="274" fontSize="6.6">Сименс Авенија</text>
          <text x="321" y="283" fontSize="6.8">Siemens Avenija</text>
        </g>

        {/* Blue circular keep-right/straight sign */}
        <circle cx="366" cy="296" r="11" fill="#1D4ED8" stroke="#F8FAFC" strokeWidth="1.8" />
        <path d="M366 303 L366 290 M361 295 L366 289 L371 295" stroke="#FFFFFF" strokeWidth="2.2" fill="none" strokeLinecap="round" strokeLinejoin="round" />

        {/* Yellow & black chevron hazard marker */}
        <g transform="translate(356, 309)">
          <rect width="19" height="32" rx="2" fill="#FACC15" stroke="#18181B" strokeWidth="1.2" />
          <polygon points="0,7 9.5,0 19,7 19,12 9.5,5 0,12" fill="#18181B" />
          <polygon points="0,18 9.5,11 19,18 19,23 9.5,16 0,23" fill="#18181B" />
          <polygon points="0,29 9.5,22 19,29 19,32 0,32" fill="#18181B" />
        </g>
      </g>

      {/* Soft pedestrian crossing blue sign near brick shed */}
      <g transform="translate(558, 266)">
        <rect x="6" y="16" width="3" height="34" fill="#64748B" />
        <rect x="0" y="0" width="15" height="16" rx="2" fill="#1D4ED8" stroke="#F8FAFC" strokeWidth="1.2" />
        <polygon points="3,13 7.5,5 12,13" fill="#F8FAFC" />
      </g>

      {/* Moody edge vignette */}
      <radialGradient id="mpEdgeVignette" cx="50%" cy="55%" r="65%">
        <stop offset="58%" stopColor="#020617" stopOpacity="0" />
        <stop offset="100%" stopColor="#020617" stopOpacity="0.62" />
      </radialGradient>
      <rect width="1033" height="599" fill="url(#mpEdgeVignette)" />
    </svg>
  );
}
