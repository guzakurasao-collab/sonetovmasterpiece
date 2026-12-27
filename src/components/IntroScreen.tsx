import { useEffect, useRef, useState } from 'react';
import {
  ArrowRight,
  ChevronDown,
  KeyRound,
  Snowflake,
  Sparkles,
  Volume2,
  VolumeX,
} from 'lucide-react';
import { SnowCoverOverlay } from './SnowCoverOverlay';
import { FireworksCanvas } from './FireworksCanvas';
import { RedBullCanOverlay } from './RedBullCanOverlay';
import { SnowfallCanvas } from './SnowfallCanvas';

export const NAME_SUGGESTIONS = [
  'Djala Mala',
  'Djala Luzer',
  'Jeca Tomic',
  'Andjela',
  'Sonetova devojka',
  'Jeca Baka',
  'Jeca Kidara',
  'djalyy nesto fali',
];

const STARS = [
  { left: '8%', top: '14%', size: 2.5, delay: '0.2s' },
  { left: '16%', top: '26%', size: 2, delay: '1.1s' },
  { left: '24%', top: '11%', size: 3, delay: '0.7s' },
  { left: '34%', top: '19%', size: 2, delay: '1.6s' },
  { left: '44%', top: '12%', size: 2.5, delay: '0.4s' },
  { left: '56%', top: '16%', size: 2, delay: '1.4s' },
  { left: '66%', top: '10%', size: 3, delay: '0.9s' },
  { left: '76%', top: '22%', size: 2, delay: '0.1s' },
  { left: '84%', top: '14%', size: 2.5, delay: '1.3s' },
  { left: '91%', top: '28%', size: 2, delay: '0.6s' },
  { left: '12%', top: '39%', size: 2, delay: '1.8s' },
  { left: '88%', top: '42%', size: 2.5, delay: '0.5s' },
];

const FAIRY_LIGHTS = [
  { color: '#FACC15', glow: 'rgba(250,204,21,0.75)', dur: '2.4s', delay: '0s' },
  { color: '#E1262D', glow: 'rgba(225,38,45,0.75)', dur: '2.9s', delay: '0.4s' },
  { color: '#2DD4BF', glow: 'rgba(45,212,191,0.7)', dur: '2.6s', delay: '0.9s' },
  { color: '#FDE68A', glow: 'rgba(253,230,138,0.8)', dur: '3.1s', delay: '0.2s' },
  { color: '#E1262D', glow: 'rgba(225,38,45,0.75)', dur: '2.5s', delay: '1.1s' },
  { color: '#FACC15', glow: 'rgba(250,204,21,0.75)', dur: '2.8s', delay: '0.6s' },
  { color: '#34D399', glow: 'rgba(52,211,153,0.7)', dur: '3.2s', delay: '0.3s' },
  { color: '#FDE68A', glow: 'rgba(253,230,138,0.8)', dur: '2.3s', delay: '1.3s' },
  { color: '#E1262D', glow: 'rgba(225,38,45,0.75)', dur: '2.7s', delay: '0.5s' },
  { color: '#FACC15', glow: 'rgba(250,204,21,0.75)', dur: '3.0s', delay: '0.8s' },
  { color: '#2DD4BF', glow: 'rgba(45,212,191,0.7)', dur: '2.5s', delay: '1.0s' },
  { color: '#FDE68A', glow: 'rgba(253,230,138,0.8)', dur: '2.9s', delay: '0.1s' },
  { color: '#E1262D', glow: 'rgba(225,38,45,0.75)', dur: '2.6s', delay: '0.7s' },
  { color: '#FACC15', glow: 'rgba(250,204,21,0.75)', dur: '3.1s', delay: '1.2s' },
];

interface DroppedCan {
  id: number;
  leftPct: number;
}

interface IntroScreenProps {
  muted: boolean;
  onEnter: (name: string, raceNumber: string) => void;
  onToggleMute: () => void;
  onOpenCreator: () => void;
}

