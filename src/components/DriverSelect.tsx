import { useEffect, useRef, useState } from 'react';
import { ArrowRight, Check, Flag } from 'lucide-react';
import { DRIVERS, Driver, DriverId } from '../data/gameData';
import { TeamLogo } from './TeamLogo';

interface DriverSelectProps {
  selectedDriverId: DriverId | null;
  onSelectDriver: (id: DriverId) => void;
  onContinue: () => void;
}

type HoverPhase = 'idle' | 'logo' | 'car';

interface StatRowProps {
  label: string;
  value: number;
  accentHex: string;
}

function StatRow({ label, value, accentHex }: StatRowProps) {
  return (
    <div className="space-y-1.5">
      <div className="flex items-center justify-between text-xs">
        <span className="text-[#9BA3B0]">{label}</span>
        <span className="font-mono tabular-nums font-medium text-[#F4F5F7]">{value}</span>
      </div>
      <div className="h-1.5 w-full bg-[#242936] rounded-full overflow-hidden">
        <div
          className="h-full rounded-full transition-transform duration-300 origin-left"
          style={{
            backgroundColor: accentHex,
            transform: `scaleX(${value / 100})`,
          }}
        />
      </div>
    </div>
  );
}

function DriverPortrait({ driver }: { driver: Driver }) {
  const [imgError, setImgError] = useState(false);

  if (imgError) {
    return (
      <div
        className="w-full h-full flex flex-col items-center justify-center bg-[#1A1E27] p-6 text-center"
        style={{
          backgroundImage: `radial-gradient(circle at 50% 35%, ${driver.accentHex}24, transparent 70%)`,
        }}
      >
        <Flag className="w-10 h-10 mb-3 text-[#9BA3B0]" />
        <span className="font-display text-4xl font-bold text-[#F4F5F7]">#{driver.number}</span>
        <span className="text-sm text-[#9BA3B0] mt-1">{driver.fullName}</span>
      </div>
    );
  }

  return (
    <img
      src={driver.imageUrl}
      alt={`Portret vozača ${driver.fullName}`}
      referrerPolicy="no-referrer"
      onError={() => setImgError(true)}
      className="w-full h-full object-cover object-top"
    />
  );
}

function DriverCarPreview({ driver, isVisible }: { driver: Driver; isVisible: boolean }) {
  const [carError, setCarError] = useState(false);

  if (carError) {
    return (
      <div className="w-full h-full flex flex-col items-center justify-center bg-[#11141B] text-center p-6">
        <span className="font-display text-4xl font-bold" style={{ color: driver.accentHex }}>
          #{driver.number}
        </span>
        <span className="font-display text-2xl font-bold text-white mt-1">{driver.teamName}</span>
      </div>
    );
  }

  return (
    <img
      src={driver.carImageUrl}
      alt={`Formula 1 bolid ${driver.teamName} broj ${driver.number}`}
      referrerPolicy="no-referrer"
      onError={() => setCarError(true)}
      className={`w-full h-full object-cover object-center transition-transform duration-700 ease-out ${
        isVisible ? 'scale-100' : 'scale-108'
      }`}
    />
  );
}

