import { useEffect, useState } from 'react';
import { ArrowRight, Camera, Mic, RotateCcw, Trophy } from 'lucide-react';
import { DRIVERS, Driver, DriverId } from '../data/gameData';
import { CharacterConfig } from '../data/characterData';
import { SimsAvatarSvg } from './SimsAvatarSvg';

interface F1PodiumOverlayProps {
  winnerDriver: Driver;
  characterConfig: CharacterConfig;
  playerName: string;
  trackName: string;
  isTournament: boolean;
  isTournamentChampion: boolean;
  tournamentName?: string;
  tournamentRound: number;
  tournamentTotal: number;
  finishTimeText: string;
  onPreviewSelectDriver?: (id: DriverId) => void;
  onReplay: () => void;
  onContinue: () => void;
}

const CROWD_COLORS = [
  '#EF4444',
  '#FACC15',
  '#38BDF8',
  '#00C4B4',
  '#F472B6',
  '#A3E635',
  '#FFFFFF',
  '#FB923C',
  '#A78BFA',
];

function DriverSuitSvg({ driver, soaked }: { driver: Driver; soaked: boolean }) {
  const isKimi = driver.id === 'kimi';
  const suitMain = isKimi ? '#E2E8F0' : '#1E293B';
  const suitTrim = isKimi ? '#00C4B4' : '#E1262D';
  const suitGold = isKimi ? '#0F172A' : '#FACC15';
  const hairColor = isKimi ? '#3B2820' : '#7A5434';

  return (
    <svg viewBox="0 0 180 280" className="w-full h-full select-none" aria-label={driver.fullName}>
      <ellipse cx="90" cy="266" rx="42" ry="8" fill="#000000" opacity="0.4" />
      <rect x="64" y="182" width="22" height="72" rx="8" fill={suitMain} stroke="#0F172A" strokeWidth="2.5" />
      <rect x="94" y="182" width="22" height="72" rx="8" fill={suitMain} stroke="#0F172A" strokeWidth="2.5" />
      <rect x="64" y="196" width="6" height="44" fill={suitTrim} />
      <rect x="110" y="196" width="6" height="44" fill={suitTrim} />
      <ellipse cx="73" cy="256" rx="14" ry="7" fill="#0F172A" />
      <ellipse cx="107" cy="256" rx="14" ry="7" fill="#0F172A" />

      <rect x="54" y="116" width="72" height="78" rx="16" fill={suitMain} stroke="#0F172A" strokeWidth="2.5" />
      <path d="M56 138 H124 V154 H56 Z" fill={suitTrim} />
      <rect x="79" y="116" width="22" height="16" rx="4" fill={suitGold} />
      <text
        x="90"
        y="174"
        textAnchor="middle"
        fill={isKimi ? '#0F172A' : '#FFFFFF'}
        fontSize="18"
        fontWeight="900"
        fontFamily="monospace"
      >
        #{driver.number}
      </text>

      {/* Arms laughing / shielding slightly from champagne */}
      {soaked ? (
        <g>
          <path d="M54 128 L34 106 L46 98 L66 136" fill={suitMain} stroke="#0F172A" strokeWidth="2.4" strokeLinejoin="round" />
          <circle cx="40" cy="100" r="8" fill="#F2CCB0" stroke="#0F172A" strokeWidth="2" />
          <path d="M126 128 L148 106 L136 98 L116 136" fill={suitMain} stroke="#0F172A" strokeWidth="2.4" strokeLinejoin="round" />
          <circle cx="142" cy="100" r="8" fill="#F2CCB0" stroke="#0F172A" strokeWidth="2" />
        </g>
      ) : (
        <g>
          <path d="M54 128 L36 172 L49 179 L66 140" fill={suitMain} stroke="#0F172A" strokeWidth="2.4" strokeLinejoin="round" />
          <circle cx="42" cy="176" r="8" fill="#F2CCB0" stroke="#0F172A" strokeWidth="2" />
          <path d="M126 128 L144 172 L131 179 L114 140" fill={suitMain} stroke="#0F172A" strokeWidth="2.4" strokeLinejoin="round" />
          <circle cx="138" cy="176" r="8" fill="#F2CCB0" stroke="#0F172A" strokeWidth="2" />
        </g>
      )}

      <rect x="81" y="96" width="18" height="22" rx="6" fill="#F2CCB0" stroke="#0F172A" strokeWidth="2" />
      <ellipse cx="90" cy="72" rx="28" ry="30" fill="#F2CCB0" stroke="#0F172A" strokeWidth="2.5" />

      <path d="M62 66 C62 38 118 38 118 66 Z" fill={isKimi ? '#0F172A' : '#1E3A8A'} stroke="#0F172A" strokeWidth="2" />
      <path d="M62 64 H126 Q130 68 122 72 H62 Z" fill={suitTrim} stroke="#0F172A" strokeWidth="1.8" />
      <path d="M60 66 Q58 80 65 82 L67 70 Z" fill={hairColor} />
      <path d="M120 66 Q122 80 115 82 L113 70 Z" fill={hairColor} />

      <circle cx="79" cy="74" r="3.4" fill="#0F172A" />
      <circle cx="101" cy="74" r="3.4" fill="#0F172A" />
      <circle cx="78" cy="72.8" r="1.1" fill="#FFFFFF" />
      <circle cx="100" cy="72.8" r="1.1" fill="#FFFFFF" />
      <path d="M78 85 Q90 98 102 85 Z" fill="#FFFFFF" stroke="#7F1D1D" strokeWidth="2" strokeLinejoin="round" />

      {/* Champagne foam splashes on driver while being sprayed */}
      {soaked && (
        <g fill="#FEF9C3" opacity="0.9">
          <circle cx="68" cy="96" r="5" />
          <circle cx="84" cy="126" r="6" />
          <circle cx="108" cy="110" r="4.5" />
          <circle cx="72" cy="148" r="5.5" />
          <circle cx="96" cy="152" r="4" />
          <circle cx="116" cy="138" r="6" />
        </g>
      )}
    </svg>
  );
}