/** Santa driving an aerodynamic Red Bull Racing sleigh / kočija pulled by reindeer */
function RedBullSantaSleighSvg() {
  return (
    <svg
      viewBox="0 0 400 116"
      className="w-[275px] sm:w-[360px] md:w-[410px] h-auto drop-shadow-[0_6px_22px_rgba(250,204,21,0.3)]"
      aria-hidden="true"
    >
      {/* Golden energy speed trail behind Red Bull carriage */}
      <circle cx="14" cy="72" r="2.4" fill="#FDE047" opacity="0.72" />
      <circle cx="28" cy="64" r="1.9" fill="#E1262D" opacity="0.78" />
      <circle cx="42" cy="75" r="2.5" fill="#FACC15" opacity="0.65" />
      <path d="M18 68 L58 68 M26 76 L56 76" stroke="#FACC15" strokeWidth="1.5" opacity="0.4" />

      {/* Reins connecting Red Bull sleigh to reindeer */}
      <path
        d="M168 62 Q208 56 244 63 Q282 60 324 60"
        fill="none"
        stroke="#FACC15"
        strokeWidth="1.8"
        opacity="0.9"
      />

      {/* Sleek golden F1-style sleigh runners */}
      <path
        d="M62 88 L154 88 Q170 88 176 74"
        fill="none"
        stroke="#FACC15"
        strokeWidth="3.8"
        strokeLinecap="round"
      />
      <path d="M84 78 L84 88 M136 78 L136 88" stroke="#FACC15" strokeWidth="2.6" />

      {/* Rear aerodynamic Red Bull wing spoiler */}
      <path d="M62 42 L74 42 L78 62 L68 62 Z" fill="#0B1938" stroke="#FACC15" strokeWidth="1.4" />
      <rect x="52" y="38" width="24" height="5" rx="2" fill="#E1262D" />

      {/* Red Bull carriage body (deep navy + crimson nose + yellow sun!) */}
      <path
        d="M68 62 Q76 80 100 80 L152 80 Q168 78 172 62 L146 58 Q138 64 128 64 L96 64 Z"
        fill="#0F2654"
        stroke="#FACC15"
        strokeWidth="1.9"
      />
      {/* Yellow sun + crimson bull emblem on the side of the sleigh */}
      <circle cx="118" cy="71" r="7.5" fill="#FACC15" />
      <path d="M111 72 Q116 66 121 71 Q117 76 111 72 Z" fill="#E1262D" />
      {/* Crimson Red Bull nose cone accent */}
      <path d="M150 61 L171 63 Q168 74 156 77 L146 77 Z" fill="#E1262D" />
      <text
        x="116"
        y="61"
        textAnchor="middle"
        fill="#FACC15"
        fontFamily="Barlow Condensed, sans-serif"
        fontWeight="800"
        fontSize="10"
        letterSpacing="0.8"
      >
        RED BULL
      </text>

      {/* Gift sack stacked with Red Bull cans in back */}
      <rect x="78" y="42" width="10" height="17" rx="2" fill="#1D438A" stroke="#FACC15" strokeWidth="1" transform="rotate(-12 83 50)" />
      <rect x="89" y="44" width="10" height="16" rx="2" fill="#CBD5E1" stroke="#E1262D" strokeWidth="1" transform="rotate(8 94 52)" />

      {/* Santa sitting inside steering the Red Bull carriage */}
      <circle cx="121" cy="49" r="10" fill="#B91C2C" />
      <rect x="115" y="43" width="12" height="5" rx="2.5" fill="#FDE6D2" />
      <path d="M116 46 Q123 55 129 46 Z" fill="#FFFFFF" />
      <path d="M113 42 Q116 28 106 29 Q118 35 127 42 Z" fill="#DC2626" />
      <circle cx="105" cy="30" r="2.8" fill="#FFFFFF" />
      <rect x="112" y="40" width="16" height="3.5" rx="1.8" fill="#FFFFFF" />
      <path d="M128 50 L139 40" stroke="#DC2626" strokeWidth="4.2" strokeLinecap="round" />
      <circle cx="140" cy="39" r="2.5" fill="#FFFFFF" />

      {/* Reindeer 1 */}
      <g transform="translate(222, 42)">
        <ellipse cx="26" cy="26" rx="15" ry="7.5" fill="#5C3A21" />
        <path
          d="M15 30 L7 40 M20 31 L16 42 M33 30 L42 38 M37 29 L46 34"
          stroke="#4A2E1A"
          strokeWidth="2.8"
          strokeLinecap="round"
        />
        <path d="M36 23 L43 13" stroke="#5C3A21" strokeWidth="6" strokeLinecap="round" />
        <ellipse cx="47" cy="13" rx="6.5" ry="4" fill="#6E462A" />
        <path
          d="M44 10 L42 2 M42 6 L38 4 M47 9 L48 1 M48 5 L52 3"
          stroke="#D6B99A"
          strokeWidth="1.4"
          strokeLinecap="round"
        />
        <circle cx="10" cy="24" r="2.2" fill="#E8D5C4" />
        <path d="M35 20 L40 27" stroke="#FACC15" strokeWidth="2" />
      </g>

      {/* Reindeer 2 (Rudolph leading!) */}
      <g transform="translate(300, 36)">
        <ellipse cx="26" cy="26" rx="16" ry="8" fill="#6B4226" />
        <path
          d="M14 30 L6 42 M20 31 L14 43 M34 30 L44 39 M38 29 L49 33"
          stroke="#52321C"
          strokeWidth="2.9"
          strokeLinecap="round"
        />
        <path d="M37 23 L45 12" stroke="#6B4226" strokeWidth="6.2" strokeLinecap="round" />
        <ellipse cx="49" cy="12" rx="7" ry="4.2" fill="#7D4E2D" />
        <path
          d="M46 9 L43 0 M44 5 L39 3 M49 8 L50 -1 M50 4 L55 2"
          stroke="#E5C9AC"
          strokeWidth="1.5"
          strokeLinecap="round"
        />
        <circle cx="56" cy="12" r="6" fill="rgba(255,59,71,0.38)" />
        <circle cx="56" cy="12" r="2.6" fill="#FF3B47" />
        <circle cx="10" cy="24" r="2.4" fill="#E8D5C4" />
        <path d="M36 20 L41 27" stroke="#FACC15" strokeWidth="2.2" />
      </g>
    </svg>
  );
}

