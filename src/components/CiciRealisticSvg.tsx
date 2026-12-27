import React from 'react';

const CICI_PHOTO_URL = '/assets/aistudio/IMG_4470_8ccd6812.png';

export function CiciPhotoAvatar({ className = 'w-9 h-9' }: { className?: string }) {
  return (
    <div
      className={`${className} rounded-full overflow-hidden shrink-0 bg-[#F3E6E0] ring-1 ring-[#F472B6]/40`}
    >
      <svg
        viewBox="76 725 1018 1018"
        preserveAspectRatio="xMidYMid slice"
        className="w-full h-full block"
        aria-label="Cici"
      >
        <image href={CICI_PHOTO_URL} width="1170" height="2532" />
      </svg>
    </div>
  );
}

interface CiciRealisticSvgProps {
  className?: string;
  listening?: boolean;
  phoneGlow?: boolean;
}

/**
 * Painterly, high-detail animated SVG character of Cici based directly on IMG_4470:
 * platinum-blonde messy updo with darker ash-brown center roots, soft wavy face-framing tendrils,
 * sun-kissed golden-tan skin, rosy-peach blush, dark arched espresso eyebrows, hazel-grey-green
 * almond eyes with smoky taupe eyeshadow & winged lashes, full glossy dusty-rose lips,
 * sculpted collarbones, and blush-pink spaghetti-strap top tied with bows at both shoulders.
 */
