import { Track } from '../data/gameData';

interface TrackSilhouetteProps {
  track: Track;
  strokeColor?: string;
  className?: string;
}

export function TrackSilhouette({
  track,
  strokeColor = '#F4F5F7',
  className = 'w-28 h-20',
}: TrackSilhouetteProps) {
  return (
    <svg
      viewBox="0 0 100 84"
      fill="none"
      className={className}
      role="img"
      aria-label={`Obrisi staze ${track.name}`}
    >
      <path
        d={track.svgPath}
        stroke="#0E1014"
        strokeWidth="6.5"
        strokeLinecap="round"
        strokeLinejoin="round"
        opacity="0.7"
      />
      <path
        d={track.svgPath}
        stroke={strokeColor}
        strokeWidth="2.8"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <circle
        cx={track.startPoint.x}
        cy={track.startPoint.y}
        r="3.2"
        fill="#0E1014"
        stroke={strokeColor}
        strokeWidth="2"
      />
    </svg>
  );
}