function SnowyHouse({
  className = '',
  flip = false,
  roofColor = '#334155',
}: {
  className?: string;
  flip?: boolean;
  roofColor?: string;
}) {
  return (
    <div className={`relative ${flip ? '-scale-x-100' : ''} ${className}`} aria-hidden="true">
      {/* Gentle drifting chimney smoke */}
      <div className="pointer-events-none absolute -top-7 left-[70%] flex flex-col items-center">
        <span className="chimney-smoke w-3 h-3 rounded-full bg-[#DCE6F3]/60 blur-[1.5px]" />
        <span
          className="chimney-smoke w-2.5 h-2.5 rounded-full bg-[#DCE6F3]/45 blur-[1.5px] -mt-1"
          style={{ animationDelay: '1.2s' }}
        />
      </div>

      <svg viewBox="0 0 150 120" className="w-28 sm:w-36 md:w-40 h-auto">
        {/* Chimney */}
        <rect x="98" y="18" width="16" height="32" rx="2" fill="#475569" />
        <rect x="95" y="15" width="22" height="7" rx="3" fill="#F1F5F9" />

        {/* House walls */}
        <rect x="22" y="54" width="106" height="62" rx="3" fill="#1E293B" stroke="#0F172A" strokeWidth="2" />

        {/* Warm wooden front door with little wreath */}
        <rect x="64" y="80" width="22" height="36" rx="2" fill="#7C2D12" />
        <circle cx="75" cy="92" r="4.5" fill="#15803D" />
        <circle cx="75" cy="92" r="1.8" fill="#E1262D" />
        <circle cx="81" cy="100" r="1.6" fill="#FACC15" />

        {/* Glowing warm golden windows */}
        <rect x="33" y="69" width="20" height="20" rx="2" fill="#FDE047" />
        <rect x="33" y="69" width="20" height="20" rx="2" fill="rgba(250,204,21,0.28)" stroke="#78350F" strokeWidth="2" />
        <path d="M43 69 L43 89 M33 79 L53 79" stroke="#78350F" strokeWidth="1.5" />
        {/* Window sill snow */}
        <rect x="31" y="88" width="24" height="4" rx="2" fill="#F1F5F9" />

        <rect x="97" y="69" width="20" height="20" rx="2" fill="#FDE047" />
        <rect x="97" y="69" width="20" height="20" rx="2" fill="rgba(250,204,21,0.28)" stroke="#78350F" strokeWidth="2" />
        <path d="M107 69 L107 89 M97 79 L117 79" stroke="#78350F" strokeWidth="1.5" />
        <rect x="95" y="88" width="24" height="4" rx="2" fill="#F1F5F9" />

        {/* Pitched roof */}
        <polygon points="10,58 75,16 140,58" fill={roofColor} />
        {/* Thick snowy blanket draped over the roof */}
        <path
          d="M8,58 L75,13 L142,58 Q134,65 126,56 Q116,62 106,54 L75,29 L44,54 Q34,62 24,56 Q16,65 8,58 Z"
          fill="#F1F5F9"
        />

        {/* Twinkling holiday eaves lights */}
        <circle cx="28" cy="59" r="2.2" fill="#FACC15" />
        <circle cx="48" cy="59" r="2.2" fill="#E1262D" />
        <circle cx="68" cy="59" r="2.2" fill="#2DD4BF" />
        <circle cx="88" cy="59" r="2.2" fill="#FACC15" />
        <circle cx="108" cy="59" r="2.2" fill="#E1262D" />
        <circle cx="128" cy="59" r="2.2" fill="#2DD4BF" />
      </svg>
    </div>
  );
}

