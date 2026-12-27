import { FormEvent, ReactNode, useState } from 'react';
import { Eye, EyeOff, Lock, ArrowRight } from 'lucide-react';

const ACCESS_SESSION_KEY = 'dizel_private_access_v1';
const PASSWORD_SHA256_HEX =
  '64b95e25cbd991eb841fd353c4fc195cf21b7239708911b49551e7ca1cd4140b';

async function sha256Hex(value: string): Promise<string> {
  const bytes = new TextEncoder().encode(value);
  const hashBuffer = await window.crypto.subtle.digest('SHA-256', bytes);
  return Array.from(new Uint8Array(hashBuffer))
    .map((b) => b.toString(16).padStart(2, '0'))
    .join('');
}

function readUnlockedFromSession(): boolean {
  try {
    return window.sessionStorage.getItem(ACCESS_SESSION_KEY) === '1';
  } catch {
    return false;
  }
}

function saveUnlockedToSession(): void {
  try {
    window.sessionStorage.setItem(ACCESS_SESSION_KEY, '1');
  } catch {
    // Ignore storage errors
  }
}

interface AccessPasswordGateProps {
  children: ReactNode;
}

export function AccessPasswordGate({ children }: AccessPasswordGateProps) {
  const [unlocked, setUnlocked] = useState<boolean>(() => readUnlockedFromSession());
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');
  const [checking, setChecking] = useState(false);
  const [shakeKey, setShakeKey] = useState(0);

  if (unlocked) {
    return <>{children}</>;
  }

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    const cleaned = password.trim();
    if (!cleaned) {
      setError('Unesi šifru.');
      setShakeKey((k) => k + 1);
      return;
    }

    setChecking(true);
    setError('');

    try {
      if (!window.crypto?.subtle) {
        setError('Pregledač ne podržava bezbednu proveru šifre.');
        setShakeKey((k) => k + 1);
        return;
      }
      const digest = await sha256Hex(cleaned);
      if (digest === PASSWORD_SHA256_HEX) {
        saveUnlockedToSession();
        setUnlocked(true);
        return;
      }
      setError('Netačna šifra. Pokušaj ponovo.');
      setPassword('');
      setShakeKey((k) => k + 1);
    } catch {
      setError('Došlo je do greške pri proveri. Pokušaj ponovo.');
      setShakeKey((k) => k + 1);
    } finally {
      setChecking(false);
    }
  }

  return (
    <div className="fixed inset-0 z-[9999] min-h-screen w-screen bg-[#06070B] text-white flex items-center justify-center p-5 overflow-hidden select-none">
      {/* Subtle ambient glow */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_50%_40%,rgba(244,63,94,0.12)_0%,rgba(99,102,241,0.08)_38%,transparent_72%)]"
      />

      <form
        key={shakeKey}
        onSubmit={handleSubmit}
        autoComplete="off"
        className={`relative w-full max-w-sm rounded-3xl bg-[#0F1219]/90 backdrop-blur-xl border border-white/12 p-7 sm:p-8 shadow-[0_28px_80px_rgba(0,0,0,0.85)] flex flex-col items-center text-center gap-5 ${
          error ? 'shop-shake' : ''
        }`}
      >
        <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-[#F43F5E]/25 to-[#F59E0B]/20 border border-white/15 flex items-center justify-center shadow-[0_8px_24px_rgba(244,63,94,0.22)]">
          <Lock className="w-6 h-6 text-[#FDA4AF]" />
        </div>

        <div className="space-y-1.5">
          <h1 className="text-xl sm:text-2xl font-black tracking-tight text-white">
            Privatni pristup
          </h1>
          <p className="text-xs sm:text-sm text-white/60 font-medium">
            Unesi šifru da bi nastavio/la dalje.
          </p>
        </div>

        <div className="w-full space-y-2.5">
          <div className="relative w-full">
            <input
              type={showPassword ? 'text' : 'password'}
              value={password}
              onChange={(e) => {
                setPassword(e.target.value);
                if (error) setError('');
              }}
              placeholder="Unesi šifru..."
              autoFocus
              autoCapitalize="none"
              autoCorrect="off"
              spellCheck={false}
              className="w-full rounded-xl bg-black/55 border border-white/15 focus:border-[#FDA4AF]/70 focus:outline-none focus:ring-2 focus:ring-[#F43F5E]/25 px-4 py-3 pr-11 text-sm font-medium text-white placeholder:text-white/35 transition"
            />
            <button
              type="button"
              onClick={() => setShowPassword((prev) => !prev)}
              aria-label={showPassword ? 'Sakrij šifru' : 'Prikaži šifru'}
              className="absolute right-2.5 top-1/2 -translate-y-1/2 p-1.5 text-white/45 hover:text-white/85 transition cursor-pointer"
            >
              {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
            </button>
          </div>

          {error && (
            <p className="text-xs font-semibold text-[#FDA4AF] text-center" role="alert">
              {error}
            </p>
          )}
        </div>

        <button
          type="submit"
          disabled={checking}
          className="w-full inline-flex items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-[#EA580C] via-[#E11D48] to-[#DB2777] hover:brightness-110 active:scale-[0.98] disabled:opacity-60 px-5 py-3 text-sm font-extrabold text-white shadow-[0_10px_28px_rgba(225,29,72,0.38)] transition cursor-pointer"
        >
          <span>{checking ? 'Provera...' : 'Uđi'}</span>
          {!checking && <ArrowRight className="w-4 h-4" />}
        </button>
      </form>
    </div>
  );
}
