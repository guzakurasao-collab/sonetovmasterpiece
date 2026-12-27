import { useState } from 'react';
import { ArrowLeft, ArrowRight, Check, Search, Trophy, X } from 'lucide-react';
import { Driver, TRACKS, Track, TrackId } from '../data/gameData';
import { TrackSilhouette } from './TrackSilhouette';

interface TrackSelectProps {
  selectedDriver: Driver;
  selectedTrackId: TrackId | null;
  onSelectTrack: (id: TrackId) => void;
  onStartTournament?: (trackIds: TrackId[], tournamentName: string) => void;
  onBack: () => void;
  onConfirm: () => void;
}

const F1_TOURNAMENT_PRESETS = [
  'FIA Formula 1 World Championship',
  'Grand Prix Masters Series',
  'Formula 1 Golden Cup',
  'European Classic Grand Prix',
];

type TrackFilter = 'sve' | 'klasicna' | 'ulicna' | 'sprint' | 'promenljivo';

function TrackVisual({
  track,
  accentHex,
  isSelected,
}: {
  track: Track;
  accentHex: string;
  isSelected: boolean;
}) {
  const [imgError, setImgError] = useState(false);
  const useBlueprint = !track.imageUrl || imgError;

  if (useBlueprint) {
    const theme = track.blueprintTheme ?? {
      bgFrom: '#161B24',
      bgTo: '#0F131A',
      glow: accentHex,
    };

    return (
      <div
        className="w-full h-full relative flex items-center justify-center overflow-hidden"
        style={{
          backgroundImage: `radial-gradient(circle at 68% 36%, ${theme.glow}2E, transparent 62%), linear-gradient(135deg, ${theme.bgFrom}, ${theme.bgTo})`,
        }}
      >
        {/* Subtle schematic grid lines */}
        <div
          aria-hidden="true"
          className="absolute inset-0 opacity-20"
          style={{
            backgroundImage:
              'linear-gradient(to right, rgba(255,255,255,0.08) 1px, transparent 1px), linear-gradient(to bottom, rgba(255,255,255,0.08) 1px, transparent 1px)',
            backgroundSize: '28px 28px',
          }}
        />
        <TrackSilhouette
          track={track}
          strokeColor={isSelected ? accentHex : '#E8ECF2'}
          className="relative w-44 h-32 transition-transform duration-500 ease-out group-hover:scale-105"
        />
      </div>
    );
  }

  return (
    <img
      src={track.imageUrl}
      alt={`Pogled iz vazduha na stazu ${track.name}`}
      referrerPolicy="no-referrer"
      onError={() => setImgError(true)}
      className="w-full h-full object-cover transition-transform duration-500 ease-out group-hover:scale-[1.035]"
    />
  );
}