function DecoratedTree({
  className = '',
  heightClass = 'h-[48vh]',
}: {
  className?: string;
  heightClass?: string;
}) {
  return (
    <svg viewBox="0 0 180 240" className={`${heightClass} w-auto ${className}`} aria-hidden="true">
      <rect x="78" y="198" width="24" height="32" rx="3" fill="#4A2E1A" />
      <polygon points="90,34 32,106 148,106" fill="#145A46" />
      <polygon points="90,68 22,150 158,150" fill="#114D3C" />
      <polygon points="90,112 12,202 168,202" fill="#0E4032" />
      {/* Soft snow resting on branches */}
      <path d="M90 34 L62 69 Q75 63 90 68 Q105 63 118 69 Z" fill="rgba(241,245,249,0.78)" />
      <path
        d="M32 106 Q54 98 72 106 Q92 98 112 106 Q130 98 148 106 L142 98 Q90 88 38 98 Z"
        fill="rgba(241,245,249,0.34)"
      />
      <path
        d="M22 150 Q48 141 72 150 Q94 142 118 150 Q140 142 158 150 L152 142 Q90 132 28 142 Z"
        fill="rgba(241,245,249,0.28)"
      />
      {/* Gold garlands */}
      <path
        d="M54 88 Q90 106 126 88 M38 134 Q90 156 142 134 M24 182 Q90 208 156 182"
        fill="none"
        stroke="#F5C451"
        strokeWidth="2.6"
        opacity="0.85"
      />
      {/* Glowing star topper */}
      <circle cx="90" cy="28" r="16" fill="#FACC15" opacity="0.2" />
      <polygon
        points="90,6 96,22 113,22 99,32 104,48 90,38 76,48 81,32 67,22 84,22"
        fill="#FACC15"
        className="holiday-bulb"
        style={{ '--twinkle-duration': '2.2s', '--twinkle-delay': '0.2s' } as React.CSSProperties}
      />
      {/* Baubles & rich ornaments */}
      <circle cx="70" cy="84" r="5.5" fill="#E1262D" />
      <circle cx="68" cy="82" r="1.6" fill="#FFFFFF" opacity="0.55" />
      <circle cx="106" cy="90" r="5" fill="#FACC15" />
      <circle cx="104.5" cy="88.5" r="1.4" fill="#FFFFFF" opacity="0.6" />
      <circle cx="88" cy="70" r="4.2" fill="#2DD4BF" />
      <circle cx="54" cy="132" r="6" fill="#2DD4BF" />
      <circle cx="52" cy="130" r="1.8" fill="#FFFFFF" opacity="0.55" />
      <circle cx="94" cy="124" r="5.5" fill="#E1262D" />
      <circle cx="92" cy="122" r="1.6" fill="#FFFFFF" opacity="0.55" />
      <circle cx="126" cy="136" r="5.8" fill="#FDE68A" />
      <circle cx="74" cy="144" r="4.6" fill="#F59E0B" />
      <circle cx="112" cy="118" r="4.2" fill="#EC4899" />
      <circle cx="44" cy="178" r="6.5" fill="#FACC15" />
      <circle cx="42" cy="176" r="1.8" fill="#FFFFFF" opacity="0.6" />
      <circle cx="78" cy="172" r="6" fill="#E1262D" />
      <circle cx="76" cy="170" r="1.8" fill="#FFFFFF" opacity="0.55" />
      <circle cx="114" cy="182" r="6" fill="#2DD4BF" />
      <circle cx="142" cy="172" r="5.5" fill="#E1262D" />
      <circle cx="96" cy="192" r="5" fill="#FDE047" />
      <circle cx="62" cy="190" r="4.4" fill="#F97316" />
      {/* Twinkling fairy lights across the tree */}
      <circle
        cx="60"
        cy="96"
        r="2.4"
        fill="#FFF9DB"
        className="holiday-bulb"
        style={{ '--twinkle-duration': '1.8s', '--twinkle-delay': '0.1s' } as React.CSSProperties}
      />
      <circle
        cx="90"
        cy="98"
        r="2.4"
        fill="#FDE047"
        className="holiday-bulb"
        style={{ '--twinkle-duration': '2.3s', '--twinkle-delay': '0.6s' } as React.CSSProperties}
      />
      <circle
        cx="118"
        cy="96"
        r="2.4"
        fill="#5EEAD4"
        className="holiday-bulb"
        style={{ '--twinkle-duration': '2.0s', '--twinkle-delay': '0.9s' } as React.CSSProperties}
      />
      <circle
        cx="46"
        cy="144"
        r="2.6"
        fill="#FCA5A5"
        className="holiday-bulb"
        style={{ '--twinkle-duration': '1.9s', '--twinkle-delay': '0.4s' } as React.CSSProperties}
      />
      <circle
        cx="84"
        cy="149"
        r="2.6"
        fill="#FFF9DB"
        className="holiday-bulb"
        style={{ '--twinkle-duration': '2.5s', '--twinkle-delay': '0.8s' } as React.CSSProperties}
      />
      <circle
        cx="132"
        cy="148"
        r="2.6"
        fill="#FDE047"
        className="holiday-bulb"
        style={{ '--twinkle-duration': '2.1s', '--twinkle-delay': '0.2s' } as React.CSSProperties}
      />
      <circle
        cx="34"
        cy="189"
        r="2.8"
        fill="#5EEAD4"
        className="holiday-bulb"
        style={{ '--twinkle-duration': '1.7s', '--twinkle-delay': '0.5s' } as React.CSSProperties}
      />
      <circle
        cx="126"
        cy="192"
        r="2.8"
        fill="#FCA5A5"
        className="holiday-bulb"
        style={{ '--twinkle-duration': '2.4s', '--twinkle-delay': '0.3s' } as React.CSSProperties}
      />
      {/* Gifts piled under the tree */}
      <rect x="20" y="204" width="32" height="26" rx="2.5" fill="#B91C2C" />
      <rect x="34" y="204" width="4.5" height="26" fill="#FACC15" />
      <rect x="20" y="215" width="32" height="4.5" fill="#FACC15" />

      <rect x="55" y="213" width="20" height="17" rx="2" fill="#2563EB" />
      <rect x="63" y="213" width="3.5" height="17" fill="#E2E8F0" />

      <rect x="116" y="200" width="36" height="30" rx="2.5" fill="#0F766E" />
      <rect x="132" y="200" width="4.5" height="30" fill="#FDE68A" />
      <rect x="116" y="213" width="36" height="4.5" fill="#FDE68A" />

      <rect x="98" y="214" width="22" height="16" rx="2" fill="#F5C451" />
      <rect x="107" y="214" width="3.5" height="16" fill="#B91C2C" />
    </svg>
  );
}

