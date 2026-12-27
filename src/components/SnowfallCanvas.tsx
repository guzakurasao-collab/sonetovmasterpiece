import { useEffect, useRef } from 'react';

interface Flake {
  x: number;
  y: number;
  r: number;
  vy: number;
  vx: number;
  swayAmp: number;
  swayFreq: number;
  phase: number;
  alpha: number;
}

interface SnowfallCanvasProps {
  count?: number;
}

export function SnowfallCanvas({ count = 600 }: SnowfallCanvasProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      return;
    }

    const canvas = canvasRef.current;
    if (!canvas) return;
    const rawCtx = canvas.getContext('2d');
    if (!rawCtx) return;
    const ctx: CanvasRenderingContext2D = rawCtx;

    let rafId = 0;
    let width = window.innerWidth;
    let height = window.innerHeight;
    let lastTime = performance.now();
    let elapsed = 0;
    let flakes: Flake[] = [];

    function createFlake(randomY: boolean): Flake {
      const depth = Math.random(); // 0 = far/tiny, 1 = close/big
      return {
        x: Math.random() * width,
        y: randomY ? Math.random() * height : -12 - Math.random() * 40,
        r: 1.0 + depth * 2.9,
        vy: 52 + depth * 115 + Math.random() * 35,
        vx: (Math.random() - 0.5) * 32,
        swayAmp: 12 + depth * 24,
        swayFreq: 0.7 + Math.random() * 1.4,
        phase: Math.random() * Math.PI * 2,
        alpha: 0.32 + depth * 0.6,
      };
    }

    function resize() {
      if (!canvas) return;
      width = window.innerWidth;
      height = window.innerHeight;
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = width * dpr;
      canvas.height = height * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    }

    resize();
    flakes = Array.from({ length: count }, () => createFlake(true));
    window.addEventListener('resize', resize);

    function frame(now: number) {
      const dt = Math.min(0.05, Math.max(0, (now - lastTime) / 1000));
      lastTime = now;
      elapsed += dt;

      ctx.clearRect(0, 0, width, height);
      ctx.fillStyle = '#FFFFFF';

      for (let i = 0; i < flakes.length; i++) {
        const f = flakes[i];
        f.y += f.vy * dt;
        f.x += (f.vx + Math.sin(elapsed * f.swayFreq + f.phase) * f.swayAmp) * dt;

        if (f.y > height + 10) {
          flakes[i] = createFlake(false);
          continue;
        }
        if (f.x > width + 12) f.x = -10;
        else if (f.x < -12) f.x = width + 10;

        ctx.globalAlpha = f.alpha;
        ctx.beginPath();
        ctx.arc(f.x, f.y, f.r, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.globalAlpha = 1;

      rafId = window.requestAnimationFrame(frame);
    }

    rafId = window.requestAnimationFrame(frame);

    return () => {
      window.removeEventListener('resize', resize);
      window.cancelAnimationFrame(rafId);
    };
  }, [count]);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-[12] w-full h-full"
    />
  );
}
