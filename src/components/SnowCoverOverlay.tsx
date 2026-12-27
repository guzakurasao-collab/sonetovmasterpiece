import { useEffect, useRef, useState } from 'react';
import { Snowflake } from 'lucide-react';

interface SnowCoverOverlayProps {
  /** Called once enough snow has been wiped away so the form underneath becomes fully clickable */
  onCleared?: () => void;
}

const BRUSH_RADIUS = 46;
const CLEAR_THRESHOLD = 0.68;

export function SnowCoverOverlay({ onCleared }: SnowCoverOverlayProps) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const gloveRef = useRef<HTMLDivElement | null>(null);
  const lastPosRef = useRef<{ x: number; y: number } | null>(null);
  const lastGloveXRef = useRef<number | null>(null);
  const isWipingRef = useRef(false);
  const wipeCountRef = useRef(0);
  const clearedRef = useRef(false);

  const [startedWiping, setStartedWiping] = useState(false);
  const [cleared, setCleared] = useState(false);
  const [gone, setGone] = useState(false);

  useEffect(() => {
    const container = containerRef.current;
    const canvas = canvasRef.current;
    if (!container || !canvas) return;

    function paintSnow() {
      if (!container || !canvas || clearedRef.current) return;
      const rect = container.getBoundingClientRect();
      const width = Math.max(1, Math.round(rect.width));
      const height = Math.max(1, Math.round(rect.height));
      const dpr = Math.min(window.devicePixelRatio || 1, 2);

      canvas.width = width * dpr;
      canvas.height = height * dpr;

      const ctx = canvas.getContext('2d');
      if (!ctx) return;

      ctx.save();
      ctx.scale(dpr, dpr);
      ctx.globalCompositeOperation = 'source-over';

      // Base thick fluffy snow blanket
      const grad = ctx.createLinearGradient(0, 0, width, height);
      grad.addColorStop(0, '#FFFFFF');
      grad.addColorStop(0.5, '#ECF3FC');
      grad.addColorStop(1, '#D3E1F3');
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, width, height);

      // Dense layered snowdrift mounds for extra thickness and depth
      ctx.fillStyle = 'rgba(255, 255, 255, 0.86)';
      ctx.beginPath();
      ctx.ellipse(width * 0.2, height * 0.14, width * 0.38, 56, -0.08, 0, Math.PI * 2);
      ctx.fill();
      ctx.beginPath();
      ctx.ellipse(width * 0.82, height * 0.24, width * 0.4, 62, 0.06, 0, Math.PI * 2);
      ctx.fill();
      ctx.beginPath();
      ctx.ellipse(width * 0.48, height * 0.54, width * 0.42, 48, -0.04, 0, Math.PI * 2);
      ctx.fill();
      ctx.beginPath();
      ctx.ellipse(width * 0.35, height * 0.88, width * 0.48, 66, 0.04, 0, Math.PI * 2);
      ctx.fill();

      // Subtle icy blue shadow drifts
      ctx.fillStyle = 'rgba(165, 192, 226, 0.32)';
      ctx.beginPath();
      ctx.ellipse(width * 0.72, height * 0.76, width * 0.42, 48, -0.06, 0, Math.PI * 2);
      ctx.fill();
      ctx.beginPath();
      ctx.ellipse(width * 0.26, height * 0.46, width * 0.36, 42, 0.05, 0, Math.PI * 2);
      ctx.fill();
      ctx.beginPath();
      ctx.ellipse(width * 0.62, height * 0.12, width * 0.32, 34, 0.03, 0, Math.PI * 2);
      ctx.fill();

      // Richer crystalline sparkle specks
      const seed = (i: number) => Math.sin(i * 127.1) * 43758.5453;
      for (let i = 0; i < 280; i++) {
        const sx = (seed(i) - Math.floor(seed(i))) * width;
        const sy = (seed(i + 77) - Math.floor(seed(i + 77))) * height;
        const r = 0.8 + (seed(i + 155) - Math.floor(seed(i + 155))) * 2.1;
        ctx.fillStyle =
          i % 3 === 0 ? 'rgba(255, 255, 255, 0.96)' : 'rgba(188, 210, 238, 0.52)';
        ctx.beginPath();
        ctx.arc(sx, sy, r, 0, Math.PI * 2);
        ctx.fill();
      }

      // Subtle inner frost rim border
      ctx.strokeStyle = 'rgba(255, 255, 255, 0.92)';
      ctx.lineWidth = 4;
      ctx.strokeRect(2, 2, width - 4, height - 4);

      ctx.restore();
    }

    paintSnow();
  }, []);

  function checkClearedProgress() {
    const canvas = canvasRef.current;
    if (!canvas || clearedRef.current) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const w = canvas.width;
    const h = canvas.height;
    const sampleStep = 14;
    const data = ctx.getImageData(0, 0, w, h).data;
    let total = 0;
    let transparent = 0;

    for (let y = 0; y < h; y += sampleStep) {
      for (let x = 0; x < w; x += sampleStep) {
        const alpha = data[(y * w + x) * 4 + 3];
        total += 1;
        if (alpha < 45) transparent += 1;
      }
    }

    if (total > 0 && transparent / total >= CLEAR_THRESHOLD) {
      clearedRef.current = true;
      setCleared(true);
      onCleared?.();
      window.setTimeout(() => {
        setGone(true);
      }, 420);
    }
  }

  function wipeAt(clientX: number, clientY: number, isStart = false) {
    if (clearedRef.current) return;
    const canvas = canvasRef.current;
    const container = containerRef.current;
    if (!canvas || !container) return;

    const rect = container.getBoundingClientRect();
    const x = clientX - rect.left;
    const y = clientY - rect.top;
    const prev = isStart ? null : lastPosRef.current;

    if (prev && Math.hypot(x - prev.x, y - prev.y) < 1.5) {
      return;
    }

    const dpr = canvas.width / Math.max(1, rect.width);
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    if (!startedWiping) {
      setStartedWiping(true);
    }

    ctx.save();
    ctx.scale(dpr, dpr);
    ctx.globalCompositeOperation = 'destination-out';
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';

    if (prev) {
      // Soft outer halo sweep so edges look natural while clearing completely
      ctx.strokeStyle = 'rgba(0, 0, 0, 0.42)';
      ctx.lineWidth = BRUSH_RADIUS * 2.05;
      ctx.beginPath();
      ctx.moveTo(prev.x, prev.y);
      ctx.lineTo(x, y);
      ctx.stroke();

      // Solid full-erase core path directly along cursor direction
      ctx.strokeStyle = 'rgba(0, 0, 0, 1)';
      ctx.lineWidth = BRUSH_RADIUS * 1.62;
      ctx.beginPath();
      ctx.moveTo(prev.x, prev.y);
      ctx.lineTo(x, y);
      ctx.stroke();
    } else {
      const brush = ctx.createRadialGradient(x, y, BRUSH_RADIUS * 0.62, x, y, BRUSH_RADIUS * 1.05);
      brush.addColorStop(0, 'rgba(0,0,0,1)');
      brush.addColorStop(0.75, 'rgba(0,0,0,0.95)');
      brush.addColorStop(1, 'rgba(0,0,0,0)');
      ctx.fillStyle = brush;
      ctx.beginPath();
      ctx.arc(x, y, BRUSH_RADIUS * 1.05, 0, Math.PI * 2);
      ctx.fill();
    }

    ctx.restore();
    lastPosRef.current = { x, y };

    wipeCountRef.current += 1;
    if (wipeCountRef.current % 6 === 0) {
      checkClearedProgress();
    }
  }

  function moveGlove(clientX: number, clientY: number) {
    const glove = gloveRef.current;
    const container = containerRef.current;
    if (!glove || !container || clearedRef.current) return;
    const rect = container.getBoundingClientRect();
    const x = clientX - rect.left;
    const y = clientY - rect.top;
    const prevX = lastGloveXRef.current;
    const dx = prevX !== null ? Math.max(-18, Math.min(18, x - prevX)) : 0;
    lastGloveXRef.current = x;
    const tilt = -14 + dx * 0.9;
    glove.style.opacity = '1';
    glove.style.transform = `translate3d(${x}px, ${y}px, 0) translate(-46%, -42%) rotate(${tilt}deg) scale(${
      isWipingRef.current ? 0.94 : 1
    })`;
  }

  function hideGlove() {
    const glove = gloveRef.current;
    if (!glove) return;
    lastGloveXRef.current = null;
    glove.style.opacity = '0';
  }

  if (gone) return null;

  return (
    <div
      ref={containerRef}
      onPointerEnter={(e) => {
        if (e.pointerType !== 'touch') moveGlove(e.clientX, e.clientY);
      }}
      onPointerMove={(e) => {
        if (e.pointerType !== 'touch') moveGlove(e.clientX, e.clientY);
        if (!isWipingRef.current) return;
        if (e.pointerType === 'mouse' && (e.buttons & 1) === 0) {
          isWipingRef.current = false;
          lastPosRef.current = null;
          return;
        }
        wipeAt(e.clientX, e.clientY, false);
      }}
      onPointerDown={(e) => {
        if (e.pointerType === 'mouse' && e.button !== 0) return;
        isWipingRef.current = true;
        lastPosRef.current = null;
        if (e.currentTarget.setPointerCapture) {
          try {
            e.currentTarget.setPointerCapture(e.pointerId);
          } catch {
            // Ignore capture errors on synthetic pointers
          }
        }
        if (e.pointerType !== 'touch') moveGlove(e.clientX, e.clientY);
        wipeAt(e.clientX, e.clientY, true);
      }}
      onPointerLeave={() => {
        if (!isWipingRef.current) {
          lastPosRef.current = null;
          hideGlove();
        }
      }}
      onPointerUp={(e) => {
        if (e.currentTarget.hasPointerCapture?.(e.pointerId)) {
          try {
            e.currentTarget.releasePointerCapture(e.pointerId);
          } catch {
            // Ignore release errors
          }
        }
        isWipingRef.current = false;
        lastPosRef.current = null;
        if (e.pointerType !== 'touch') moveGlove(e.clientX, e.clientY);
        checkClearedProgress();
      }}
      onPointerCancel={() => {
        isWipingRef.current = false;
        lastPosRef.current = null;
        checkClearedProgress();
      }}
      className={`absolute inset-0 z-30 rounded-2xl select-none touch-none transition-opacity duration-500 ${
        cleared ? 'opacity-0 pointer-events-none' : 'opacity-100 cursor-none'
      }`}
    >
      <div className="w-full h-full rounded-2xl overflow-hidden">
        <canvas ref={canvasRef} className="block w-full h-full" />
      </div>

      {/* Subtle hint perched gently on the snow blanket until wiping begins */}
      <div
        aria-hidden="true"
        className={`pointer-events-none absolute inset-0 flex flex-col items-center justify-center gap-2 transition-opacity duration-300 ${
          startedWiping ? 'opacity-0' : 'opacity-100'
        }`}
      >
        <div className="w-11 h-11 rounded-full bg-[#0E1626]/12 border border-[#1E2E4A]/18 flex items-center justify-center">
          <Snowflake className="w-5 h-5 text-[#1F3A5C]" />
        </div>
        <span className="font-display text-2xl font-bold tracking-wide text-[#182B47]">
          Klikni i prevuci da očistiš sneg
        </span>
      </div>

      {/* Festive winter mitten cursor following the pointer */}
      <div
        ref={gloveRef}
        aria-hidden="true"
        style={{ opacity: 0, transform: 'translate3d(-999px, -999px, 0)' }}
        className="pointer-events-none absolute top-0 left-0 z-40 transition-opacity duration-100 will-change-transform drop-shadow-[0_6px_12px_rgba(15,23,42,0.45)]"
      >
        <svg viewBox="0 0 64 72" className="w-12 h-14">
          {/* Thumb */}
          <path
            d="M21 38 L10 31 C6 28 5 22 9 19 C13 16 18 18 22 23 L29 31 Z"
            fill="#B91C1C"
            stroke="#7F1D1D"
            strokeWidth="1.5"
            strokeLinejoin="round"
          />
          {/* Main mitten body */}
          <path
            d="M20 48 L19 25 C19 13 28 6 38 6 C48 6 55 13 55 24 L53 48 Z"
            fill="#DC2626"
            stroke="#7F1D1D"
            strokeWidth="1.6"
            strokeLinejoin="round"
          />
          {/* Knitted highlight */}
          <path
            d="M26 24 C26 16 31 12 37 12"
            fill="none"
            stroke="#FCA5A5"
            strokeWidth="2.8"
            strokeLinecap="round"
            opacity="0.7"
          />
          {/* Decorative gold snowflake emblem on mitten back */}
          <g stroke="#FDE047" strokeWidth="1.8" strokeLinecap="round">
            <line x1="38" y1="22" x2="38" y2="34" />
            <line x1="32" y1="28" x2="44" y2="28" />
            <line x1="34" y1="24" x2="42" y2="32" />
            <line x1="42" y1="24" x2="34" y2="32" />
          </g>
          {/* Red inner band accent above cuff */}
          <rect x="19" y="42" width="34" height="4" rx="2" fill="#FACC15" opacity="0.9" />
          {/* Fluffy white knitted cuff */}
          <g fill="#F8FAFC" stroke="#CBD5E1" strokeWidth="1.3">
            <circle cx="21" cy="52" r="7.5" />
            <circle cx="30" cy="53" r="8" />
            <circle cx="40" cy="53" r="8" />
            <circle cx="49" cy="52" r="7.5" />
          </g>
          <rect x="17" y="46" width="36" height="9" rx="4" fill="#F8FAFC" />
          {/* Tiny cuff vertical knit ribs */}
          <g stroke="#CBD5E1" strokeWidth="1.2" strokeLinecap="round" opacity="0.8">
            <line x1="25" y1="48" x2="25" y2="55" />
            <line x1="32" y1="48" x2="32" y2="56" />
            <line x1="39" y1="48" x2="39" y2="56" />
            <line x1="46" y1="48" x2="46" y2="55" />
          </g>
        </svg>
      </div>
    </div>
  );
}