function SnowmanWithScarf({
  className = '',
  heightClass = 'h-[42vh] sm:h-[50vh]',
}: {
  className?: string;
  heightClass?: string;
}) {
  return (
    <svg
      viewBox="0 0 130 165"
      className={`${heightClass} w-auto drop-shadow-[0_14px_26px_rgba(0,0,0,0.5)] ${className}`}
      aria-hidden="true"
    >
      {/* Ground snow shadow */}
      <ellipse cx="65" cy="154" rx="38" ry="8" fill="#1E293B" opacity="0.35" />

      {/* Twig arms */}
      <g stroke="#5C3A21" strokeWidth="3.5" strokeLinecap="round" strokeLinejoin="round" fill="none">
        {/* Left arm */}
        <path d="M36 92 L13 73" />
        <path d="M21 80 L16 69" strokeWidth="2.4" />
        <path d="M18 77 L8 77" strokeWidth="2.2" />
        {/* Right arm waving gently up */}
        <path d="M94 91 L117 69" />
        <path d="M108 77 L111 65" strokeWidth="2.4" />
        <path d="M111 74 L122 72" strokeWidth="2.2" />
      </g>

      {/* Bottom snowball */}
      <circle cx="65" cy="126" r="30" fill="#F1F5F9" />
      <path d="M40 138 A30 30 0 0 0 92 135 A34 26 0 0 1 40 138 Z" fill="#CBD5E1" />

      {/* Middle snowball */}
      <circle cx="65" cy="88" r="23" fill="#F8FAFC" />
      <path d="M46 98 A23 23 0 0 0 85 95 A26 20 0 0 1 46 98 Z" fill="#CBD5E1" />

      {/* Coal buttons */}
      <circle cx="65" cy="84" r="2.8" fill="#1E293B" />
      <circle cx="65" cy="96" r="2.8" fill="#1E293B" />
      <circle cx="65" cy="116" r="3" fill="#1E293B" />
      <circle cx="65" cy="129" r="3" fill="#1E293B" />

      {/* Head snowball */}
      <circle cx="65" cy="54" r="18" fill="#FFFFFF" />
      <path d="M51 63 A18 18 0 0 0 80 61 A20 14 0 0 1 51 63 Z" fill="#DCE6F2" />

      {/* Rosy cheeks */}
      <circle cx="55" cy="58" r="3.2" fill="#FDA4AF" opacity="0.55" />
      <circle cx="75" cy="58" r="3.2" fill="#FDA4AF" opacity="0.55" />

      {/* Coal eyes */}
      <circle cx="58.5" cy="49.5" r="2.3" fill="#0F172A" />
      <circle cx="71.5" cy="49.5" r="2.3" fill="#0F172A" />
      <circle cx="57.8" cy="48.8" r="0.7" fill="#FFFFFF" />
      <circle cx="70.8" cy="48.8" r="0.7" fill="#FFFFFF" />

      {/* Carrot nose */}
      <polygon points="64,52 64,58 83,55.5" fill="#F97316" />
      <polygon points="64,55.5 64,58 83,55.5" fill="#EA580C" />

      {/* Smiling coal mouth */}
      <circle cx="57.5" cy="61.5" r="1.3" fill="#1E293B" />
      <circle cx="61" cy="64" r="1.3" fill="#1E293B" />
      <circle cx="65" cy="64.8" r="1.3" fill="#1E293B" />
      <circle cx="69" cy="64" r="1.3" fill="#1E293B" />
      <circle cx="72.5" cy="61.5" r="1.3" fill="#1E293B" />

      {/* Festive striped red & gold scarf wrapped around the neck */}
      {/* Trailing back tail */}
      <path d="M74 71 Q86 80 88 100 L77 101 Q74 85 66 74 Z" fill="#991B1B" />
      <path d="M71 80 L84 79 L85 83 L72 84 Z" fill="#FACC15" />
      <path d="M74 90 L86 89 L87 93 L75 94 Z" fill="#FACC15" />
      {/* Front dangling tail */}
      <path d="M62 72 Q68 85 66 106 L54 105 Q55 86 52 72 Z" fill="#DC2626" />
      <path d="M53.5 82 L65.5 83 L65.5 87 L53.5 86 Z" fill="#FACC15" />
      <path d="M54 93 L66 94 L66 98 L54 97 Z" fill="#FACC15" />
      {/* Scarf tassels */}
      <g stroke="#FDE047" strokeWidth="1.6" strokeLinecap="round">
        <line x1="56" y1="105" x2="55" y2="111" />
        <line x1="60" y1="106" x2="60" y2="112" />
        <line x1="64" y1="106" x2="65" y2="112" />
        <line x1="79" y1="101" x2="79" y2="106" />
        <line x1="83" y1="101" x2="84" y2="106" />
      </g>
      {/* Main collar loop */}
      <rect x="44" y="66" width="42" height="10.5" rx="5" fill="#DC2626" />
      <rect x="51" y="66" width="5" height="10.5" fill="#FACC15" />
      <rect x="63" y="66" width="5" height="10.5" fill="#FACC15" />
      <rect x="75" y="66" width="5" height="10.5" fill="#FACC15" />
      <rect x="44" y="71.5" width="42" height="5" rx="2.5" fill="#000000" opacity="0.14" />

      {/* Top hat */}
      <ellipse cx="65" cy="39" rx="22" ry="4.5" fill="#1E293B" />
      <rect x="51" y="16" width="28" height="23" rx="3" fill="#0F172A" />
      <rect x="51" y="32" width="28" height="5.5" fill="#DC2626" />
      {/* Hat highlight */}
      <rect x="54" y="18" width="4" height="13" rx="1.5" fill="#FFFFFF" opacity="0.14" />
      {/* Small holly sprig on hat */}
      <ellipse cx="73" cy="33.5" rx="4.5" ry="2.2" transform="rotate(-24 73 33.5)" fill="#15803D" />
      <ellipse cx="77.5" cy="34.5" rx="4" ry="2" transform="rotate(18 77.5 34.5)" fill="#16A34A" />
      <circle cx="74.5" cy="34.5" r="2" fill="#EF4444" />
    </svg>
  );
}

function HangingBauble({
  left,
  cordHeight,
  color,
  size,
  dur,
  delay,
}: {
  left: string;
  cordHeight: number;
  color: string;
  size: number;
  dur: string;
  delay: string;
}) {
  return (
    <div
      aria-hidden="true"
      className="ornament-sway pointer-events-none absolute top-0 z-10 hidden sm:flex flex-col items-center"
      style={{
        left,
        '--sway-dur': dur,
        '--sway-delay': delay,
      } as React.CSSProperties}
    >
      <div className="w-[1.5px] bg-[#F5C451]/60" style={{ height: `${cordHeight}px` }} />
      <div className="w-3 h-2 rounded-t-sm bg-[#F5C451]" />
      <div
        className="rounded-full shadow-[inset_-4px_-4px_10px_rgba(0,0,0,0.4),0_6px_18px_rgba(0,0,0,0.5)] relative"
        style={{
          width: `${size}px`,
          height: `${size}px`,
          backgroundColor: color,
        }}
      >
        <div className="w-2.5 h-2.5 rounded-full bg-white/45 absolute top-1.5 left-1.5 blur-[0.5px]" />
      </div>
    </div>
  );
}

