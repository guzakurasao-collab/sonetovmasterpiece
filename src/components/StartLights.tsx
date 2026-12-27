interface StartLightsProps {
  litCount: number; // 0..5
  isLightsOut: boolean;
  showGoFlash: boolean;
}

export function StartLights({ litCount, isLightsOut, showGoFlash }: StartLightsProps) {
  const pods = [0, 1, 2, 3, 4];

  return (
    <div
      className="fixed inset-x-0 top-20 sm:top-24 z-30 flex flex-col items-center pointer-events-none select-none px-4"
      aria-live="polite"
    >
      <div
        className={`transition-all duration-300 ${
          isLightsOut && !showGoFlash ? 'opacity-0 -translate-y-6 scale-95' : 'opacity-100 translate-y-0 scale-100'
        }`}
      >
        {/* Overhead steel gantry beam */}
        <div className="mx-auto w-[86%] h-2.5 bg-gradient-to-b from-[#2A303E] to-[#12151C] rounded-t-sm border-x border-t border-[#3A4152]" />

        {/* Five iconic Formula 1 LED pods */}
        <div className="flex items-center gap-2.5 sm:gap-4 px-4 sm:px-6 py-3.5 sm:py-4 rounded-xl bg-[#0B0D12]/95 border border-[#2C3342] shadow-[0_24px_60px_-10px_rgba(0,0,0,0.92)]">
          {pods.map((podIdx) => {
            const active = !isLightsOut && podIdx < litCount;

            return (
              <div
                key={podIdx}
                className="flex flex-col items-center gap-2 px-2 sm:px-2.5 py-2.5 rounded-lg bg-[#141820] border border-[#242A37]"
              >
                {/* Top pair (dim unlit guide lamps) */}
                <div className="flex items-center gap-1.5">
                  <span className="w-2.5 h-2.5 sm:w-3 sm:h-3 rounded-full bg-[#1F2430] border border-[#2E3545]" />
                  <span className="w-2.5 h-2.5 sm:w-3 sm:h-3 rounded-full bg-[#1F2430] border border-[#2E3545]" />
                </div>

                {/* Main red start light pair */}
                <div className="flex flex-col gap-1.5">
                  {[0, 1].map((lamp) => (
                    <span
                      key={lamp}
                      className={`w-6 h-6 sm:w-8 sm:h-8 rounded-full border transition-all duration-75 ${
                        active
                          ? 'bg-[#FF1E26] border-[#FF7A7F] shadow-[0_0_22px_rgba(255,30,38,0.95),0_0_44px_rgba(255,30,38,0.55),inset_0_2px_6px_rgba(255,210,210,0.85)]'
                          : 'bg-[#211517] border-[#342326]'
                      }`}
                    />
                  ))}
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Caption under the gantry */}
      <div className="mt-4 text-center">
        {!isLightsOut ? (
          <p className="font-display text-xl sm:text-2xl font-bold tracking-[0.14em] text-[#F4F5F7] drop-shadow-[0_2px_10px_rgba(0,0,0,0.9)]">
            {litCount === 0
              ? 'PRIPREMA ZA START'
              : litCount < 5
                ? `SVETLA ${litCount} / 5`
                : 'ČEKAJ GAŠENJE...'}
          </p>
        ) : showGoFlash ? (
          <p className="font-display text-5xl sm:text-6xl font-extrabold tracking-[0.12em] text-[#33D9CB] drop-shadow-[0_0_28px_rgba(0,196,180,0.75)] logo-pop">
            KRENI!
          </p>
        ) : null}
      </div>
    </div>
  );
}
