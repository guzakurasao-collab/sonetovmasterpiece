import { DriverId } from '../data/gameData';

interface TeamLogoProps {
  driverId: DriverId;
}

function MercedesLogo() {
  return (
    <div className="flex flex-col items-center gap-5">
      <div className="relative flex items-center justify-center w-28 h-28">
        <div
          aria-hidden="true"
          className="absolute inset-0 rounded-full blur-2xl opacity-35"
          style={{ backgroundColor: '#00C4B4' }}
        />
        <svg
          viewBox="0 0 120 120"
          className="relative w-28 h-28 drop-shadow-[0_6px_18px_rgba(0,0,0,0.7)]"
          role="img"
          aria-label="Mercedes-AMG logo"
        >
          <defs>
            <linearGradient id="mercRing" x1="15" y1="10" x2="105" y2="110" gradientUnits="userSpaceOnUse">
              <stop offset="0%" stopColor="#F5F7FA" />
              <stop offset="45%" stopColor="#9AA4B2" />
              <stop offset="70%" stopColor="#E6ECF2" />
              <stop offset="100%" stopColor="#647080" />
            </linearGradient>
            <linearGradient id="mercStar" x1="25" y1="15" x2="95" y2="100" gradientUnits="userSpaceOnUse">
              <stop offset="0%" stopColor="#FFFFFF" />
              <stop offset="50%" stopColor="#BFC8D4" />
              <stop offset="100%" stopColor="#7C8798" />
            </linearGradient>
          </defs>
          <circle cx="60" cy="60" r="52" fill="#0B0E14" stroke="url(#mercRing)" strokeWidth="5.5" />
          <circle cx="60" cy="60" r="46" fill="none" stroke="#00C4B4" strokeWidth="1" opacity="0.55" />
          {/* Three-pointed star with bevel facets */}
          <polygon points="60,11 65.5,56.5 60,60" fill="#FFFFFF" />
          <polygon points="60,11 54.5,56.5 60,60" fill="#8E99A8" />
          <polygon points="103,85 60,60 65.5,56.5" fill="#7D8898" />
          <polygon points="103,85 60,60 59.8,66.2" fill="#E8EEF5" />
          <polygon points="17,85 60,60 59.8,66.2" fill="#7D8898" />
          <polygon points="17,85 60,60 54.5,56.5" fill="url(#mercStar)" />
          <circle cx="60" cy="60" r="2.2" fill="#FFFFFF" />
        </svg>
      </div>
      <div className="text-center">
        <div className="font-display text-3xl font-bold tracking-[0.12em] text-[#F4F5F7] leading-none">
          MERCEDES-AMG
        </div>
        <div className="text-xs tracking-[0.18em] text-[#33D9CB] mt-2 font-medium">
          PETRONAS FORMULA ONE TEAM
        </div>
      </div>
    </div>
  );
}

function RedBullLogo() {
  return (
    <div className="flex flex-col items-center gap-5">
      <div className="relative flex items-center justify-center w-44 h-28">
        <div
          aria-hidden="true"
          className="absolute w-32 h-24 rounded-full blur-2xl opacity-35"
          style={{ backgroundColor: '#E1262D' }}
        />
        <svg
          viewBox="0 0 220 120"
          className="relative w-44 h-28 drop-shadow-[0_6px_18px_rgba(0,0,0,0.75)]"
          role="img"
          aria-label="Red Bull Racing logo"
        >
          <defs>
            <radialGradient id="rbSun" cx="50%" cy="50%" r="50%">
              <stop offset="0%" stopColor="#FFE14D" />
              <stop offset="68%" stopColor="#F5B400" />
              <stop offset="100%" stopColor="#D98200" />
            </radialGradient>
            <linearGradient id="rbRed" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stopColor="#FF3B42" />
              <stop offset="100%" stopColor="#B80D18" />
            </linearGradient>
          </defs>
          {/* Central golden sun disc */}
          <circle cx="110" cy="60" r="34" fill="url(#rbSun)" />
          <circle cx="110" cy="60" r="38" fill="none" stroke="#F5B400" strokeWidth="1" opacity="0.35" />

          {/* Left charging bull silhouette */}
          <path
            d="M 103 66
               C 96 66, 92 61, 86 58
               C 77 54, 67 52, 57 54
               C 49 55, 42 60, 35 64
               C 31 66, 26 65, 23 62
               C 21 60, 22 57, 25 57
               C 29 57, 32 59, 37 58
               C 43 56, 48 49, 55 46
               C 63 42, 74 42, 82 46
               C 86 48, 89 47, 92 44
               L 97 39
               C 99 37, 102 38, 100 41
               L 96 47
               C 100 48, 104 51, 106 55
               L 109 61
               C 110 64, 106 66, 103 66 Z"
            fill="url(#rbRed)"
          />
          <path
            d="M 42 62 L 32 76 L 37 78 L 49 64 Z M 82 59 L 94 74 L 99 71 L 90 56 Z M 74 58 L 70 74 L 75 76 L 81 60 Z M 55 60 L 58 76 L 63 75 L 62 59 Z"
            fill="url(#rbRed)"
          />

          {/* Right charging bull silhouette (mirrored) */}
          <g transform="translate(220,0) scale(-1,1)">
            <path
              d="M 103 66
                 C 96 66, 92 61, 86 58
                 C 77 54, 67 52, 57 54
                 C 49 55, 42 60, 35 64
                 C 31 66, 26 65, 23 62
                 C 21 60, 22 57, 25 57
                 C 29 57, 32 59, 37 58
                 C 43 56, 48 49, 55 46
                 C 63 42, 74 42, 82 46
                 C 86 48, 89 47, 92 44
                 L 97 39
                 C 99 37, 102 38, 100 41
                 L 96 47
                 C 100 48, 104 51, 106 55
                 L 109 61
                 C 110 64, 106 66, 103 66 Z"
              fill="url(#rbRed)"
            />
            <path
              d="M 42 62 L 32 76 L 37 78 L 49 64 Z M 82 59 L 94 74 L 99 71 L 90 56 Z M 74 58 L 70 74 L 75 76 L 81 60 Z M 55 60 L 58 76 L 63 75 L 62 59 Z"
              fill="url(#rbRed)"
            />
          </g>
        </svg>
      </div>
      <div className="text-center">
        <div className="font-display text-3xl font-bold tracking-[0.12em] text-[#F4F5F7] leading-none">
          RED BULL RACING
        </div>
        <div className="text-xs tracking-[0.18em] text-[#FF5A60] mt-2 font-medium">
          ORACLE FORMULA ONE TEAM
        </div>
      </div>
    </div>
  );
}

export function TeamLogo({ driverId }: TeamLogoProps) {
  return driverId === 'kimi' ? <MercedesLogo /> : <RedBullLogo />;
}