function DroppedRedBullCanIcon() {
  return (
    <svg viewBox="0 0 36 62" className="w-9 sm:w-10 h-auto drop-shadow-[0_6px_16px_rgba(250,204,21,0.55)]">
      <ellipse cx="18" cy="7" rx="11" ry="3" fill="#CBD5E1" />
      <rect x="7" y="7" width="22" height="46" rx="2.5" fill="#0F2654" />
      <rect x="18" y="7" width="11" height="23" fill="#E2E8F0" />
      <rect x="7" y="30" width="11" height="23" fill="#E2E8F0" />
      <rect x="7" y="16" width="22" height="8" fill="#E1262D" />
      <circle cx="18" cy="31" r="6" fill="#FACC15" />
      <ellipse cx="18" cy="53" rx="11" ry="3" fill="#94A3B8" />
      <rect x="10" y="7" width="2.8" height="46" fill="rgba(255,255,255,0.28)" />
    </svg>
  );
}

export function IntroScreen({
  muted,
  onEnter,
  onToggleMute,
  onOpenCreator,
}: IntroScreenProps) {
  const [name, setName] = useState('');
  const [raceNumber, setRaceNumber] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [dropdownOpen, setDropdownOpen] = useState(false);
  const [droppedCans, setDroppedCans] = useState<DroppedCan[]>([]);
  const [activeCanOpen, setActiveCanOpen] = useState(false);
  const dropdownRef = useRef<HTMLDivElement | null>(null);
  const canIdRef = useRef(0);

  // Periodically drop clickable Red Bull cans from Santa's Red Bull carriage down to the snow!
  useEffect(() => {
    const dropPositions = [18, 80, 32, 68, 22, 84];
    let idx = 0;

    function spawnCan() {
      canIdRef.current += 1;
      const leftPct = dropPositions[idx % dropPositions.length];
      idx += 1;
      const nextCan: DroppedCan = { id: canIdRef.current, leftPct };
      setDroppedCans((prev) => [...prev.slice(-2), nextCan]);
    }

    const firstTimer = window.setTimeout(spawnCan, 2400);
    const interval = window.setInterval(spawnCan, 6500);

    return () => {
      window.clearTimeout(firstTimer);
      window.clearInterval(interval);
    };
  }, []);

  useEffect(() => {
    function handleClickOutside(e: MouseEvent) {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target as Node)) {
        setDropdownOpen(false);
      }
    }
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const filteredSuggestions = name.trim()
    ? NAME_SUGGESTIONS.filter((item) =>
        item.toLowerCase().includes(name.trim().toLowerCase()),
      )
    : NAME_SUGGESTIONS;
  const visibleSuggestions =
    filteredSuggestions.length > 0 ? filteredSuggestions : NAME_SUGGESTIONS;

  const cleanedName = name.trim();
  const cleanedNum = raceNumber.replace(/\D/g, '').slice(0, 2);
  const canSubmit = cleanedName.length >= 2 && cleanedNum.length >= 1;

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (cleanedName.length < 2 && cleanedNum.length < 1) {
      setError('Upiši i ime i trkački broj da bi nastavila dalje.');
      return;
    }
    if (cleanedName.length < 2) {
      setError('Upiši bar 2 slova za svoje ime ili izaberi iz liste.');
      return;
    }
    if (cleanedNum.length < 1) {
      setError('Upiši i svoj trkački broj da bi nastavila dalje.');
      return;
    }
    setError(null);
    onEnter(cleanedName, cleanedNum);
  }

  function handleCanClicked(canId: number) {
    setDroppedCans((prev) => prev.filter((c) => c.id !== canId));
    setActiveCanOpen(true);
  }

  return (
    <div className="min-h-screen flex flex-col bg-gradient-to-b from-[#070C18] via-[#0E1626] to-[#0B151E] text-[#F4F5F7] relative overflow-hidden">
      {/* Subtle festive New Year ambient glows */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -top-28 left-1/4 w-[480px] h-[480px] rounded-full bg-[#FACC15]/10 blur-[130px]"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute bottom-0 -left-24 w-[460px] h-[420px] rounded-full bg-[#156E57]/20 blur-[130px]"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute bottom-0 -right-24 w-[460px] h-[420px] rounded-full bg-[#B91C2C]/16 blur-[130px]"
      />

      {/* Ambient New Year Fireworks bursting across the night sky */}
      <FireworksCanvas />

      {/* Glowing Full Winter Moon */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute top-14 right-[10%] sm:right-[14%] w-24 h-24 sm:w-32 sm:h-32 rounded-full bg-gradient-to-br from-[#FFF9DB] via-[#FDE68A] to-[#F5C451]/90 opacity-85 shadow-[0_0_70px_18px_rgba(253,230,138,0.25)] z-[1]"
      />

      {/* Twinkling Winter Stars */}
      <div aria-hidden="true" className="pointer-events-none absolute inset-0 z-[1]">
        {STARS.map((st, idx) => (
          <span
            key={idx}
            className="holiday-bulb absolute rounded-full bg-[#FFF9DB]"
            style={{
              left: st.left,
              top: st.top,
              width: `${st.size}px`,
              height: `${st.size}px`,
              '--twinkle-duration': '3.2s',
              '--twinkle-delay': st.delay,
            } as React.CSSProperties}
          />
        ))}
      </div>

      {/* Santa riding Red Bull carriage / sleigh pulled by reindeer */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute top-[11%] sm:top-[14%] left-0 z-[5] santa-sleigh-flight"
      >
        <RedBullSantaSleighSvg />
      </div>

      {/* Hanging Christmas Baubles */}
      <HangingBauble left="6%" cordHeight={76} color="#B91C2C" size={30} dur="4.4s" delay="0s" />
      <HangingBauble left="12%" cordHeight={48} color="#F5C451" size={24} dur="3.8s" delay="0.6s" />
      <HangingBauble left="84%" cordHeight={56} color="#0F766E" size={26} dur="4.2s" delay="0.3s" />
      <HangingBauble left="90%" cordHeight={88} color="#B91C2C" size={32} dur="4.8s" delay="0.9s" />

      {/* Twinkling New Year fairy lights along the very top edge */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute top-0 inset-x-0 z-10 overflow-hidden"
      >
        <div className="w-full h-[2px] bg-[#2D3648]/80" />
        <div className="flex items-start justify-around px-2">
          {FAIRY_LIGHTS.map((bulb, idx) => (
            <div key={idx} className="flex flex-col items-center">
              <div className="w-[1.5px] h-2.5 bg-[#3A4357]" />
              <div
                className="holiday-bulb w-2.5 h-3.5 rounded-full"
                style={{
                  backgroundColor: bulb.color,
                  boxShadow: `0 0 12px 2px ${bulb.glow}`,
                  '--twinkle-duration': bulb.dur,
                  '--twinkle-delay': bulb.delay,
                } as React.CSSProperties}
              />
            </div>
          ))}
        </div>
      </div>

      {/* Snowy hills, Snowy Houses & Decorated Christmas trees along the bottom */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 bottom-0 z-[6] overflow-hidden"
      >
        <div className="relative w-full max-w-7xl mx-auto flex items-end justify-between px-1 sm:px-6 -mb-5">
          {/* Left side: Large richly decorated Christmas tree + cozy snowy house */}
          <div className="flex items-end -space-x-6">
            <DecoratedTree
              heightClass="h-[34vh] sm:h-[46vh] md:h-[52vh] max-h-[500px]"
              className="shrink-0"
            />
            <SnowyHouse className="mb-3 hidden lg:block shrink-0" roofColor="#334155" />
          </div>

          {/* Right side: Giant half-page Snowman with scarf */}
          <div className="flex items-end">
            <SnowmanWithScarf
              heightClass="h-[38vh] sm:h-[50vh] max-h-[480px]"
              className="mb-1 shrink-0"
            />
          </div>
        </div>

        {/* Soft layered snowy ground */}
        <svg
          viewBox="0 0 1440 120"
          preserveAspectRatio="none"
          className="block w-full h-14 sm:h-20"
        >
          <path
            d="M0,45 Q240,10 520,50 T1040,40 Q1260,22 1440,48 L1440,120 L0,120 Z"
            fill="#1D2B3A"
            opacity="0.72"
          />
          <path
            d="M0,72 Q300,38 640,76 T1240,56 Q1360,50 1440,68 L1440,120 L0,120 Z"
            fill="#DDE6F2"
            opacity="0.22"
          />
          <path
            d="M0,92 Q360,64 760,96 T1440,80 L1440,120 L0,120 Z"
            fill="#EEF3FA"
            opacity="0.3"
          />
        </svg>
      </div>

      {/* Clickable Red Bull cans falling from Santa's sleigh onto the snowy ground */}
      <div className="pointer-events-none fixed inset-x-0 bottom-5 sm:bottom-7 z-[25]">
        {droppedCans.map((can) => (
          <button
            key={can.id}
            type="button"
            onClick={() => handleCanClicked(can.id)}
            title="Klikni da otvoriš Red Bull"
            aria-label="Klikni da otvoriš Red Bull limenku"
            className="can-drop-fall pointer-events-auto absolute bottom-0 -translate-x-1/2 cursor-pointer hover:scale-110 transition-transform focus:outline-none"
            style={{ left: `${can.leftPct}%` }}
          >
            <DroppedRedBullCanIcon />
          </button>
        ))}
      </div>

      {/* Dense 600-flake winter snowfall on smooth 60fps canvas */}
      <SnowfallCanvas count={600} />

      {/* Minimal Top-Right Controls ONLY */}
      <header className="relative z-20 w-full max-w-6xl mx-auto px-5 sm:px-8 pt-6 pb-2 flex items-center justify-end gap-2">
        <button
          type="button"
          onClick={onOpenCreator}
          aria-label="Ključić"
          title="Ključić"
          className="inline-flex items-center justify-center p-2 text-[#C8CDD8] hover:text-[#FACC15] bg-[#141A27]/85 hover:bg-[#1C2435] border border-[#2C364A] rounded-md backdrop-blur-sm transition-colors cursor-pointer"
        >
          <KeyRound className="w-4 h-4" />
        </button>

        <button
          type="button"
          onClick={onToggleMute}
          aria-label={muted ? 'Uključi zvuk' : 'Isključi zvuk'}
          className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-medium text-[#E6E9EF] bg-[#141A27]/85 hover:bg-[#1C2435] border border-[#2C364A] rounded-md backdrop-blur-sm transition-colors cursor-pointer"
        >
          {muted ? (
            <VolumeX className="w-4 h-4 text-[#9BA3B0]" />
          ) : (
            <Volume2 className="w-4 h-4 text-[#FACC15]" />
          )}
          <span className="hidden sm:inline">{muted ? 'Zvuk isklj.' : 'Zvuk uklj.'}</span>
        </button>
      </header>

      {/* Centered Festive Sign-in across the page */}
      <main className="relative z-20 flex-1 flex items-center justify-center px-5 sm:px-8 pb-16 pt-4">
        <div className="screen-enter w-full max-w-md space-y-6">
          <div className="text-center space-y-2.5">
            <div className="inline-flex items-center justify-center gap-2 text-[#FACC15]">
              <Snowflake className="w-5 h-5" />
              <Sparkles className="w-5 h-5" />
              <Snowflake className="w-5 h-5" />
            </div>

            <h1 className="font-display text-5xl sm:text-6xl font-extrabold text-[#FFF9E6] leading-[0.95] tracking-tight drop-shadow-[0_6px_24px_rgba(250,204,21,0.22)]">
              Uživaj u nastavku
            </h1>
          </div>

          <form
            onSubmit={handleSubmit}
            className="relative rounded-2xl bg-[#121826]/92 backdrop-blur-md border border-[#FACC15]/30 shadow-[0_28px_72px_-16px_rgba(0,0,0,0.9)] overflow-visible"
          >
            <SnowCoverOverlay />
            <div className="h-1.5 w-full rounded-t-2xl bg-gradient-to-r from-[#B91C2C] via-[#FACC15] to-[#156E57]" />

            <div className="p-6 sm:p-8 space-y-5">
              <h2 className="font-display text-3xl font-bold text-[#F4F5F7] text-center leading-none">
                Prijavi se
              </h2>

              <div className="space-y-4">
                <div ref={dropdownRef} className="relative">
                  <label
                    htmlFor="player-name-input"
                    className="block text-xs font-semibold text-[#E8DFC5] mb-1.5"
                  >
                    Ime ili nadimak
                  </label>
                  <div className="relative">
                    <input
                      id="player-name-input"
                      name="player_display_entry"
                      type="text"
                      maxLength={24}
                      autoComplete="off"
                      value={name}
                      onFocus={() => setDropdownOpen(true)}
                      onClick={() => setDropdownOpen(true)}
                      onKeyDown={(e) => {
                        if (e.key === 'Escape') {
                          setDropdownOpen(false);
                        }
                      }}
                      onChange={(e) => {
                        setName(e.target.value);
                        setDropdownOpen(true);
                        if (error) setError(null);
                      }}
                      placeholder="Izaberi ili upiši ime"
                      className="w-full pl-4 pr-10 py-3 rounded-lg bg-[#0B101A] border border-[#303B52] focus:border-[#FACC15] text-sm text-[#F4F5F7] placeholder:text-[#667085] focus:outline-none"
                    />
                    <button
                      type="button"
                      onClick={() => setDropdownOpen((prev) => !prev)}
                      aria-label="Otvori predloge imena"
                      className="absolute right-2.5 top-1/2 -translate-y-1/2 p-1 text-[#9BA3B0] hover:text-[#FACC15] cursor-pointer"
                    >
                      <ChevronDown
                        className={`w-4 h-4 transition-transform duration-150 ${
                          dropdownOpen ? 'rotate-180' : ''
                        }`}
                      />
                    </button>
                  </div>

                  {dropdownOpen && (
                    <div
                      role="listbox"
                      aria-label="Predlozi imena"
                      className="absolute z-40 left-0 right-0 mt-1.5 rounded-lg bg-[#101624] border border-[#36415A] shadow-[0_18px_40px_-10px_rgba(0,0,0,0.9)] overflow-hidden"
                    >
                      <ul className="py-1 max-h-56 overflow-y-auto">
                        {visibleSuggestions.map((option) => {
                          const active = name.trim() === option;
                          return (
                            <li key={option}>
                              <button
                                type="button"
                                role="option"
                                aria-selected={active}
                                onClick={() => {
                                  setName(option);
                                  setError(null);
                                  setDropdownOpen(false);
                                }}
                                className={`w-full px-4 py-2.5 text-left text-sm transition-colors cursor-pointer ${
                                  active
                                    ? 'bg-[#FACC15]/16 text-[#FDE047] font-semibold'
                                    : 'text-[#E6E9EF] hover:bg-[#1B2438]'
                                }`}
                              >
                                {option}
                              </button>
                            </li>
                          );
                        })}
                      </ul>
                    </div>
                  )}
                </div>

                <div>
                  <label
                    htmlFor="player-number-input"
                    className="block text-xs font-semibold text-[#E8DFC5] mb-1.5"
                  >
                    Tvoj trkački broj
                  </label>
                  <input
                    id="player-number-input"
                    name="player_number_entry"
                    type="text"
                    inputMode="numeric"
                    autoComplete="off"
                    maxLength={2}
                    value={raceNumber}
                    onChange={(e) => {
                      setRaceNumber(e.target.value.replace(/\D/g, '').slice(0, 2));
                      if (error) setError(null);
                    }}
                    className="w-full px-4 py-3 rounded-lg bg-[#0B101A] border border-[#303B52] focus:border-[#FACC15] font-mono tabular-nums text-sm text-[#F4F5F7] focus:outline-none"
                  />
                </div>

                {error && <p className="text-xs font-medium text-[#FF6B73] text-center">{error}</p>}
              </div>

              <button
                type="submit"
                disabled={!canSubmit}
                className={`w-full inline-flex items-center justify-center gap-2 py-3.5 px-6 rounded-lg text-sm font-bold text-[#0E1014] bg-gradient-to-r from-[#F5C451] to-[#FDE047] transition-all shadow-[0_10px_28px_-10px_rgba(250,204,21,0.55)] ${
                  canSubmit
                    ? 'hover:brightness-105 cursor-pointer active:scale-[0.98]'
                    : 'opacity-45 cursor-not-allowed'
                }`}
              >
                Prijavi se
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          </form>
        </div>
      </main>

      {/* Interactive pop-open Red Bull can overlay */}
      {activeCanOpen && (
        <RedBullCanOverlay
          muted={muted}
          onFinished={() => setActiveCanOpen(false)}
        />
      )}
    </div>
  );
}
