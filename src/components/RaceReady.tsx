import { useState } from 'react';
import { ArrowLeft, Flag, RotateCcw } from 'lucide-react';
import {
  DIFFICULTY_OPTIONS,
  Driver,
  LAP_OPTIONS,
  RaceDifficulty,
  Track,
  WEATHER_OPTIONS,
  WeatherCondition,
} from '../data/gameData';
import { TrackSilhouette } from './TrackSilhouette';

interface RaceReadyProps {
  selectedDriver: Driver;
  selectedTrack: Track;
  laps: number;
  weather: WeatherCondition;
  difficulty: RaceDifficulty;
  onChangeLaps: (laps: number) => void;
  onChangeWeather: (weather: WeatherCondition) => void;
  onChangeDifficulty: (difficulty: RaceDifficulty) => void;
  onEditDriver: () => void;
  onEditTrack: () => void;
  onResetAll: () => void;
  onStartRace: () => void;
}

function AvatarThumb({ driver }: { driver: Driver }) {
  const [imgError, setImgError] = useState(false);

  if (imgError) {
    return (
      <div
        className="w-full h-full flex items-center justify-center bg-[#1A1E27] font-display text-2xl font-bold text-white"
        style={{
          backgroundImage: `radial-gradient(circle at 50% 40%, ${driver.accentHex}30, transparent 70%)`,
        }}
      >
        #{driver.number}
      </div>
    );
  }

  return (
    <img
      src={driver.imageUrl}
      alt={driver.fullName}
      referrerPolicy="no-referrer"
      onError={() => setImgError(true)}
      className="w-full h-full object-cover object-top"
    />
  );
}

