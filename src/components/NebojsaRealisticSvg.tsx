interface NebojsaRealisticSvgProps {
  className?: string;
  smilingBig?: boolean;
  blushing?: boolean;
  expression?: 'calm' | 'smile' | 'bigSmile';
}

/**
 * Faithful animated vector portrait of Nebojša built directly against his 4 reference photos:
 * sharp horizontal skin-fade buzzcut, strong oval-tapered jaw, calm close-set dark almond eyes,
 * straight fuller natural brows, defined straight nose bridge, even light stubble,
 * bright friendly smile, and black zip-up Puma hoodie.
 */
export function NebojsaRealisticSvg({
  className = '',
  smilingBig = false,
  blushing = false,
  expression,
}: NebojsaRealisticSvgProps) {
  const mode = expression ?? (smilingBig ? 'bigSmile' : 'smile');

  return (
    <svg
      viewBox="0 0 300 320"
      className={`${className} overflow-visible select-none`}
      aria-label="Nebojša"
    >
      <defs>
        {/* Natural fair-warm skin tone matching daylight & cabin reference photos */}
        <linearGradient id="neb2SkinBase" x1="0.18" y1="0.06" x2="0.86" y2="0.94">
          <stop offset="0%" stopColor="#F1CAB3" />
          <stop offset="48%" stopColor="#E4B397" />
          <stop offset="82%" stopColor="#D49E80" />
          <stop offset="100%" stopColor="#C1896A" />
        </linearGradient>

        {/* Subtle 3D forehead & cheek volume highlight */}
        <radialGradient id="neb2CenterLight" cx="50%" cy="34%" r="48%">
          <stop offset="0%" stopColor="#FFE6D6" stopOpacity="0.34" />
          <stop offset="55%" stopColor="#F3C7AE" stopOpacity="0.08" />
          <stop offset="100%" stopColor="#A97053" stopOpacity="0.16" />
        </radialGradient>

        {/* Cheekbone soft rosy tint */}
        <radialGradient id="neb2Cheek" cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor="#E88088" stopOpacity={blushing ? 0.56 : 0.22} />
          <stop offset="100%" stopColor="#E88088" stopOpacity="0" />
        </radialGradient>

        {/* Neck shadow directly under chin */}
        <linearGradient id="neb2Neck" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#AE7659" />
          <stop offset="32%" stopColor="#D5A081" />
          <stop offset="100%" stopColor="#C68E6F" />
        </linearGradient>

        {/* Buzzcut top dark density fading smoothly into scalp skin on sides */}
        <linearGradient id="neb2BuzzTop" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#1B1512" />
          <stop offset="58%" stopColor="#261D19" />
          <stop offset="86%" stopColor="#3B2E29" stopOpacity="0.88" />
          <stop offset="100%" stopColor="#7C6254" stopOpacity="0.45" />
        </linearGradient>

        {/* Left & right temple skin fade gradients */}
        <linearGradient id="neb2FadeLeft" x1="0" y1="0" x2="1" y2="0.25">
          <stop offset="0%" stopColor="#463730" stopOpacity="0.52" />
          <stop offset="58%" stopColor="#8F6E5D" stopOpacity="0.2" />
          <stop offset="100%" stopColor="#E4B397" stopOpacity="0" />
        </linearGradient>
        <linearGradient id="neb2FadeRight" x1="1" y1="0" x2="0" y2="0.25">
          <stop offset="0%" stopColor="#463730" stopOpacity="0.52" />
          <stop offset="58%" stopColor="#8F6E5D" stopOpacity="0.2" />
          <stop offset="100%" stopColor="#E4B397" stopOpacity="0" />
        </linearGradient>

        {/* Subtle even facial stubble around jawline, chin & upper lip */}
        <radialGradient id="neb2StubbleJaw" cx="50%" cy="76%" r="48%">
          <stop offset="0%" stopColor="#4D3D35" stopOpacity="0.22" />
          <stop offset="68%" stopColor="#5C483E" stopOpacity="0.16" />
          <stop offset="100%" stopColor="#5C483E" stopOpacity="0" />
        </radialGradient>

        {/* Black zip-up Puma hoodie */}
        <linearGradient id="neb2Hoodie" x1="0.15" y1="0" x2="0.88" y2="1">
          <stop offset="0%" stopColor="#262A33" />
          <stop offset="38%" stopColor="#161920" />
          <stop offset="100%" stopColor="#090A0E" />
        </linearGradient>
        <linearGradient id="neb2HoodCollar" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#313641" />
          <stop offset="100%" stopColor="#111319" />
        </linearGradient>

        <clipPath id="neb2FaceClip">
          <path d="M 103 114 C 101 66, 121 44, 150 44 C 179 44, 199 66, 197 114 C 196 154, 184 184, 166 196 C 158 201, 142 201, 134 196 C 116 184, 104 154, 103 114 Z" />
        </clipPath>
      </defs>

      {/* BLACK ZIP-UP HOODIE (Puma style from photo 193436) */}
      <g>
        {/* Broad athletic shoulders */}
        <path
          d="M 24 320 C 30 264, 54 232, 98 220 L 202 220 C 246 232, 270 264, 276 320 Z"
          fill="url(#neb2Hoodie)"
          stroke="#06070A"
          strokeWidth="2"
        />
        {/* Subtle shoulder folds */}
        <path d="M 60 250 Q 82 282 72 318" fill="none" stroke="#2D323E" strokeWidth="2.2" opacity="0.55" />
        <path d="M 240 250 Q 218 282 228 318" fill="none" stroke="#08090C" strokeWidth="2.8" opacity="0.72" />
        {/* Soft moonlit rim highlight along left shoulder */}
        <path d="M 34 286 C 46 248, 68 230, 102 220" fill="none" stroke="#BAE6FD" strokeWidth="1.8" opacity="0.22" />

        {/* Bunched hoodie collar behind neck */}
        <path
          d="M 88 222 C 92 200, 118 194, 150 194 C 182 194, 208 200, 212 222 L 194 246 Q 150 260 106 246 Z"
          fill="url(#neb2HoodCollar)"
          stroke="#050608"
          strokeWidth="1.6"
        />
        {/* High zip collar left & right lapels */}
        <path d="M 102 220 L 146 254 L 116 258 L 96 232 Z" fill="#1E222B" stroke="#0B0D12" strokeWidth="1.2" />
        <path d="M 198 220 L 154 254 L 184 258 L 204 232 Z" fill="#1C2028" stroke="#0B0D12" strokeWidth="1.2" />

        {/* Center vertical zipper & pull tab */}
        <line x1="150" y1="252" x2="150" y2="320" stroke="#39404F" strokeWidth="2.4" />
        <line x1="150" y1="252" x2="150" y2="320" stroke="#0A0C10" strokeWidth="1" strokeDasharray="3 2" />
        <rect x="148" y="253" width="4" height="9" rx="1.2" fill="#94A3B8" />

        {/* Hoodie drawstrings */}
        <path d="M 134 246 Q 130 278 132 298" fill="none" stroke="#3E4452" strokeWidth="2.8" strokeLinecap="round" />
        <path d="M 166 246 Q 170 278 168 298" fill="none" stroke="#3E4452" strokeWidth="2.8" strokeLinecap="round" />

        {/* Small white leaping-cat chest logo (subtle nod to his black Puma zip hoodie) */}
        <g transform="translate(178, 272) scale(0.85)" opacity="0.86">
          <path
            d="M 2 11 C 7 8, 12 7, 17 4 C 19 2.5, 22 3, 21 5.5 C 18 8, 13 9.5, 9 12.5 L 6 15 C 5 13, 3 12, 2 11 Z"
            fill="#E2E8F0"
          />
          <circle cx="20.5" cy="3.8" r="1.4" fill="#E2E8F0" />
        </g>
      </g>

      {/* Athletic neck */}
      <path d="M 122 182 L 178 182 L 184 226 C 166 248, 134 248, 116 226 Z" fill="url(#neb2Neck)" />
      {/* Subtle neck tendons shadow */}
      <path d="M 132 204 Q 140 222 146 236" fill="none" stroke="#AD785A" strokeWidth="1.8" opacity="0.32" />
      <path d="M 168 204 Q 160 222 154 236" fill="none" stroke="#AD785A" strokeWidth="1.8" opacity="0.32" />

      {/* Head group with gentle calm breathing sway */}
      <g className="cici-head-listen">
        {/* Slightly outward ears matching his exact head silhouette */}
        <g>
          <path
            d="M 104 118 C 94 114, 90 124, 92 138 C 94 148, 100 154, 106 150 Z"
            fill="#DDA88B"
            stroke="#B47D60"
            strokeWidth="1.1"
          />
          <path d="M 101 124 C 95 126, 95 140, 101 144" fill="none" stroke="#AE7659" strokeWidth="1.3" strokeLinecap="round" />
        </g>
        <g>
          <path
            d="M 196 118 C 206 114, 210 124, 208 138 C 206 148, 200 154, 194 150 Z"
            fill="#DDA88B"
            stroke="#B47D60"
            strokeWidth="1.1"
          />
          <path d="M 199 124 C 205 126, 205 140, 199 144" fill="none" stroke="#AE7659" strokeWidth="1.3" strokeLinecap="round" />
        </g>

        {/* Face shape: oval with lean cheekbones & strong gently tapered chin (NOT round/cartoon!) */}
        <path
          d="M 103 114
             C 101 66, 121 44, 150 44
             C 179 44, 199 66, 197 114
             C 196 154, 184 184, 166 196
             C 158 201, 142 201, 134 196
             C 116 184, 104 154, 103 114 Z"
          fill="url(#neb2SkinBase)"
          stroke="#B78062"
          strokeWidth="1.2"
        />

        {/* Inside clipped face: lighting, fade, stubble & cheekbones */}
        <g clipPath="url(#neb2FaceClip)">
          <ellipse cx="150" cy="110" rx="54" ry="72" fill="url(#neb2CenterLight)" />

          {/* Side skin-fade hair shadow */}
          <rect x="98" y="68" width="22" height="58" fill="url(#neb2FadeLeft)" />
          <rect x="180" y="68" width="22" height="58" fill="url(#neb2FadeRight)" />

          {/* Sharp clean buzzcut hairline matching photos 193406/193422/193436 */}
          <path
            d="M 96 106
               C 97 64, 118 41, 150 41
               C 182 41, 203 64, 204 106
               L 196 100
               C 194 84, 186 73, 178 72
               Q 150 69, 122 72
               C 114 73, 106 84, 104 100 Z"
            fill="url(#neb2BuzzTop)"
          />
          {/* Crisp top hairline edge texture */}
          <path
            d="M 118 72.5 Q 150 69.5 182 72.5"
            fill="none"
            stroke="#1C1512"
            strokeWidth="2.4"
            opacity="0.35"
          />

          {/* Subtle cheekbone highlights & soft rosy flush */}
          <ellipse cx="122" cy="142" rx="18" ry="11" fill="url(#neb2Cheek)" />
          <ellipse cx="178" cy="142" rx="18" ry="11" fill="url(#neb2Cheek)" />
          <ellipse cx="150" cy="86" rx="22" ry="7" fill="#FFFFFF" opacity="0.16" />

          {/* Subtle jawline contour shadows */}
          <path d="M 105 148 Q 116 178 134 194" fill="none" stroke="#9B674C" strokeWidth="6" opacity="0.16" />
          <path d="M 195 148 Q 184 178 166 194" fill="none" stroke="#9B674C" strokeWidth="6" opacity="0.16" />

          {/* Light even facial stubble across chin, jaw & upper lip */}
          <ellipse cx="150" cy="177" rx="46" ry="30" fill="url(#neb2StubbleJaw)" />
          <path
            d="M 131 159 Q 150 154 169 159 Q 150 163 131 159 Z"
            fill="#4B3B33"
            opacity="0.16"
          />
        </g>

        {/* Natural straight fuller dark eyebrows positioned close above eyes */}
        <path
          d="M 114 114 L 128 111.8 Q 137 111.8 142 114.2 L 141 117.5 Q 127 115.5 114 117 Z"
          fill="#261C18"
          opacity="0.92"
        />
        <path
          d="M 186 114 L 172 111.8 Q 163 111.8 158 114.2 L 159 117.5 Q 173 115.5 186 117 Z"
          fill="#261C18"
          opacity="0.92"
        />

        {/* Calm, authentic dark-brown almond eyes (human proportions, subtle blinking!) */}
        {/* Left eye */}
        <g>
          {/* Soft upper socket crease */}
          <path d="M 116 120.5 Q 128 116.5 140 120.5" fill="none" stroke="#A87358" strokeWidth="1.2" opacity="0.55" />
          <path
            d="M 117 125.5 Q 128.5 119.5 139.5 125.5 Q 128.5 130.5 117 125.5 Z"
            fill="#F4F4F5"
            stroke="#3A2820"
            strokeWidth="1.1"
          />
          <circle cx="128.5" cy="125" r="4.1" fill="#321F16" />
          <circle cx="128.5" cy="125" r="2.1" fill="#0F0907" />
          <circle cx="127.1" cy="123.6" r="1.1" fill="#FFFFFF" opacity="0.9" />
          {/* Straight upper lash line */}
          <path d="M 116 125.2 Q 128.5 119 140 125" fill="none" stroke="#1D1410" strokeWidth="2.1" strokeLinecap="round" />
          <ellipse cx="128.5" cy="125" rx="12.5" ry="5.8" fill="#E3B195" className="cici-eyelid-blink" />
        </g>

        {/* Right eye */}
        <g>
          <path d="M 160 120.5 Q 172 116.5 184 120.5" fill="none" stroke="#A87358" strokeWidth="1.2" opacity="0.55" />
          <path
            d="M 160.5 125.5 Q 171.5 119.5 183 125.5 Q 171.5 130.5 160.5 125.5 Z"
            fill="#F4F4F5"
            stroke="#3A2820"
            strokeWidth="1.1"
          />
          <circle cx="171.5" cy="125" r="4.1" fill="#321F16" />
          <circle cx="171.5" cy="125" r="2.1" fill="#0F0907" />
          <circle cx="170.1" cy="123.6" r="1.1" fill="#FFFFFF" opacity="0.9" />
          <path d="M 160 125 Q 171.5 119 184 125.2" fill="none" stroke="#1D1410" strokeWidth="2.1" strokeLinecap="round" />
          <ellipse cx="171.5" cy="125" rx="12.5" ry="5.8" fill="#E3B195" className="cici-eyelid-blink" />
        </g>

        {/* Straight defined nose bridge matching close-up photos */}
        <path
          d="M 146 123 L 143 145 Q 144 150 150 150 Q 156 150 157 145 L 154 123 Z"
          fill="#D49D7E"
          opacity="0.28"
        />
        <line x1="150" y1="124" x2="150" y2="144" stroke="#F8D8C4" strokeWidth="2.1" opacity="0.45" strokeLinecap="round" />
        {/* Nostril wings & gentle base shadow */}
        <path d="M 140 147.5 Q 143 151.5 147.5 150" fill="none" stroke="#9D684B" strokeWidth="1.6" strokeLinecap="round" />
        <path d="M 160 147.5 Q 157 151.5 152.5 150" fill="none" stroke="#9D684B" strokeWidth="1.6" strokeLinecap="round" />
        <path d="M 146.5 150.5 Q 150 152.2 153.5 150.5" fill="none" stroke="#8F5D42" strokeWidth="1.5" opacity="0.65" />

        {/* Subtle nasolabial smile folds */}
        {mode !== 'calm' && (
          <>
            <path d="M 131 148 Q 123 157 124 166" fill="none" stroke="#AA7355" strokeWidth="1.3" opacity="0.42" strokeLinecap="round" />
            <path d="M 169 148 Q 177 157 176 166" fill="none" stroke="#AA7355" strokeWidth="1.3" opacity="0.42" strokeLinecap="round" />
          </>
        )}

        {/* MOUTH: calm slight smile (like photo 193422) vs warm bright authentic smile (like photo 193406) */}
        {mode === 'calm' ? (
          <g>
            <path d="M 133 166 Q 150 169 167 166" fill="none" stroke="#8C4F4A" strokeWidth="2.1" strokeLinecap="round" />
            <path d="M 138 171 Q 150 175 162 171" fill="none" stroke="#C78A7C" strokeWidth="2.4" strokeLinecap="round" opacity="0.7" />
          </g>
        ) : mode === 'bigSmile' ? (
          <g>
            {/* Open joyful smile showing natural upper & subtle lower teeth */}
            <path
              d="M 129 161 Q 150 164 171 161 Q 168 182 150 183 Q 132 182 129 161 Z"
              fill="#7A2B33"
              stroke="#68242B"
              strokeWidth="1.1"
            />
            <path
              d="M 131.5 162 Q 150 165 168.5 162 L 166 171 Q 150 174 134 171 Z"
              fill="#F3EFE8"
            />
            <path
              d="M 136 174.5 Q 150 177 164 174.5 L 162.5 178.5 Q 150 180.5 137.5 178.5 Z"
              fill="#E7E2D8"
              opacity="0.88"
            />
            {/* Gentle tooth separation hints */}
            <g stroke="#B8AFA3" strokeWidth="0.7" opacity="0.65">
              <line x1="143" y1="163" x2="143" y2="171.5" />
              <line x1="150" y1="163.5" x2="150" y2="172" />
              <line x1="157" y1="163" x2="157" y2="171.5" />
            </g>
            {/* Natural lower lip */}
            <path d="M 135 184.5 Q 150 189.5 165 184.5" fill="none" stroke="#BA726C" strokeWidth="2.8" strokeLinecap="round" />
          </g>
        ) : (
          <g>
            {/* Warm relaxed smile (driving) */}
            <path
              d="M 131 162.5 Q 150 165.5 169 162.5 Q 165 177 150 177.5 Q 135 177 131 162.5 Z"
              fill="#7A2B33"
              stroke="#6B252C"
              strokeWidth="1"
            />
            <path
              d="M 133.5 163.5 Q 150 166.2 166.5 163.5 L 164.5 170 Q 150 172.2 135.5 170 Z"
              fill="#F3EFE8"
            />
            <path d="M 137 178.5 Q 150 182.5 163 178.5" fill="none" stroke="#BA726C" strokeWidth="2.5" strokeLinecap="round" />
          </g>
        )}

        {/* Chin crease highlight */}
        <path d="M 144 191 Q 150 193.5 156 191" fill="none" stroke="#F6D5C0" strokeWidth="2" opacity="0.3" strokeLinecap="round" />
      </g>
    </svg>
  );
}