function WinnerPortraitBadge({ driver }: { driver: Driver }) {
  const [imgError, setImgError] = useState(false);

  if (imgError) {
    return (
      <div
        className="w-12 h-12 sm:w-14 sm:h-14 rounded-full border-2 flex items-center justify-center font-display text-lg font-black text-white shadow-lg bg-[#0F172A]"
        style={{ borderColor: driver.accentHex }}
      >
        #{driver.number}
      </div>
    );
  }

  return (
    <img
      src={driver.imageUrl}
      alt={driver.fullName}
      onError={() => setImgError(true)}
      className="w-12 h-12 sm:w-14 sm:h-14 rounded-full object-cover object-top border-2 shadow-[0_6px_18px_rgba(0,0,0,0.55)]"
      style={{ borderColor: driver.accentHex }}
    />
  );
}

function ChampagneBottleSvg() {
  return (
    <svg viewBox="0 0 60 80" className="w-12 h-16 sm:w-14 sm:h-20 select-none" aria-hidden="true">
      <g transform="translate(26 42) rotate(58)">
        <rect x="-10" y="-26" width="20" height="44" rx="6" fill="#14532D" stroke="#052E16" strokeWidth="2.5" />
        <rect x="-5" y="-42" width="10" height="18" rx="2.5" fill="#166534" stroke="#052E16" strokeWidth="2" />
        <rect x="-8" y="-12" width="16" height="12" fill="#FACC15" />
        <circle cx="0" cy="-44" r="5" fill="#FEF9C3" />
      </g>
    </svg>
  );
}