export function DriverSelect({
  selectedDriverId,
  onSelectDriver,
  onContinue,
}: DriverSelectProps) {
  const selectedDriver = DRIVERS.find((d) => d.id === selectedDriverId) ?? null;
  const [hoveredDriverId, setHoveredDriverId] = useState<DriverId | null>(null);
  const [hoverPhase, setHoverPhase] = useState<HoverPhase>('idle');
  const timerRef = useRef<number | null>(null);

  function clearHoverTimer() {
    if (timerRef.current !== null) {
      window.clearTimeout(timerRef.current);
      timerRef.current = null;
    }
  }

  function handleMouseEnter(id: DriverId) {
    clearHoverTimer();
    setHoveredDriverId(id);
    setHoverPhase('logo');
    timerRef.current = window.setTimeout(() => {
      setHoverPhase('car');
      timerRef.current = null;
    }, 760);
  }

  function handleMouseLeave() {
    clearHoverTimer();
    setHoveredDriverId(null);
    setHoverPhase('idle');
  }

  useEffect(() => {
    return () => clearHoverTimer();
  }, []);

  return (
    <section className="screen-enter max-w-6xl mx-auto px-5 sm:px-8 py-8 sm:py-12">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-8 sm:mb-10">
        <div className="max-w-2xl">
          <p className="text-xs font-medium text-[#9BA3B0] mb-2">
            Korak 1 od 2 · Izbor vozača
          </p>
          <h1
            className="font-display text-4xl sm:text-5xl font-bold tracking-tight text-[#F4F5F7] leading-[1.02]"
            style={{ textWrap: 'balance' }}
          >
            Izaberi svog vozača
          </h1>
          <p className="text-sm sm:text-base text-[#A3AAB7] mt-2.5 leading-relaxed">
            Pređi mišem preko kartice da prvo vidiš timski logo, a zatim izgled bolida. Na stazi se trkaš protiv ostalih F1 vozača.
          </p>
        </div>

        <div className="hidden md:block shrink-0">
          <button
            type="button"
            disabled={!selectedDriver}
            onClick={onContinue}
            className={`inline-flex items-center gap-2.5 px-6 py-3 text-sm font-semibold rounded-md transition-colors whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-offset-[#0E1014] ${
              selectedDriver
                ? 'bg-[#F4F5F7] text-[#0E1014] hover:bg-white cursor-pointer focus-visible:ring-[#F4F5F7]'
                : 'bg-[#1D212B] text-[#646D7E] cursor-not-allowed'
            }`}
          >
            Izaberi stazu
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 items-stretch">
        {DRIVERS.map((driver) => {
          const isSelected = selectedDriverId === driver.id;
          const isHovered = hoveredDriverId === driver.id;
          const showLogo = isHovered && hoverPhase === 'logo';
          const showCar = isHovered && hoverPhase === 'car';

          return (
            <article
              key={driver.id}
              onClick={() => onSelectDriver(driver.id)}
              onMouseEnter={() => handleMouseEnter(driver.id)}
              onMouseLeave={handleMouseLeave}
              onKeyDown={(e) => {
                if (e.key === 'Enter' || e.key === ' ') {
                  e.preventDefault();
                  onSelectDriver(driver.id);
                }
              }}
              role="button"
              tabIndex={0}
              aria-pressed={isSelected}
              className={`relative group flex flex-col sm:flex-row bg-[#161920] rounded-xl overflow-hidden border transition-all duration-200 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-offset-[#0E1014] ${
                isSelected
                  ? 'shadow-[0_14px_36px_-18px_rgba(0,0,0,0.85)]'
                  : 'border-[#272C38] hover:border-[#3A4254]'
              }`}
              style={{
                borderColor: isSelected || isHovered ? driver.accentHex : undefined,
              }}
            >
              {/* Normal card view */}
              <div className="relative w-full sm:w-[46%] aspect-[3/4] sm:aspect-auto sm:min-h-[400px] bg-[#12151B] overflow-hidden shrink-0">
                <DriverPortrait driver={driver} />
                <div
                  aria-hidden="true"
                  className="absolute inset-0 bg-gradient-to-t from-[#0E1014]/92 via-[#0E1014]/15 to-transparent"
                />
                <div className="absolute bottom-4 left-4 right-4 flex items-end justify-between">
                  <div>
                    <div className="text-xs text-[#C7CDD8]">{driver.country}</div>
                    <div className="font-display text-3xl font-bold text-white leading-none mt-0.5">
                      {driver.lastName}
                    </div>
                  </div>
                  <div className="text-right">
                    <span
                      className="font-display text-4xl font-extrabold tabular-nums leading-none"
                      style={{ color: driver.accentHex }}
                    >
                      #{driver.number}
                    </span>
                  </div>
                </div>
              </div>

              <div className="flex-1 p-5 sm:p-6 flex flex-col justify-between gap-5">
                <div>
                  <div className="flex items-center justify-between gap-2 mb-3">
                    <span className="text-xs text-[#9BA3B0]">{driver.teamShortName} · #{driver.number}</span>
                    {isSelected && (
                      <span
                        className={`inline-flex items-center gap-1 text-xs font-semibold ${driver.accentText}`}
                      >
                        <Check className="w-3.5 h-3.5" />
                        Izabrano
                      </span>
                    )}
                  </div>

                  <h2 className="font-display text-3xl font-bold text-[#F4F5F7] tracking-tight leading-none">
                    {driver.fullName}
                  </h2>
                  <p className="text-xs text-[#A3AAB7] mt-2">{driver.drivingStyle}</p>
                  <p className="text-sm text-[#C3C9D4] leading-relaxed mt-3.5">
                    {driver.description}
                  </p>
                </div>

                <div className="space-y-3 pt-4 border-t border-[#232834]">
                  <StatRow label="Maksimalna brzina" value={driver.stats.topSpeed} accentHex={driver.accentHex} />
                  <StatRow label="Ubrzanje" value={driver.stats.acceleration} accentHex={driver.accentHex} />
                  <StatRow label="Upravljivost" value={driver.stats.handling} accentHex={driver.accentHex} />
                  <StatRow label="Agresivnost" value={driver.stats.aggression} accentHex={driver.accentHex} />
                </div>

                <div className="pt-1">
                  <div
                    className={`w-full py-2.5 px-4 rounded-md text-sm font-semibold text-center transition-colors ${
                      isSelected
                        ? 'text-[#0E1014]'
                        : 'bg-[#1D212B] text-[#E6E9EF]'
                    }`}
                    style={
                      isSelected ? { backgroundColor: driver.accentHex } : undefined
                    }
                  >
                    {isSelected
                      ? `Izabran vozač · ${driver.firstName}`
                      : driver.id === 'kimi'
                        ? 'Izaberi Kimija'
                        : 'Izaberi Maxa'}
                  </div>
                </div>
              </div>

              {/* Hover Reveal Overlay: Stage 1 Team Logo -> Stage 2 Formula 1 Car */}
              <div
                aria-hidden={!isHovered}
                className={`absolute inset-0 z-20 pointer-events-none transition-opacity duration-200 bg-[#0B0D12] ${
                  isHovered ? 'opacity-100' : 'opacity-0'
                }`}
              >
                {/* Preloaded F1 Car image layer (Stage 2) */}
                <div
                  className={`absolute inset-0 transition-opacity duration-300 ${
                    showCar ? 'opacity-100' : 'opacity-0'
                  }`}
                >
                  <DriverCarPreview driver={driver} isVisible={showCar} />
                  {/* Edge vignette so the F1 car stands out cleanly inside the dark garage */}
                  <div
                    aria-hidden="true"
                    className="absolute inset-0"
                    style={{
                      background:
                        'radial-gradient(ellipse at center, transparent 42%, rgba(11,13,18,0.82) 100%)',
                    }}
                  />
                  <div
                    aria-hidden="true"
                    className="absolute inset-0 bg-gradient-to-t from-[#0B0D12]/95 via-[#0B0D12]/25 to-[#0B0D12]/40"
                  />

                  <div className="absolute top-4 left-5 right-5 flex items-center justify-between">
                    <span className="text-xs font-medium text-[#D5DAE2]">
                      {driver.teamName}
                    </span>
                    {isSelected && (
                      <span
                        className="inline-flex items-center gap-1 text-xs font-semibold"
                        style={{ color: driver.accentHex }}
                      >
                        <Check className="w-3.5 h-3.5" />
                        Izabrano
                      </span>
                    )}
                  </div>

                  <div className="absolute bottom-5 left-5 right-5 flex items-end justify-between gap-4">
                    <div>
                      <div className="text-xs text-[#C7CDD8] mb-0.5">
                        {driver.carName} · {driver.numberNote}
                      </div>
                      <div className="font-display text-3xl sm:text-4xl font-bold text-white leading-none">
                        {driver.fullName}
                      </div>
                    </div>

                    <div className="text-right shrink-0">
                      <div
                        className="font-display text-5xl sm:text-6xl font-extrabold tabular-nums leading-none"
                        style={{ color: driver.accentHex }}
                      >
                        #{driver.number}
                      </div>
                    </div>
                  </div>
                </div>

                {/* Team Logo layer (Stage 1) */}
                <div
                  className={`absolute inset-0 flex flex-col items-center justify-center p-8 transition-all duration-250 bg-[#0B0D12] ${
                    showLogo
                      ? 'opacity-100 scale-100'
                      : 'opacity-0 scale-105'
                  }`}
                >
                  {showLogo && (
                    <div className="logo-pop flex flex-col items-center gap-6">
                      <TeamLogo driverId={driver.id} />
                      <div className="w-40 h-[2px] bg-[#232834] rounded-full overflow-hidden">
                        <div
                          className="h-full logo-sweep"
                          style={{ backgroundColor: driver.accentHex }}
                        />
                      </div>
                    </div>
                  )}
                </div>
              </div>
            </article>
          );
        })}
      </div>

      <div className="mt-7 md:hidden">
        <button
          type="button"
          disabled={!selectedDriver}
          onClick={onContinue}
          className={`w-full inline-flex items-center justify-center gap-2.5 px-6 py-3.5 text-sm font-semibold rounded-md transition-colors ${
            selectedDriver
              ? 'bg-[#F4F5F7] text-[#0E1014] hover:bg-white cursor-pointer'
              : 'bg-[#1D212B] text-[#646D7E] cursor-not-allowed'
          }`}
        >
          Izaberi stazu
          <ArrowRight className="w-4 h-4" />
        </button>
      </div>
    </section>
  );
}