export function CiciRealisticSvg({
  className = 'w-64 h-auto',
  listening = true,
  phoneGlow = true,
}: CiciRealisticSvgProps) {
  return (
    <svg
      viewBox="0 0 300 360"
      className={className}
      role="img"
      aria-label="Animirana Cici"
    >
      <defs>
        {/* Sun-kissed golden-tan skin */}
        <linearGradient id="ciciSkinMain" x1="0.2" y1="0" x2="0.8" y2="1">
          <stop offset="0%" stopColor="#F1C7A2" />
          <stop offset="48%" stopColor="#DFAC82" />
          <stop offset="100%" stopColor="#C48960" />
        </linearGradient>
        <linearGradient id="ciciSkinBody" x1="0.5" y1="0" x2="0.5" y2="1">
          <stop offset="0%" stopColor="#CE946A" />
          <stop offset="35%" stopColor="#DCAA82" />
          <stop offset="100%" stopColor="#B87D55" />
        </linearGradient>
        <radialGradient id="ciciForeheadHighlight" cx="50%" cy="30%" r="45%">
          <stop offset="0%" stopColor="#FFE8D1" stopOpacity="0.55" />
          <stop offset="100%" stopColor="#FFE8D1" stopOpacity="0" />
        </radialGradient>
        <radialGradient id="ciciBlush" cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor="#DC7575" stopOpacity="0.62" />
          <stop offset="60%" stopColor="#E18880" stopOpacity="0.24" />
          <stop offset="100%" stopColor="#E18880" stopOpacity="0" />
        </radialGradient>
        <radialGradient id="ciciNoseTip" cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor="#FFEBD8" stopOpacity="0.65" />
          <stop offset="100%" stopColor="#FFEBD8" stopOpacity="0" />
        </radialGradient>
        <linearGradient id="ciciNeckShadow" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#8C5839" stopOpacity="0.52" />
          <stop offset="55%" stopColor="#A96E4B" stopOpacity="0.12" />
          <stop offset="100%" stopColor="#A96E4B" stopOpacity="0" />
        </linearGradient>

        {/* Platinum/ash blonde hair + darker ash-brown roots */}
        <linearGradient id="ciciBlonde" x1="0.2" y1="0" x2="0.8" y2="1">
          <stop offset="0%" stopColor="#F8F0DA" />
          <stop offset="45%" stopColor="#E7D6AE" />
          <stop offset="85%" stopColor="#CEB887" />
          <stop offset="100%" stopColor="#B8A071" />
        </linearGradient>
        <linearGradient id="ciciBlondeLight" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#FDF8E8" />
          <stop offset="100%" stopColor="#DFCBA0" />
        </linearGradient>
        <linearGradient id="ciciRoots" x1="0.5" y1="0" x2="0.5" y2="1">
          <stop offset="0%" stopColor="#4F3D2D" />
          <stop offset="65%" stopColor="#7C654B" stopOpacity="0.85" />
          <stop offset="100%" stopColor="#CBB585" stopOpacity="0" />
        </linearGradient>

        {/* Hazel-grey-green iris */}
        <radialGradient id="ciciIris" cx="46%" cy="44%" r="54%">
          <stop offset="0%" stopColor="#94A088" />
          <stop offset="50%" stopColor="#65705A" />
          <stop offset="85%" stopColor="#3B4236" />
          <stop offset="100%" stopColor="#262A22" />
        </radialGradient>

        {/* Smoky mauve-taupe eyeshadow */}
        <radialGradient id="ciciShadow" cx="50%" cy="62%" r="55%">
          <stop offset="0%" stopColor="#5D423D" stopOpacity="0.58" />
          <stop offset="60%" stopColor="#8B6359" stopOpacity="0.3" />
          <stop offset="100%" stopColor="#8B6359" stopOpacity="0" />
        </radialGradient>

        {/* Full glossy mauve-nude lips */}
        <linearGradient id="ciciLipUpper" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#AE6C71" />
          <stop offset="100%" stopColor="#C98386" />
        </linearGradient>
        <linearGradient id="ciciLipLower" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#D68E92" />
          <stop offset="55%" stopColor="#C4797D" />
          <stop offset="100%" stopColor="#9A595E" />
        </linearGradient>

        {/* Blush-pink bow-strap top */}
        <linearGradient id="ciciPinkTop" x1="0" y1="0" x2="0.8" y2="1">
          <stop offset="0%" stopColor="#F5CFD6" />
          <stop offset="55%" stopColor="#E6B2BE" />
          <stop offset="100%" stopColor="#CC909E" />
        </linearGradient>

        {/* Subtle phone glow cast onto left cheek from passenger seat */}
        <radialGradient id="ciciPhoneCast" cx="0%" cy="55%" r="65%">
          <stop offset="0%" stopColor="#FCE7F3" stopOpacity="0.28" />
          <stop offset="55%" stopColor="#BAE6FD" stopOpacity="0.14" />
          <stop offset="100%" stopColor="#BAE6FD" stopOpacity="0" />
        </radialGradient>
      </defs>

      {/* SOFT BACK SHOULDERS + BLOUSE / NECK */}
      <g>
        {/* Neck & shoulders */}
        <path
          d="M 118 206 L 118 242 C 102 252, 64 260, 42 292 L 32 360 L 268 360 L 258 292 C 236 260, 198 252, 182 242 L 182 206 Z"
          fill="url(#ciciSkinBody)"
        />
        {/* Sculpted sternocleidomastoid tendons & clavicles */}
        <path
          d="M 136 226 Q 144 252 146 274"
          fill="none"
          stroke="#9E6846"
          strokeWidth="2.4"
          strokeLinecap="round"
          opacity="0.32"
        />
        <path
          d="M 164 226 Q 156 252 154 274"
          fill="none"
          stroke="#9E6846"
          strokeWidth="2.4"
          strokeLinecap="round"
          opacity="0.32"
        />
        {/* Collarbone hollow shadow */}
        <ellipse cx="150" cy="274" rx="10" ry="6" fill="#9A6240" opacity="0.28" />
        {/* Left & right collarbone shadows + highlights */}
        <path
          d="M 78 269 Q 112 262 142 276"
          fill="none"
          stroke="#9B6341"
          strokeWidth="4.2"
          strokeLinecap="round"
          opacity="0.35"
        />
        <path
          d="M 79 266 Q 112 259 140 272"
          fill="none"
          stroke="#F8DAC0"
          strokeWidth="2.2"
          strokeLinecap="round"
          opacity="0.48"
        />
        <path
          d="M 222 269 Q 188 262 158 276"
          fill="none"
          stroke="#9B6341"
          strokeWidth="4.2"
          strokeLinecap="round"
          opacity="0.35"
        />
        <path
          d="M 221 266 Q 188 259 160 272"
          fill="none"
          stroke="#F8DAC0"
          strokeWidth="2.2"
          strokeLinecap="round"
          opacity="0.48"
        />
        {/* Chin cast shadow on neck */}
        <ellipse cx="150" cy="222" rx="34" ry="18" fill="url(#ciciNeckShadow)" />

        {/* Subtle shoulder gloss */}
        <ellipse cx="74" cy="296" rx="26" ry="16" fill="#FCE2CA" opacity="0.22" transform="rotate(-18 74 296)" />
        <ellipse cx="226" cy="296" rx="26" ry="16" fill="#FCE2CA" opacity="0.18" transform="rotate(18 226 296)" />

        {/* Blush-pink sleeveless top with thin spaghetti straps tied in bows (matching IMG_4470!) */}
        <path
          d="M 88 310 Q 150 326 212 310 L 222 360 L 78 360 Z"
          fill="url(#ciciPinkTop)"
        />
        <path
          d="M 88 310 Q 150 324 212 310"
          fill="none"
          stroke="#C98A99"
          strokeWidth="2"
        />
        {/* Left bow strap */}
        <path d="M 80 264 Q 88 286 92 312" fill="none" stroke="url(#ciciPinkTop)" strokeWidth="5.2" strokeLinecap="round" />
        <g transform="translate(80, 266)">
          <path d="M 0 0 C -11 -11, -17 0, -4 3" fill="none" stroke="#ECC0CA" strokeWidth="3.5" strokeLinecap="round" />
          <path d="M 0 0 C 10 -12, 16 -1, 4 3" fill="none" stroke="#F4D3DC" strokeWidth="3.5" strokeLinecap="round" />
          <circle cx="0" cy="1" r="3" fill="#DCA5B3" />
          <path d="M -2 3 L -6 22" fill="none" stroke="#EABCC8" strokeWidth="3.2" strokeLinecap="round" />
          <path d="M 2 3 L 7 24" fill="none" stroke="#F2D0D9" strokeWidth="3" strokeLinecap="round" />
        </g>
        {/* Right bow strap */}
        <path d="M 220 264 Q 212 286 208 312" fill="none" stroke="url(#ciciPinkTop)" strokeWidth="5.2" strokeLinecap="round" />
        <g transform="translate(220, 266)">
          <path d="M 0 0 C -10 -12, -16 -1, -4 3" fill="none" stroke="#F4D3DC" strokeWidth="3.5" strokeLinecap="round" />
          <path d="M 0 0 C 11 -11, 17 0, 4 3" fill="none" stroke="#ECC0CA" strokeWidth="3.5" strokeLinecap="round" />
          <circle cx="0" cy="1" r="3" fill="#DCA5B3" />
          <path d="M -2 3 L -8 24" fill="none" stroke="#F2D0D9" strokeWidth="3" strokeLinecap="round" />
          <path d="M 2 3 L 6 22" fill="none" stroke="#EABCC8" strokeWidth="3.2" strokeLinecap="round" />
        </g>
      </g>

      {/* ANIMATED HEAD + HAIR GROUP */}
      <g className={listening ? 'cici-head-listen' : ''}>
        {/* Messy high platinum-blonde bun / updo at crown */}
        <g>
          <path
            d="M 118 52 C 112 28, 134 14, 152 20 C 166 10, 192 22, 188 48 C 198 54, 198 68, 184 74 L 116 74 Z"
            fill="url(#ciciBlonde)"
          />
          {/* Flyaway wispy bun strands */}
          <path d="M 178 24 Q 194 14 202 22" fill="none" stroke="#E7D6AE" strokeWidth="3" strokeLinecap="round" />
          <path d="M 122 30 Q 108 20 100 32" fill="none" stroke="#DFCBA0" strokeWidth="2.8" strokeLinecap="round" />
          <path d="M 186 42 Q 204 38 208 48" fill="none" stroke="#F5ECD4" strokeWidth="2.5" strokeLinecap="round" />
          <ellipse cx="150" cy="36" rx="22" ry="12" fill="#6F5943" opacity="0.28" />
        </g>

        {/* Back loose platinum strands peeking behind ears/neck */}
        <path
          d="M 98 112 C 82 146, 84 188, 94 218 C 99 200, 102 172, 104 142 Z"
          fill="#CEB887"
        />
        <path
          d="M 202 114 C 218 148, 214 190, 200 220 C 195 202, 194 174, 194 146 Z"
          fill="#CEB887"
        />

        {/* Subtle ear peeks */}
        <ellipse cx="95" cy="146" rx="8" ry="15" fill="#D49E76" />
        <ellipse cx="205" cy="146" rx="8" ry="15" fill="#D49E76" />

        {/* FACE SCULPTED OVAL/HEART SHAPE */}
        <path
          d="M 98 112
             C 96 76, 120 56, 150 56
             C 180 56, 204 76, 202 112
             C 201 146, 194 176, 180 197
             C 170 212, 160 220, 150 220
             C 140 220, 130 212, 120 197
             C 106 176, 99 146, 98 112 Z"
          fill="url(#ciciSkinMain)"
        />

        {/* Soft phone glow on left cheek when friend holds up phone */}
        {phoneGlow && (
          <path
            d="M 98 112 C 97 80, 118 62, 144 58 L 146 218 C 122 212, 104 172, 98 112 Z"
            fill="url(#ciciPhoneCast)"
          />
        )}

        {/* Forehead sunlit highlight */}
        <ellipse cx="150" cy="86" rx="34" ry="22" fill="url(#ciciForeheadHighlight)" />

        {/* Jawline & temple contour warmth */}
        <path
          d="M 103 142 C 107 176, 122 204, 150 216 C 178 204, 193 176, 197 142"
          fill="none"
          stroke="#9E6240"
          strokeWidth="4.5"
          opacity="0.18"
        />

        {/* Rosy-peach blush across cheeks + tiny warmth on nose bridge */}
        <ellipse cx="118" cy="154" rx="20" ry="13" fill="url(#ciciBlush)" />
        <ellipse cx="182" cy="154" rx="20" ry="13" fill="url(#ciciBlush)" />
        <ellipse cx="150" cy="151" rx="11" ry="5.5" fill="url(#ciciBlush)" opacity="0.45" />

        {/* DARK SMOKY-MAUVE EYESHADOW */}
        <ellipse cx="126" cy="131" rx="21" ry="11" fill="url(#ciciShadow)" />
        <ellipse cx="174" cy="131" rx="21" ry="11" fill="url(#ciciShadow)" />

        {/* LEFT EYE (hazel-grey-green almond + winged lashes) */}
        <g transform="translate(126, 134)">
          <path
            d="M -15 0 Q -2 -9 14 -1 Q 1 7 -15 0 Z"
            fill="#F6F2EE"
          />
          <circle cx="-1" cy="-0.5" r="5.6" fill="url(#ciciIris)" />
          <circle cx="-1" cy="-0.5" r="2.6" fill="#171916" />
          {/* Catchlights */}
          <circle cx="-3" cy="-2.2" r="1.4" fill="#FFFFFF" opacity="0.92" />
          <circle cx="1.2" cy="1" r="0.6" fill="#FFFFFF" opacity="0.65" />
          {/* Upper crease */}
          <path d="M -15 -5 Q -2 -11 13 -5" fill="none" stroke="#6E4940" strokeWidth="1.1" opacity="0.6" />
          {/* Winged eyeliner & thick lashes */}
          <path
            d="M -19 -2 Q -4 -10 15 -1.5"
            fill="none"
            stroke="#1C1412"
            strokeWidth="2.8"
            strokeLinecap="round"
          />
          <path d="M -16 -1 L -22 -4.5" stroke="#1C1412" strokeWidth="2" strokeLinecap="round" />
          <path d="M -12 2 Q 0 6 12 1" fill="none" stroke="#5E3E36" strokeWidth="1.1" opacity="0.65" />
          {/* Animated blinking upper eyelid */}
          <path
            d="M -16 0 Q -2 -9 14 -1 Q 1 7 -16 0 Z"
            fill="#D89E76"
            className="cici-eyelid-blink"
          />
        </g>

        {/* RIGHT EYE */}
        <g transform="translate(174, 134)">
          <path
            d="M -14 -1 Q 2 -9 15 0 Q -1 7 -14 -1 Z"
            fill="#F6F2EE"
          />
          <circle cx="-1" cy="-0.5" r="5.6" fill="url(#ciciIris)" />
          <circle cx="-1" cy="-0.5" r="2.6" fill="#171916" />
          <circle cx="-3" cy="-2.2" r="1.4" fill="#FFFFFF" opacity="0.92" />
          <circle cx="1.2" cy="1" r="0.6" fill="#FFFFFF" opacity="0.65" />
          <path d="M -13 -5 Q 2 -11 15 -5" fill="none" stroke="#6E4940" strokeWidth="1.1" opacity="0.6" />
          <path
            d="M -15 -1.5 Q 4 -10 19 -2"
            fill="none"
            stroke="#1C1412"
            strokeWidth="2.8"
            strokeLinecap="round"
          />
          <path d="M 16 -1 L 22 -4.5" stroke="#1C1412" strokeWidth="2" strokeLinecap="round" />
          <path d="M -12 1 Q 0 6 12 2" fill="none" stroke="#5E3E36" strokeWidth="1.1" opacity="0.65" />
          <path
            d="M -14 -1 Q 2 -9 16 0 Q -1 7 -14 -1 Z"
            fill="#D89E76"
            className="cici-eyelid-blink"
          />
        </g>

        {/* SIGNATURE DARK ESPRESSO ARCHED EYEBROWS */}
        <path
          d="M 105 117 Q 123 111 142 117 Q 143 119 141 120 Q 123 116 106 121 Z"
          fill="#2B1D17"
        />
        <path
          d="M 195 117 Q 177 111 158 117 Q 157 119 159 120 Q 177 116 194 121 Z"
          fill="#2B1D17"
        />

        {/* DELICATE SCULPTED NOSE */}
        <path
          d="M 145 129 Q 142 148 140 156"
          fill="none"
          stroke="#9E6240"
          strokeWidth="2.1"
          strokeLinecap="round"
          opacity="0.34"
        />
        <path
          d="M 155 129 Q 158 148 160 156"
          fill="none"
          stroke="#9E6240"
          strokeWidth="2.1"
          strokeLinecap="round"
          opacity="0.34"
        />
        {/* Nose tip highlight & soft nostrils */}
        <line x1="150" y1="130" x2="150" y2="155" stroke="#FFF1E2" strokeWidth="2.4" strokeLinecap="round" opacity="0.45" />
        <ellipse cx="150" cy="158" rx="6.5" ry="4" fill="url(#ciciNoseTip)" />
        <path d="M 141 160 Q 144 163 147 161" fill="none" stroke="#7A492E" strokeWidth="1.6" strokeLinecap="round" opacity="0.65" />
        <path d="M 153 161 Q 156 163 159 160" fill="none" stroke="#7A492E" strokeWidth="1.6" strokeLinecap="round" opacity="0.65" />

        {/* Philtrum dip */}
        <path d="M 147 166 Q 150 172 153 166" fill="#A96F4B" opacity="0.16" />

        {/* FULL GLOSSY DUSTY-ROSE / MAUVE-NUDE LIPS */}
        <g transform="translate(150, 181)">
          {/* Upper lip with crisp Cupid's bow */}
          <path
            d="M -21 -1 C -14 -7, -6 -9, 0 -5 C 6 -9, 14 -7, 21 -1 C 12 2, 5 1, 0 2 C -5 1, -12 2, -21 -1 Z"
            fill="url(#ciciLipUpper)"
          />
          {/* Fuller smiling lower lip */}
          <path
            d="M -21 -1 C -12 12, 12 12, 21 -1 C 12 2, 5 1, 0 2 C -5 1, -12 2, -21 -1 Z"
            fill="url(#ciciLipLower)"
          />
          {/* Soft confident smile seam */}
          <path
            d="M -21 -1 Q -10 2.5 0 1.6 Q 10 2.5 21 -1"
            fill="none"
            stroke="#6E363A"
            strokeWidth="1.5"
            strokeLinecap="round"
            opacity="0.72"
          />
          {/* Glossy lower lip highlight */}
          <ellipse cx="-2" cy="5.8" rx="7.5" ry="2.2" fill="#FFE6EC" opacity="0.48" />
          {/* Corner dimple shadow */}
          <path d="M -22 -1.5 Q -23 0.5 -21 2" fill="none" stroke="#9B6042" strokeWidth="1.2" opacity="0.45" />
          <path d="M 22 -1.5 Q 23 0.5 21 2" fill="none" stroke="#9B6042" strokeWidth="1.2" opacity="0.45" />
        </g>

        {/* Chin soft highlight */}
        <ellipse cx="150" cy="204" rx="12" ry="6" fill="#FFE9D4" opacity="0.3" />

        {/* TOP CROWN HAIR WITH CENTER PART & SIGNATURE DARKER ROOTS */}
        <path
          d="M 150 53
             C 122 50, 98 70, 96 108
             C 94 128, 92 146, 88 164
             C 96 150, 102 128, 107 104
             C 113 78, 128 65, 148 59 Z"
          fill="url(#ciciBlonde)"
        />
        <path
          d="M 150 53
             C 178 50, 202 70, 204 108
             C 206 128, 208 146, 212 164
             C 204 150, 198 128, 193 104
             C 187 78, 172 65, 152 59 Z"
          fill="url(#ciciBlonde)"
        />
        {/* Distinct dark ash-brown roots right at the center part */}
        <path
          d="M 150 48 C 134 48, 122 56, 118 68 C 128 62, 138 59, 149 58 L 151 58 C 162 59, 172 62, 182 68 C 178 56, 166 48, 150 48 Z"
          fill="url(#ciciRoots)"
        />
        {/* Clean middle part line */}
        <path d="M 150 46 L 150 61" stroke="#3D2E22" strokeWidth="2.2" strokeLinecap="round" opacity="0.6" />

        {/* Iconic wavy platinum-blonde face-framing tendrils (gently swaying!) */}
        <g className="cici-tendril-sway">
          <path
            d="M 111 78 C 98 106, 94 140, 102 174 C 107 194, 98 214, 92 232 C 101 218, 112 198, 108 172 C 103 142, 109 112, 118 88 Z"
            fill="url(#ciciBlondeLight)"
          />
          <path
            d="M 96 112 C 88 142, 86 176, 94 202"
            fill="none"
            stroke="#DFCBA0"
            strokeWidth="2.4"
            strokeLinecap="round"
            opacity="0.85"
          />
        </g>
        <g className="cici-tendril-sway-alt">
          <path
            d="M 189 78 C 202 106, 206 140, 198 174 C 193 196, 202 220, 190 246 C 205 224, 212 198, 204 170 C 198 142, 193 112, 182 88 Z"
            fill="url(#ciciBlondeLight)"
          />
          <path
            d="M 204 114 C 210 144, 212 176, 204 208"
            fill="none"
            stroke="#F7EFE0"
            strokeWidth="2.2"
            strokeLinecap="round"
            opacity="0.82"
          />
        </g>
      </g>
    </svg>
  );
}