function CheeringFansBackdrop() {
  return (
    <div
      aria-hidden="true"
      className="pointer-events-none absolute inset-x-0 top-0 h-28 overflow-hidden opacity-60"
    >
      {/* Tiered grandstand rows behind podium */}
      <div className="absolute inset-0 bg-gradient-to-b from-[#0F172A] via-[#1E293B] to-transparent" />
      {Array.from({ length: 3 }, (_, row) => (
        <div
          key={row}
          className="absolute inset-x-2 flex items-end justify-around"
          style={{ top: `${12 + row * 24}px` }}
        >
          {Array.from({ length: 18 }, (_, i) => {
            const color = CROWD_COLORS[(i + row * 5) % CROWD_COLORS.length];
            const flag = (i + row) % 5 === 0;
            return (
              <div key={i} className="flex flex-col items-center">
                {flag && (
                  <span
                    className="w-3 h-2 mb-0.5 rounded-[1px] animate-pulse"
                    style={{ backgroundColor: color, animationDelay: `${(i % 4) * 180}ms` }}
                  />
                )}
                <span
                  className="w-2.5 h-2.5 rounded-full"
                  style={{ backgroundColor: '#F2CCB0' }}
                />
                <span
                  className="w-4 h-3 rounded-t-md -mt-0.5"
                  style={{ backgroundColor: color }}
                />
              </div>
            );
          })}
        </div>
      ))}
    </div>
  );
}

