import { KeyRound, User, Volume2, VolumeX } from 'lucide-react';
import { GameStage } from '../data/gameData';

interface TopBarProps {
  muted: boolean;
  playerName: string;
  playerNumber: string;
  onNavigate: (stage: GameStage) => void;
  onToggleMute: () => void;
  onOpenCreator: () => void;
}

export function TopBar({
  muted,
  playerName,
  playerNumber,
  onNavigate,
  onToggleMute,
  onOpenCreator,
}: TopBarProps) {
  return (
    <header className="w-full border-b border-[#272C38] bg-[#0E1014]/95 backdrop-blur-sm sticky top-0 z-30">
      <div className="max-w-6xl mx-auto px-4 sm:px-8 h-16 grid grid-cols-[1fr_auto_1fr] items-center gap-2 sm:gap-4">
        <div aria-hidden="true" />

        <h1 className="font-display text-lg sm:text-2xl font-bold tracking-wide text-[#F4F5F7] text-center whitespace-nowrap select-none">
          Dizel nas traži
        </h1>

        <div className="flex items-center justify-end gap-2 shrink-0">
          {playerName && (
            <button
              type="button"
              onClick={() => onNavigate('INTRO')}
              title="Promeni ime igrača"
              className="hidden sm:inline-flex items-center gap-1.5 px-2.5 py-1.5 text-xs font-medium text-[#C7CDD8] hover:text-[#F4F5F7] bg-[#161920] hover:bg-[#1D212B] border border-[#272C38] rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer max-w-[160px]"
            >
              <User className="w-3.5 h-3.5 text-[#00C4B4] shrink-0" />
              <span className="truncate">{playerName}</span>
              {playerNumber && (
                <span className="font-mono text-[10px] text-[#8D96A6] shrink-0">
                  #{playerNumber}
                </span>
              )}
            </button>
          )}

          <button
            type="button"
            onClick={onOpenCreator}
            aria-label="Ključić"
            title="Ključić"
            className="inline-flex items-center justify-center p-2 text-[#9BA3B0] hover:text-[#F5B400] bg-[#161920] hover:bg-[#1D212B] border border-[#272C38] rounded-md transition-colors shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#F5B400]"
          >
            <KeyRound className="w-4 h-4" />
          </button>

          <button
            type="button"
            onClick={onToggleMute}
            aria-label={muted ? 'Uključi zvuk' : 'Isključi zvuk'}
            className="inline-flex items-center gap-1.5 px-2.5 sm:px-3 py-2 text-xs font-medium text-[#D5DAE2] bg-[#161920] hover:bg-[#1D212B] border border-[#272C38] rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#00C4B4]"
          >
            {muted ? <VolumeX className="w-4 h-4 text-[#9BA3B0]" /> : <Volume2 className="w-4 h-4 text-[#F4F5F7]" />}
            <span className="hidden sm:inline">{muted ? 'Zvuk isklj.' : 'Zvuk uklj.'}</span>
          </button>
        </div>
      </div>
    </header>
  );
}