export function TrackSelect({
  selectedDriver,
  selectedTrackId,
  onSelectTrack,
  onStartTournament,
  onBack,
  onConfirm,
}: TrackSelectProps) {
  const [filter, setFilter] = useState<TrackFilter>('sve');
  const [query, setQuery] = useState('');
  const [mode, setMode] = useState<'single' | 'tournament'>('single');
  const [tournamentName, setTournamentName] = useState<string>(F1_TOURNAMENT_PRESETS[0]);
  const [tournamentIds, setTournamentIds] = useState<TrackId[]>([
    'melbourne',
    'monaco',
    'spa',
    'monza',
  ]);
  const selectedTrack = TRACKS.find((t) => t.id === selectedTrackId) ?? null;

  function toggleTournamentTrack(id: TrackId) {
    setTournamentIds((prev) => {
      if (prev.includes(id)) return prev.length > 2 ? prev.filter((x) => x !== id) : prev;
      if (prev.length >= 6) return prev;
      return [...prev, id];
    });
  }

  function removeTournamentTrack(id: TrackId) {
    setTournamentIds((prev) => (prev.length > 2 ? prev.filter((x) => x !== id) : prev));
  }

  const filterOptions: { id: TrackFilter; label: string; count: number }[] = [
    { id: 'sve', label: 'Sve staze', count: TRACKS.length },
    {
      id: 'klasicna',
      label: 'Klasične',
      count: TRACKS.filter((t) => t.category === 'klasicna').length,
    },
    {
      id: 'ulicna',
      label: 'Ulične i noćne',
      count: TRACKS.filter((t) => t.category === 'ulicna').length,
    },
    {
      id: 'sprint',
      label: 'Sprint vikend',
      count: TRACKS.filter((t) => t.isSprint).length,
    },
    {
      id: 'promenljivo',
      label: 'Kiša i promenljivo',
      count: TRACKS.filter((t) => t.defaultWeather !== 'suvo').length,
    },
  ];

  const normalizedQuery = query.trim().toLowerCase();
  const visibleTracks = TRACKS.filter((track) => {
    if (filter === 'klasicna' && track.category !== 'klasicna') return false;
    if (filter === 'ulicna' && track.category !== 'ulicna') return false;
    if (filter === 'sprint' && !track.isSprint) return false;
    if (filter === 'promenljivo' && track.defaultWeather === 'suvo') return false;
    if (normalizedQuery) {
      const haystack = `${track.name} ${track.city} ${track.country} ${track.subtitle}`.toLowerCase();
      return haystack.includes(normalizedQuery);
    }
    return true;
  });

  return (
    <section className="screen-enter max-w-7xl mx-auto px-5 sm:px-8 py-8 sm:py-10">
      <div className="flex flex-wrap items-center justify-between gap-4 pb-6 mb-7 border-b border-[#232834]">
        <button
          type="button"
          onClick={onBack}
          className="inline-flex items-center gap-2 text-sm font-medium text-[#A3AAB7] hover:text-[#F4F5F7] transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#00C4B4] rounded-sm"
        >
          <ArrowLeft className="w-4 h-4" />
          Promeni vozača
        </button>

        <div className="flex items-center gap-3 text-sm text-[#D5DAE2]">
          <span className="text-[#9BA3B0]">Izabrani vozač:</span>
          <span className="font-semibold text-[#F4F5F7]">{selectedDriver.fullName}</span>
          <span
            className="font-mono tabular-nums text-xs font-semibold"
            style={{ color: selectedDriver.accentHex }}
          >
            #{selectedDriver.number}
          </span>
        </div>
      </div>

      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-6">
        <div className="max-w-2xl">
          <p className="text-xs font-medium text-[#9BA3B0] mb-2">
            Korak 2 od 2 · Kalendar Formule 1 (24 staze)
          </p>
          <h1
            className="font-display text-4xl sm:text-5xl font-bold tracking-tight text-[#F4F5F7] leading-[1.02]"
            style={{ textWrap: 'balance' }}
          >
            Odaberi bilo koju stazu
          </h1>
          <p className="text-sm sm:text-base text-[#A3AAB7] mt-2.5 leading-relaxed">
            Kompletan kalendar sezone 2026 — poređan redom od Melburna do Abu Dabija.
          </p>
        </div>

        <div className="hidden md:block shrink-0">
          {mode === 'tournament' && onStartTournament ? (
            <button
              type="button"
              onClick={() =>
                onStartTournament(tournamentIds, tournamentName.trim() || F1_TOURNAMENT_PRESETS[0])
              }
              className="inline-flex items-center gap-2.5 px-6 py-3 text-sm font-bold rounded-md text-[#0E1014] cursor-pointer whitespace-nowrap shrink-0"
              style={{ backgroundColor: selectedDriver.accentHex }}
            >
              <Trophy className="w-4 h-4" />
              Pokreni turnir ({tournamentIds.length} staza)
            </button>
          ) : (
            <button
              type="button"
              disabled={!selectedTrack}
              onClick={onConfirm}
              className={`inline-flex items-center gap-2.5 px-6 py-3 text-sm font-semibold rounded-md transition-colors whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-offset-[#0E1014] ${
                selectedTrack
                  ? 'bg-[#F4F5F7] text-[#0E1014] hover:bg-white cursor-pointer focus-visible:ring-[#F4F5F7]'
                  : 'bg-[#1D212B] text-[#646D7E] cursor-not-allowed'
              }`}
            >
              Potvrdi stazu
              <ArrowRight className="w-4 h-4" />
            </button>
          )}
        </div>
      </div>

      {/* Mode Switcher: Single Race vs Tournament */}
      {onStartTournament && (
        <div className="mb-6 rounded-xl bg-[#161920] border border-[#272C38] p-4 space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => setMode('single')}
                className={`px-4 py-2 rounded-lg text-xs font-bold cursor-pointer border ${
                  mode === 'single'
                    ? 'bg-[#F4F5F7] text-[#0E1014] border-[#F4F5F7]'
                    : 'bg-[#0E1014] text-[#9BA3B0] border-[#272C38]'
                }`}
              >
                Pojedinačna trka
              </button>
              <button
                type="button"
                onClick={() => setMode('tournament')}
                className={`inline-flex items-center gap-1.5 px-4 py-2 rounded-lg text-xs font-bold cursor-pointer border ${
                  mode === 'tournament'
                    ? 'text-[#0E1014] border-transparent'
                    : 'bg-[#0E1014] text-[#FACC15] border-[#FACC15]/40'
                }`}
                style={mode === 'tournament' ? { backgroundColor: '#FACC15' } : undefined}
              >
                <Trophy className="w-3.5 h-3.5" />
                F1 Turnir ({tournamentIds.length} staza)
              </button>
            </div>
            {mode === 'tournament' && (
              <span className="text-xs text-[#9BA3B0]">
                Klikći staze ispod da izabereš 2–6 trka šampionata
              </span>
            )}
          </div>

          {mode === 'tournament' && (
            <div className="space-y-3 pt-3 border-t border-[#232834]">
              <div className="flex flex-col md:flex-row md:items-center gap-2.5">
                <label
                  htmlFor="f1-tournament-name"
                  className="text-xs font-bold text-[#FDE68A] shrink-0"
                >
                  Ime turnira:
                </label>
                <input
                  id="f1-tournament-name"
                  type="text"
                  value={tournamentName}
                  onChange={(e) => setTournamentName(e.target.value)}
                  maxLength={50}
                  placeholder="Npr. FIA Formula 1 World Championship"
                  className="flex-1 px-3 py-2 text-sm font-semibold rounded-lg bg-[#0E1014] border border-[#FACC15]/45 text-white focus:outline-none focus:border-[#FACC15]"
                />
              </div>

              <div className="flex flex-wrap gap-1.5">
                {F1_TOURNAMENT_PRESETS.map((preset) => (
                  <button
                    key={preset}
                    type="button"
                    onClick={() => setTournamentName(preset)}
                    className={`px-2.5 py-1 rounded-md text-[11px] font-semibold cursor-pointer border ${
                      tournamentName === preset
                        ? 'bg-[#FACC15]/20 border-[#FACC15] text-[#FEF08A]'
                        : 'bg-[#0E1014] border-[#272C38] text-[#9BA3B0] hover:text-white'
                    }`}
                  >
                    {preset}
                  </button>
                ))}
              </div>

              <div className="flex flex-wrap items-center gap-1.5 text-xs">
                {tournamentIds.map((tid, idx) => {
                  const tr = TRACKS.find((x) => x.id === tid);
                  return (
                    <span
                      key={tid}
                      className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md bg-[#0E1014] border border-[#FACC15]/50 text-[#FDE68A] font-semibold"
                    >
                      {idx + 1}. {tr?.name ?? tid}
                      {tournamentIds.length > 2 && (
                        <button
                          type="button"
                          onClick={() => removeTournamentTrack(tid)}
                          aria-label={`Ukloni ${tr?.name ?? tid}`}
                          className="text-[#94A3B8] hover:text-[#FCA5A5] cursor-pointer"
                        >
                          <X className="w-3 h-3" />
                        </button>
                      )}
                    </span>
                  );
                })}
              </div>
            </div>
          )}
        </div>
      )}

      {/* Filters + Search row */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 mb-7">
        <div className="flex flex-wrap items-center gap-1.5" role="tablist" aria-label="Filter staza">
          {filterOptions.map((option) => {
            const active = filter === option.id;
            return (
              <button
                key={option.id}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => setFilter(option.id)}
                className={`px-3 py-2 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer border focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#00C4B4] ${
                  active
                    ? 'bg-[#F4F5F7] text-[#0E1014] border-[#F4F5F7]'
                    : 'bg-[#161920] text-[#A3AAB7] border-[#272C38] hover:text-[#F4F5F7] hover:border-[#3A4254]'
                }`}
              >
                {option.label}{' '}
                <span className={`font-mono tabular-nums ml-1 ${active ? 'text-[#394150]' : 'text-[#778091]'}`}>
                  {option.count}
                </span>
              </button>
            );
          })}
        </div>

        <div className="relative w-full lg:w-72 shrink-0">
          <Search className="w-4 h-4 text-[#778091] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Pretraži stazu ili državu..."
            aria-label="Pretraži stazu ili državu"
            className="w-full pl-9 pr-9 py-2 text-xs bg-[#161920] border border-[#272C38] focus:border-[#49536A] rounded-md text-[#F4F5F7] placeholder:text-[#778091] focus:outline-none"
          />
          {query && (
            <button
              type="button"
              onClick={() => setQuery('')}
              aria-label="Obriši pretragu"
              className="absolute right-2.5 top-1/2 -translate-y-1/2 text-[#778091] hover:text-[#F4F5F7] cursor-pointer"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          )}
        </div>
      </div>

      {visibleTracks.length === 0 ? (
        <div className="py-16 text-center border border-[#272C38] rounded-xl bg-[#161920]">
          <p className="text-sm text-[#A3AAB7]">Nema staza koje odgovaraju pretrazi &ldquo;{query}&rdquo;.</p>
          <button
            type="button"
            onClick={() => {
              setQuery('');
              setFilter('sve');
            }}
            className="mt-4 px-4 py-2 text-xs font-semibold text-[#F4F5F7] bg-[#1D212B] hover:bg-[#252B38] border border-[#2C3342] rounded-md cursor-pointer"
          >
            Prikaži sve staze
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5 items-stretch">
          {visibleTracks.map((track) => {
            const isSelected =
              mode === 'tournament'
                ? tournamentIds.includes(track.id)
                : selectedTrackId === track.id;
            const roundLabel = String(track.round).padStart(2, '0');
            const hasPhoto = Boolean(track.imageUrl);

            return (
              <article
                key={track.id}
                onClick={() =>
                  mode === 'tournament'
                    ? toggleTournamentTrack(track.id)
                    : onSelectTrack(track.id)
                }
                onKeyDown={(e) => {
                  if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault();
                    if (mode === 'tournament') toggleTournamentTrack(track.id);
                    else onSelectTrack(track.id);
                  }
                }}
                role="button"
                tabIndex={0}
                aria-pressed={isSelected}
                className="group flex flex-col bg-[#161920] rounded-xl overflow-hidden border transition-all duration-200 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-offset-[#0E1014]"
                style={{
                  borderColor: isSelected
                    ? mode === 'tournament'
                      ? '#FACC15'
                      : selectedDriver.accentHex
                    : '#272C38',
                }}
              >
                <div className="relative aspect-[16/9] bg-[#12151B] overflow-hidden">
                  <TrackVisual
                    track={track}
                    accentHex={selectedDriver.accentHex}
                    isSelected={isSelected}
                  />
                  <div
                    aria-hidden="true"
                    className={`absolute inset-0 bg-gradient-to-t ${
                      hasPhoto
                        ? 'from-[#0E1014]/92 via-[#0E1014]/35 to-[#0E1014]/20'
                        : 'from-[#0E1014]/90 via-transparent to-[#0E1014]/25'
                    }`}
                  />

                  <div className="absolute top-3 left-3.5 text-xs font-mono tabular-nums text-[#D5DAE2]">
                    Kolo {roundLabel}
                    {track.isSprint ? ' · Sprint' : ''}
                  </div>

                  {hasPhoto && (
                    <div className="absolute top-2.5 right-3">
                      <TrackSilhouette
                        track={track}
                        strokeColor={isSelected ? selectedDriver.accentHex : '#F4F5F7'}
                        className="w-20 h-14 opacity-95"
                      />
                    </div>
                  )}

                  <div className="absolute bottom-3 left-3.5 right-3.5 flex items-end justify-between gap-2">
                    <div className="min-w-0">
                      <div className="text-xs text-[#D5DAE2] truncate">
                        {track.country} · {track.subtitle}
                      </div>
                      <h2 className="font-display text-2xl font-bold text-white leading-tight truncate">
                        {track.name}
                      </h2>
                    </div>

                    {isSelected && (
                      <span
                        className="inline-flex items-center gap-1 text-xs font-semibold whitespace-nowrap shrink-0"
                        style={{ color: selectedDriver.accentHex }}
                      >
                        <Check className="w-3.5 h-3.5" />
                        Izabrano
                      </span>
                    )}
                  </div>
                </div>

                <div className="p-4 flex flex-col flex-1 justify-between gap-3.5">
                  <div>
                    <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5 text-xs text-[#A3AAB7] mb-2">
                      <span className="font-mono tabular-nums text-[#E6E9EF]">{track.lengthKm}</span>
                      <span aria-hidden="true">·</span>
                      <span className="font-mono tabular-nums text-[#E6E9EF]">{track.corners} krivina</span>
                      <span aria-hidden="true">·</span>
                      <span>{track.profile}</span>
                    </div>
                    <p className="text-xs sm:text-sm text-[#C3C9D4] leading-relaxed">
                      {track.description}
                    </p>
                  </div>

                  <div className="pt-3 border-t border-[#232834] flex items-center justify-between gap-2 text-xs">
                    <span className="text-[#9BA3B0] truncate">{track.weatherLabel}</span>
                    {isSelected ? (
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          onConfirm();
                        }}
                        className="inline-flex items-center gap-1 font-semibold whitespace-nowrap shrink-0 cursor-pointer hover:underline underline-offset-4"
                        style={{ color: selectedDriver.accentHex }}
                      >
                        Na start
                        <ArrowRight className="w-3.5 h-3.5" />
                      </button>
                    ) : (
                      <span className="font-semibold text-[#E6E9EF] whitespace-nowrap shrink-0">
                        Izaberi →
                      </span>
                    )}
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      )}

      <div className="mt-8 flex flex-col sm:flex-row sm:items-center justify-between gap-4 pt-6 border-t border-[#232834]">
        <div className="text-sm text-[#A3AAB7]">
          {mode === 'tournament' ? (
            <>
              Turnir: <span className="font-semibold text-[#FACC15]">{tournamentIds.length} staza</span> (klikni 2–6 staza za šampionat)
            </>
          ) : selectedTrack ? (
            <>
              Izabrana staza:{' '}
              <span className="font-semibold text-[#F4F5F7]">{selectedTrack.name}</span> (Kolo{' '}
              <span className="font-mono tabular-nums">{selectedTrack.round}</span> ·{' '}
              {selectedTrack.country})
            </>
          ) : (
            'Klikni na bilo koju stazu da je izabereš.'
          )}
        </div>
        {mode === 'tournament' && onStartTournament ? (
          <button
            type="button"
            onClick={() =>
              onStartTournament(tournamentIds, tournamentName.trim() || F1_TOURNAMENT_PRESETS[0])
            }
            className="w-full sm:w-auto inline-flex items-center justify-center gap-2.5 px-6 py-3 text-sm font-bold rounded-md text-[#0E1014] cursor-pointer whitespace-nowrap shrink-0"
            style={{ backgroundColor: selectedDriver.accentHex }}
          >
            <Trophy className="w-4 h-4" />
            Pokreni turnir ({tournamentIds.length} staza)
          </button>
        ) : (
          <button
            type="button"
            disabled={!selectedTrack}
            onClick={onConfirm}
            className={`w-full sm:w-auto inline-flex items-center justify-center gap-2.5 px-6 py-3 text-sm font-semibold rounded-md transition-colors whitespace-nowrap shrink-0 ${
              selectedTrack
                ? 'bg-[#F4F5F7] text-[#0E1014] hover:bg-white cursor-pointer'
                : 'bg-[#1D212B] text-[#646D7E] cursor-not-allowed'
            }`}
          >
            Potvrdi stazu
            <ArrowRight className="w-4 h-4" />
          </button>
        )}
      </div>
    </section>
  );
}