export function RaceReady({
  selectedDriver,
  selectedTrack,
  laps,
  weather,
  difficulty,
  onChangeLaps,
  onChangeWeather,
  onChangeDifficulty,
  onEditDriver,
  onEditTrack,
  onResetAll,
  onStartRace,
}: RaceReadyProps) {
  const [bannerError, setBannerError] = useState(false);

  return (
    <section className="screen-enter max-w-6xl mx-auto px-5 sm:px-8 py-8 sm:py-12">
      <div className="flex flex-wrap items-center justify-between gap-4 pb-6 mb-7 border-b border-[#232834]">
        <button
          type="button"
          onClick={onEditTrack}
          className="inline-flex items-center gap-2 text-sm font-medium text-[#A3AAB7] hover:text-[#F4F5F7] transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#00C4B4] rounded-sm"
        >
          <ArrowLeft className="w-4 h-4" />
          Promeni stazu
        </button>

        <button
          type="button"
          onClick={onResetAll}
          className="inline-flex items-center gap-2 text-xs font-medium text-[#9BA3B0] hover:text-[#F4F5F7] transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#00C4B4] rounded-sm"
        >
          <RotateCcw className="w-3.5 h-3.5" />
          Počni ispočetka
        </button>
      </div>

      <div className="relative rounded-xl overflow-hidden border border-[#272C38] bg-[#161920] mb-8">
        <div className="relative h-60 sm:h-72 overflow-hidden bg-[#12151B]">
          {selectedTrack.imageUrl && !bannerError ? (
            <img
              src={selectedTrack.imageUrl}
              alt={`Staza ${selectedTrack.name}`}
              referrerPolicy="no-referrer"
              onError={() => setBannerError(true)}
              className="w-full h-full object-cover"
            />
          ) : (
            <div
              className="w-full h-full relative"
              style={{
                backgroundImage: `radial-gradient(circle at 72% 40%, ${
                  selectedTrack.blueprintTheme?.glow ?? selectedDriver.accentHex
                }30, transparent 62%), linear-gradient(135deg, ${
                  selectedTrack.blueprintTheme?.bgFrom ?? '#161B24'
                }, ${selectedTrack.blueprintTheme?.bgTo ?? '#0E1014'})`,
              }}
            >
              <div
                aria-hidden="true"
                className="absolute inset-0 opacity-20"
                style={{
                  backgroundImage:
                    'linear-gradient(to right, rgba(255,255,255,0.08) 1px, transparent 1px), linear-gradient(to bottom, rgba(255,255,255,0.08) 1px, transparent 1px)',
                  backgroundSize: '32px 32px',
                }}
              />
            </div>
          )}
          <div
            aria-hidden="true"
            className="absolute inset-0 bg-gradient-to-t from-[#0E1014] via-[#0E1014]/55 to-[#0E1014]/25"
          />

          <div className="absolute inset-x-6 bottom-6 flex flex-col sm:flex-row sm:items-end justify-between gap-4">
            <div>
              <p className="text-xs font-medium text-[#C7CDD8] mb-1">
                Kolo{' '}
                <span className="font-mono tabular-nums">
                  {String(selectedTrack.round).padStart(2, '0')}
                </span>
                {selectedTrack.isSprint ? ' · Sprint' : ''} · {selectedTrack.country}
              </p>
              <h1 className="font-display text-4xl sm:text-5xl font-bold text-white leading-none">
                {selectedTrack.name}
              </h1>
              <p className="text-xs sm:text-sm text-[#D5DAE2] mt-2">
                <span className="font-mono tabular-nums">{selectedTrack.lengthKm}</span>
                {' · '}
                <span className="font-mono tabular-nums">{selectedTrack.corners} krivina</span>
                {' · '}
                <span>{selectedTrack.profile}</span>
              </p>
            </div>

            <TrackSilhouette
              track={selectedTrack}
              strokeColor={selectedDriver.accentHex}
              className="w-36 h-24 shrink-0 hidden sm:block"
            />
          </div>
        </div>

        <div className="p-6 sm:p-8 border-t border-[#232834]">
          <div className="grid grid-cols-1 md:grid-cols-[1fr_auto_1fr] gap-6 items-center">
            <div className="flex items-center gap-4">
              <div
                className="w-20 h-24 rounded-lg overflow-hidden border shrink-0 bg-[#12151B]"
                style={{ borderColor: selectedDriver.accentHex }}
              >
                <AvatarThumb driver={selectedDriver} />
              </div>
              <div className="min-w-0">
                <div className="text-xs font-semibold" style={{ color: selectedDriver.accentHex }}>
                  Tvoj vozač · #{selectedDriver.number}
                </div>
                <div className="font-display text-2xl sm:text-3xl font-bold text-[#F4F5F7] leading-tight truncate">
                  {selectedDriver.fullName}
                </div>
                <div className="text-xs text-[#9BA3B0] mt-1">{selectedDriver.drivingStyle}</div>
                <button
                  type="button"
                  onClick={onEditDriver}
                  className="text-xs text-[#C7CDD8] hover:text-white underline underline-offset-4 mt-2 cursor-pointer"
                >
                  Promeni vozača
                </button>
              </div>
            </div>

            <div className="font-display text-3xl font-bold text-[#646D7E] text-center select-none">
              VS
            </div>

            <div className="flex items-center gap-4 md:flex-row-reverse md:text-right">
              <div className="w-20 h-24 rounded-lg overflow-hidden border border-[#334155] shrink-0 bg-gradient-to-br from-[#1E293B] to-[#0F172A] flex flex-col items-center justify-center p-2">
                <span className="font-display text-4xl font-black text-[#FACC15] leading-none">9</span>
                <span className="text-[10px] font-bold text-[#CBD5E1] uppercase mt-1">Rivala</span>
              </div>
              <div className="min-w-0">
                <div className="text-xs font-semibold text-[#FACC15]">
                  F1 Grid · 10 bolida
                </div>
                <div className="font-display text-2xl sm:text-3xl font-bold text-[#F4F5F7] leading-tight">
                  Ostali F1 vozači
                </div>
                <div className="text-xs text-[#9BA3B0] mt-1">
                  Leclerc, Norris, Hamilton, Piastri, Russell, Sainz, Alonso, Tsunoda i ostali
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 items-stretch">
        <div className="bg-[#161920] border border-[#272C38] rounded-xl p-6 space-y-6">
          <div>
            <h2 className="text-sm font-semibold text-[#F4F5F7] mb-3">Broj krugova</h2>
            <div className="grid grid-cols-3 gap-2.5">
              {LAP_OPTIONS.map((option) => {
                const active = laps === option;
                return (
                  <button
                    key={option}
                    type="button"
                    onClick={() => onChangeLaps(option)}
                    className={`py-2.5 px-3 rounded-md text-sm font-semibold transition-colors cursor-pointer whitespace-nowrap border ${
                      active
                        ? 'text-[#0E1014] border-transparent'
                        : 'bg-[#1D212B] text-[#D5DAE2] border-[#2C3342] hover:bg-[#252B38]'
                    }`}
                    style={
                      active ? { backgroundColor: selectedDriver.accentHex } : undefined
                    }
                  >
                    <span className="font-mono tabular-nums">{option}</span> krugova
                  </button>
                );
              })}
            </div>
          </div>

          <div className="pt-5 border-t border-[#232834]">
            <h2 className="text-sm font-semibold text-[#F4F5F7] mb-3">Vremenski uslovi</h2>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
              {WEATHER_OPTIONS.map((item) => {
                const active = weather === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => onChangeWeather(item.id)}
                    className={`py-2.5 px-3 rounded-md text-left transition-colors cursor-pointer border ${
                      active
                        ? 'bg-[#1D212B] text-[#F4F5F7]'
                        : 'bg-[#14171E] text-[#A3AAB7] border-[#272C38] hover:text-[#F4F5F7] hover:border-[#3A4254]'
                    }`}
                    style={
                      active ? { borderColor: selectedDriver.accentHex } : undefined
                    }
                  >
                    <div className="text-sm font-semibold whitespace-nowrap">{item.label}</div>
                    <div className="text-xs text-[#9BA3B0] mt-0.5">{item.note}</div>
                  </button>
                );
              })}
            </div>
          </div>
          <div className="pt-5 border-t border-[#232834]">
            <h2 className="text-sm font-semibold text-[#F4F5F7] mb-3">Nivo težine</h2>
            <div className="grid grid-cols-2 gap-2.5">
              {DIFFICULTY_OPTIONS.map((item) => {
                const active = difficulty === item.id;
                const isUltra = item.id === 'ultra_hard';
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => onChangeDifficulty(item.id)}
                    className={`py-2.5 px-3 rounded-md text-left transition-all cursor-pointer border ${
                      active
                        ? isUltra
                          ? 'bg-[#450A0A] text-white border-[#EF4444] shadow-[0_0_20px_rgba(239,68,68,0.45)]'
                          : 'bg-[#1D212B] text-[#F4F5F7]'
                        : isUltra
                          ? 'bg-[#1A0D10] text-[#FCA5A5] border-[#7F1D1D]/70 hover:border-[#EF4444]'
                          : 'bg-[#14171E] text-[#A3AAB7] border-[#272C38] hover:text-[#F4F5F7] hover:border-[#3A4254]'
                    }`}
                    style={
                      active && !isUltra ? { borderColor: selectedDriver.accentHex } : undefined
                    }
                  >
                    <div
                      className={`text-sm font-extrabold whitespace-nowrap ${
                        isUltra ? 'text-[#FF4D58] tracking-wide' : ''
                      }`}
                    >
                      {item.label}
                    </div>
                    <div className="text-[11px] text-[#9BA3B0] mt-0.5 leading-snug">{item.note}</div>
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        <div className="bg-[#161920] border border-[#272C38] rounded-xl p-6 flex flex-col justify-between gap-6">
          <div>
            <p className="text-xs font-medium text-[#9BA3B0] mb-2">Startna linija spremna</p>
            <h2 className="font-display text-3xl font-bold text-[#F4F5F7] leading-tight">
              Pet crvenih svetala i krećemo
            </h2>
            <p className="text-sm text-[#C3C9D4] leading-relaxed mt-3">
              Trka <strong className="text-[#F4F5F7]">{selectedDriver.fullName}</strong> protiv{' '}
              <strong className="text-[#F4F5F7]">ostalih F1 vozača</strong> na stazi{' '}
              <strong className="text-[#F4F5F7]">{selectedTrack.name}</strong> ({laps} krugova).
            </p>
            <p className="text-xs text-[#9BA3B0] leading-relaxed mt-3">
              Kontrole: <strong className="text-[#D5DAE2]">↑ / W</strong> gas ·{' '}
              <strong className="text-[#D5DAE2]">← / →</strong> skretanje ·{' '}
              <strong className="text-[#D5DAE2]">A / D</strong> niža / viša brzina (1–6) ·{' '}
              <strong className="text-[#D5DAE2]">Space</strong> kočnica ·{' '}
              <strong className="text-[#D5DAE2]">Shift</strong> boost (pazi u krivini!) ·{' '}
              <strong className="text-[#D5DAE2]">P</strong> pauza.
            </p>
            <p className="text-[11px] text-[#FCA5A5] font-medium mt-2">
              Imaš max 3 srca — posle 3 sudara sledi diskvalifikacija!
            </p>
          </div>

          <div className="space-y-3 pt-4 border-t border-[#232834]">
            <button
              type="button"
              onClick={onStartRace}
              className="w-full inline-flex items-center justify-center gap-2.5 py-3.5 px-6 rounded-md font-display text-2xl font-bold tracking-wider text-[#0E1014] transition-transform hover:scale-[1.01] active:scale-[0.99] cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-offset-[#161920]"
              style={{ backgroundColor: selectedDriver.accentHex }}
            >
              <Flag className="w-5 h-5" />
              KRENI TRKU
            </button>

            <div className="flex flex-wrap items-center gap-2.5">
              <button
                type="button"
                onClick={onEditDriver}
                className="flex-1 py-2 px-4 text-xs font-medium text-[#E6E9EF] bg-[#1D212B] hover:bg-[#252B38] border border-[#2C3342] rounded-md transition-colors whitespace-nowrap cursor-pointer"
              >
                Promeni vozača
              </button>
              <button
                type="button"
                onClick={onEditTrack}
                className="flex-1 py-2 px-4 text-xs font-medium text-[#E6E9EF] bg-[#1D212B] hover:bg-[#252B38] border border-[#2C3342] rounded-md transition-colors whitespace-nowrap cursor-pointer"
              >
                Promeni stazu
              </button>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