export function F1PodiumOverlay({
  winnerDriver,
  characterConfig,
  playerName,
  trackName,
  isTournament,
  isTournamentChampion,
  tournamentName,
  tournamentRound,
  tournamentTotal,
  finishTimeText,
  onPreviewSelectDriver,
  onReplay,
  onContinue,
}: F1PodiumOverlayProps) {
  const [phase, setPhase] = useState<'SPRAY' | 'FLASH' | 'PHOTO'>('SPRAY');
  const [flashTick, setFlashTick] = useState<number>(0);
  const displayName = playerName.trim() || 'Šampionka';

  useEffect(() => {
    const t1 = window.setTimeout(() => setPhase('FLASH'), 2800);
    const t2 = window.setTimeout(() => setPhase('PHOTO'), 3250);
    const interval = window.setInterval(() => {
      setFlashTick((n) => n + 1);
    }, 220);
    return () => {
      window.clearTimeout(t1);
      window.clearTimeout(t2);
      window.clearInterval(interval);
    };
  }, []);

  const flashPositions = [
    { left: '6%', top: '20%', size: 'w-20 h-20' },
    { left: '14%', top: '44%', size: 'w-16 h-16' },
    { left: '10%', top: '70%', size: 'w-24 h-24' },
    { left: '24%', top: '12%', size: 'w-16 h-16' },
    { left: '36%', top: '26%', size: 'w-14 h-14' },
    { left: '50%', top: '10%', size: 'w-20 h-20' },
    { left: '64%', top: '24%', size: 'w-14 h-14' },
    { left: '76%', top: '12%', size: 'w-18 h-18' },
    { left: '88%', top: '22%', size: 'w-22 h-22' },
    { left: '86%', top: '48%', size: 'w-16 h-16' },
    { left: '92%', top: '72%', size: 'w-24 h-24' },
    { left: '30%', top: '82%', size: 'w-18 h-18' },
    { left: '52%', top: '84%', size: 'w-20 h-20' },
    { left: '72%', top: '82%', size: 'w-18 h-18' },
  ];

  const isShutterBlink = flashTick % 7 === 0 || flashTick % 11 === 0;

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto bg-gradient-to-b from-[#070B18]/98 via-[#0F172A]/98 to-[#111827]/98 backdrop-blur-md flex flex-col items-center justify-center p-4 sm:p-6">
      {/* Main camera shutter flash burst right before the polaroid photo locks in */}
      {phase === 'FLASH' && (
        <div
          aria-hidden="true"
          className="fixed inset-0 z-50 bg-white pointer-events-none transition-opacity duration-300"
        />
      )}

      {/* Subtle rapid paparazzi shutter shimmer pulsing across the whole screen */}
      {phase !== 'FLASH' && isShutterBlink && (
        <div
          aria-hidden="true"
          className="fixed inset-0 z-30 bg-white/18 pointer-events-none transition-opacity duration-100"
        />
      )}

      {/* Dense ambient popping camera flashes with radial starburst flares */}
      <div aria-hidden="true" className="pointer-events-none fixed inset-0 overflow-hidden z-20">
        {flashPositions.map((pos, idx) => {
          const active =
            (idx + flashTick * 3) % 5 === 0 ||
            (idx * 2 + flashTick) % 9 === 0;
          return (
            <div
              key={idx}
              style={{ left: pos.left, top: pos.top }}
              className={`absolute -translate-x-1/2 -translate-y-1/2 transition-all duration-100 ${
                active ? 'opacity-100 scale-125' : 'opacity-0 scale-50'
              }`}
            >
              <span
                className={`block ${pos.size} rounded-full bg-white shadow-[0_0_65px_28px_rgba(255,255,255,0.92)]`}
              />
              {/* Horizontal & vertical lens flare cross */}
              <span className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 w-28 sm:w-40 h-1 bg-white/95 rounded-full blur-[1px]" />
              <span className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 h-28 sm:h-40 w-1 bg-white/95 rounded-full blur-[1px]" />
            </div>
          );
        })}
      </div>

      {/* Subtle podium spotlight glow */}
      <div
        aria-hidden="true"
        className="pointer-events-none fixed top-0 left-1/2 -translate-x-1/2 w-[780px] h-[360px] rounded-full blur-3xl opacity-30"
        style={{ backgroundColor: winnerDriver.accentHex }}
      />

      <div className="relative z-10 w-full max-w-3xl text-center space-y-5">
        <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-[#451A03]/90 border border-[#FACC15] text-xs font-extrabold uppercase tracking-[0.14em] text-[#FDE047]">
          <Trophy className="w-4 h-4 shrink-0" />
          <span>
            {isTournamentChampion
              ? `Šampion · ${tournamentName || 'F1 Turnir'}!`
              : isTournament
                ? `${tournamentName || 'F1 Turnir'} · Trka ${tournamentRound}/${tournamentTotal} · ${trackName}`
                : `Pobeda! ${trackName}`}
          </span>
        </div>

        {onPreviewSelectDriver && (
          <div className="inline-flex items-center gap-1.5 p-1 rounded-xl bg-[#0F172A]/90 border border-[#334155]">
            {DRIVERS.map((drv) => {
              const active = drv.id === winnerDriver.id;
              return (
                <button
                  key={drv.id}
                  type="button"
                  onClick={() => onPreviewSelectDriver(drv.id)}
                  className={`px-3 py-1.5 rounded-lg text-xs font-extrabold transition-colors cursor-pointer ${
                    active ? 'text-[#0F172A] shadow-md' : 'text-[#CBD5E1] hover:text-white'
                  }`}
                  style={active ? { backgroundColor: drv.accentHex } : undefined}
                >
                  {drv.firstName} #{drv.number}
                </button>
              );
            })}
          </div>
        )}

        <h2 className="font-display text-4xl sm:text-6xl font-black text-white leading-none">
          {winnerDriver.fullName} osvaja pehar!
        </h2>

        {/* Main Podium / Photo Stage */}
        <div
          className={`relative rounded-3xl overflow-hidden border-2 p-5 sm:p-8 transition-all duration-500 ${
            phase === 'PHOTO'
              ? 'bg-[#FFFDF7] text-[#111827] border-white shadow-[0_24px_70px_rgba(0,0,0,0.85)] rotate-[-1deg]'
              : 'bg-gradient-to-b from-[#111827] to-[#0A0E17] border-[#FACC15]/50 shadow-[0_24px_70px_rgba(0,0,0,0.75)]'
          }`}
        >
          {/* Cheering fans grandstand backdrop visible behind the podium */}
          <CheeringFansBackdrop />

          {/* Champagne spray stream shooting FROM HER AVATAR toward Kimi/Max */}
          {phase === 'SPRAY' && (
            <div aria-hidden="true" className="pointer-events-none absolute inset-0 overflow-hidden z-20">
              {Array.from({ length: 28 }, (_, i) => (
                <span
                  key={i}
                  style={{
                    left: `${34 + ((i * 5) % 42)}%`,
                    top: `${28 + ((i * 7) % 34)}%`,
                    width: `${6 + (i % 4) * 3}px`,
                    height: `${6 + (i % 4) * 3}px`,
                    animationDelay: `${(i % 7) * 95}ms`,
                  }}
                  className="absolute rounded-full bg-[#FEF9C3]/95 shadow-[0_0_12px_#FACC15] animate-ping"
                />
              ))}
            </div>
          )}

          {/* Scene: Her Avatar spraying champagne + Selected Winner standing on the P1 pedestal with the Trophy */}
          <div className="relative z-10 flex items-end justify-center gap-2 sm:gap-5 pt-16 pb-1">
            {/* Her Avatar — holds champagne bottle & sprays the selected winner during SPRAY */}
            <div
              className={`relative flex flex-col items-center pb-5 sm:pb-6 transition-all duration-500 ${
                phase === 'PHOTO' ? 'translate-x-2' : 'translate-x-0'
              }`}
            >
              <span className="mb-1 px-2.5 py-0.5 rounded-full bg-[#831843] text-white text-[10px] font-bold">
                {displayName}
              </span>
              <div className="relative flex items-end">
                <SimsAvatarSvg
                  config={characterConfig}
                  mood="happy"
                  className="h-36 sm:h-48 w-auto drop-shadow-[0_10px_22px_rgba(0,0,0,0.45)]"
                />
                {phase === 'SPRAY' && (
                  <div className="absolute -right-7 sm:-right-9 bottom-16 sm:bottom-20 drop-shadow-[0_6px_12px_rgba(0,0,0,0.5)]">
                    <ChampagneBottleSvg />
                  </div>
                )}
              </div>
            </div>

            {/* Selected Winner (Kimi or Max) raised directly on P1 step with portrait & Golden Trophy */}
            <div
              className={`flex flex-col items-center transition-all duration-500 ${
                phase === 'PHOTO' ? '-translate-x-1' : 'translate-x-0'
              }`}
            >
              <div className="flex items-end justify-center gap-1.5 sm:gap-2.5">
                <div className="relative flex flex-col items-center">
                  <div className="flex items-center gap-1.5 mb-1">
                    <WinnerPortraitBadge driver={winnerDriver} />
                    <div
                      className="px-2.5 py-1 rounded-lg text-left leading-tight text-[#0F172A] shadow-md"
                      style={{ backgroundColor: winnerDriver.accentHex }}
                    >
                      <div className="text-[10px] font-black uppercase tracking-wider">
                        P1 · #{winnerDriver.number}
                      </div>
                      <div className="text-xs font-black whitespace-nowrap">
                        {winnerDriver.fullName}
                      </div>
                    </div>
                  </div>
                  <div className="h-36 sm:h-48 w-28 sm:w-36">
                    <DriverSuitSvg driver={winnerDriver} soaked={phase === 'SPRAY'} />
                  </div>
                </div>

                {/* Golden Trophy right beside the winner on the P1 block */}
                <div className="flex flex-col items-center mb-3 z-10">
                  <div className="w-12 h-12 sm:w-16 sm:h-16 rounded-full bg-gradient-to-b from-[#FDE047] to-[#D97706] border-4 border-[#FEF9C3] flex items-center justify-center shadow-[0_0_28px_rgba(250,204,21,0.6)]">
                    <Trophy className="w-7 h-7 sm:w-9 sm:h-9 text-[#451A03]" />
                  </div>
                </div>
              </div>

              {/* Raised golden P1 podium block under the selected winner */}
              <div className="w-48 sm:w-64 rounded-t-xl bg-gradient-to-b from-[#FACC15] to-[#CA8A04] border-2 border-[#FEF08A] px-3 py-1.5 flex items-center justify-between text-[#111827] shadow-[0_10px_28px_rgba(250,204,21,0.35)]">
                <span className="font-display text-2xl sm:text-3xl font-black leading-none">
                  1 · P1
                </span>
                <span className="font-mono text-xs sm:text-sm font-black">
                  {finishTimeText}
                </span>
              </div>
              <div className="w-48 sm:w-64 h-6 rounded-b-lg bg-[#1E293B] border-x border-b border-[#FACC15]/50 flex items-center justify-center text-[10px] font-bold uppercase tracking-wider text-[#FDE047]">
                {winnerDriver.teamShortName}
              </div>
            </div>
          </div>

          {/* Caption */}
          {phase === 'PHOTO' ? (
            <div className="relative z-10 pt-3 mt-2 border-t border-black/10 flex flex-wrap items-center justify-between gap-2 text-xs sm:text-sm font-bold text-[#1E293B]">
              <span>
                {displayName} &amp; {winnerDriver.fullName} · {trackName}
              </span>
              <span className="inline-flex items-center gap-1 text-[#B45309]">
                <Camera className="w-4 h-4" />
                Šampionska slika!
              </span>
            </div>
          ) : (
            <p className="relative z-10 text-xs sm:text-sm font-bold text-[#FDE047] mt-2 animate-pulse">
              {displayName} prska {winnerDriver.firstName}a šampanjcem — spremi se za slikanje!
            </p>
          )}
        </div>

        {/* Photoreporters & press flashes below podium (no quotes) */}
        <div className="grid grid-cols-3 gap-2 sm:gap-3 max-w-xl mx-auto">
          {[
            { icon: Camera, label: 'Fotoreporter', offset: 0 },
            { icon: Mic, label: 'TV kamera', offset: 2 },
            { icon: Camera, label: 'Pres zona', offset: 4 },
          ].map((rep, idx) => {
            const Icon = rep.icon;
            const isFlashing = (flashTick + rep.offset) % 3 === 0;
            return (
              <div
                key={idx}
                className={`rounded-xl border p-2.5 flex items-center justify-center gap-2 transition-all duration-100 ${
                  isFlashing
                    ? 'bg-white/95 border-white text-[#0F172A] shadow-[0_0_28px_rgba(255,255,255,0.8)] scale-[1.03]'
                    : 'bg-[#0F172A]/90 border-[#334155] text-[#E2E8F0]'
                }`}
              >
                <span
                  className={`inline-flex items-center justify-center w-7 h-7 rounded-full ${
                    isFlashing ? 'bg-[#0F172A] text-white' : 'bg-[#1E293B] text-[#FDE047]'
                  }`}
                >
                  <Icon className="w-3.5 h-3.5" />
                </span>
                <span className="text-[11px] font-bold tracking-wide">{rep.label}</span>
              </div>
            );
          })}
        </div>

        {/* Buttons */}
        <div className="flex flex-col sm:flex-row gap-3 justify-center pt-1">
          <button
            type="button"
            onClick={onContinue}
            className="inline-flex items-center justify-center gap-2 px-8 py-4 rounded-xl text-base font-black text-[#0F172A] cursor-pointer shadow-xl transition-transform hover:scale-[1.02]"
            style={{ backgroundColor: winnerDriver.accentHex }}
          >
            {isTournament && !isTournamentChampion ? 'Sledeća trka turnira' : 'Pređi na drugu igru'}
            <ArrowRight className="w-5 h-5" />
          </button>
          <button
            type="button"
            onClick={onReplay}
            className="inline-flex items-center justify-center gap-2 px-5 py-3.5 rounded-xl bg-[#1E293B] hover:bg-[#334155] border border-[#475569] text-sm font-bold text-white cursor-pointer"
          >
            <RotateCcw className="w-4 h-4" />
            Vozi opet
          </button>
        </div>
      </div>
    </div>
  );
}
