import { useEffect, useRef } from 'react';

interface FireworksCanvasProps {
  /** 'gentle' for opening lines, 'finale' for big New Year bursts during "Za kraj" */
  intensity?: 'gentle' | 'finale';
}

interface Rocket {
  x: number;
  y: number;
  vx: number;
  vy: number;
  targetY: number;
  color: string;
  secondaryColor: string;
  trail: { x: number; y: number }[];
  pattern: 'sphere' | 'ring' | 'willow' | 'double';
}

interface Spark {
  x: number;
  y: number;
  vx: number;
  vy: number;
  color: string;
  alpha: number;
  decay: number;
  size: number;
  gravity: number;
  drag: number;
  twinkle: boolean;
  prevX: number;
  prevY: number;
}

const PALETTES: [string, string][] = [
  ['#FDE047', '#FFF7ED'], // Champagne gold + warm white
  ['#FB923C', '#FEF08A'], // Amber + pale gold
  ['#FB7185', '#FFE4E6'], // Rose crimson + blush
  ['#38BDF8', '#E0F2FE'], // Electric sky + ice
  ['#C084FC', '#F3E8FF'], // Violet + lilac
  ['#F43F5E', '#FDE047'], // Crimson + gold double core
  ['#34D399', '#FEF08A'], // Emerald + gold
];

export function FireworksCanvas({ intensity = 'gentle' }: FireworksCanvasProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const intensityRef = useRef(intensity);
  intensityRef.current = intensity;

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const prefersReduced =
      typeof window !== 'undefined' &&
      window.matchMedia &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReduced) return;

    let width = window.innerWidth;
    let height = window.innerHeight;
    let dpr = Math.min(window.devicePixelRatio || 1, 2);

    function resize() {
      if (!canvas || !ctx) return;
      width = window.innerWidth;
      height = window.innerHeight;
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    }

    resize();
    window.addEventListener('resize', resize);

    const rockets: Rocket[] = [];
    const sparks: Spark[] = [];

    function spawnRocket(isBig = false) {
      const [color, secondaryColor] = PALETTES[Math.floor(Math.random() * PALETTES.length)];
      const patterns: Rocket['pattern'][] = ['sphere', 'ring', 'willow', 'double'];
      const pattern = patterns[Math.floor(Math.random() * patterns.length)];
      const x = width * (0.12 + Math.random() * 0.76);
      const targetY = height * (isBig ? 0.14 + Math.random() * 0.34 : 0.16 + Math.random() * 0.3);
      const vy = -(7.8 + Math.random() * 3.4);
      const vx = (Math.random() - 0.5) * 1.4;
      rockets.push({
        x,
        y: height + 10,
        vx,
        vy,
        targetY,
        color,
        secondaryColor,
        trail: [],
        pattern,
      });
    }

    function burst(r: Rocket) {
      const isFinale = intensityRef.current === 'finale';
      const baseCount = isFinale ? 88 : 56;

      if (r.pattern === 'ring') {
        const count = Math.floor(baseCount * 0.85);
        for (let i = 0; i < count; i++) {
          const angle = (Math.PI * 2 * i) / count;
          const speed = (isFinale ? 4.4 : 3.4) + Math.random() * 0.55;
          sparks.push({
            x: r.x,
            y: r.y,
            prevX: r.x,
            prevY: r.y,
            vx: Math.cos(angle) * speed,
            vy: Math.sin(angle) * speed,
            color: i % 2 === 0 ? r.color : r.secondaryColor,
            alpha: 1,
            decay: 0.011 + Math.random() * 0.007,
            size: isFinale ? 2.8 : 2.2,
            gravity: 0.036,
            drag: 0.98,
            twinkle: true,
          });
        }
        return;
      }

      if (r.pattern === 'willow') {
        const count = Math.floor(baseCount * 0.9);
        for (let i = 0; i < count; i++) {
          const angle = Math.random() * Math.PI * 2;
          const speed = (1.6 + Math.random() * (isFinale ? 4.1 : 3.0));
          sparks.push({
            x: r.x,
            y: r.y,
            prevX: r.x,
            prevY: r.y,
            vx: Math.cos(angle) * speed,
            vy: Math.sin(angle) * speed - 0.5,
            color: i % 3 === 0 ? '#FEF08A' : r.color,
            alpha: 1,
            decay: 0.0085 + Math.random() * 0.005,
            size: 2.1 + Math.random() * 1.1,
            gravity: 0.068,
            drag: 0.975,
            twinkle: Math.random() > 0.35,
          });
        }
        return;
      }

      // Sphere or Double-core burst
      const outerCount = baseCount;
      for (let i = 0; i < outerCount; i++) {
        const angle = Math.random() * Math.PI * 2;
        const speed = (isFinale ? 2.4 : 1.9) + Math.random() * (isFinale ? 4.2 : 3.1);
        sparks.push({
          x: r.x,
          y: r.y,
          prevX: r.x,
          prevY: r.y,
          vx: Math.cos(angle) * speed,
          vy: Math.sin(angle) * speed,
          color: r.color,
          alpha: 1,
          decay: 0.011 + Math.random() * 0.009,
          size: 2 + Math.random() * 1.5,
          gravity: 0.045,
          drag: 0.978,
          twinkle: Math.random() > 0.45,
        });
      }

      if (r.pattern === 'double') {
        const coreCount = Math.floor(baseCount * 0.48);
        for (let i = 0; i < coreCount; i++) {
          const angle = Math.random() * Math.PI * 2;
          const speed = 0.8 + Math.random() * 2.1;
          sparks.push({
            x: r.x,
            y: r.y,
            prevX: r.x,
            prevY: r.y,
            vx: Math.cos(angle) * speed,
            vy: Math.sin(angle) * speed,
            color: r.secondaryColor,
            alpha: 1,
            decay: 0.015 + Math.random() * 0.008,
            size: 1.9,
            gravity: 0.032,
            drag: 0.972,
            twinkle: true,
          });
        }
      }
    }

    // Immediate opening rocket so the sky feels alive right away
    spawnRocket(false);

    let rafId = 0;
    let lastSpawn = performance.now();
    let prevIntensity = intensityRef.current;

    function frame(now: number) {
      if (!ctx) return;

      // Kick off an immediate celebratory volley when switching to 'finale'
      if (intensityRef.current === 'finale' && prevIntensity !== 'finale') {
        spawnRocket(true);
        spawnRocket(true);
        window.setTimeout(() => spawnRocket(true), 240);
      }
      prevIntensity = intensityRef.current;

      const isFinale = intensityRef.current === 'finale';
      const spawnEvery = isFinale ? 560 : 1650;
      if (now - lastSpawn >= spawnEvery) {
        lastSpawn = now;
        spawnRocket(isFinale);
        if (isFinale && Math.random() > 0.48) {
          spawnRocket(true);
        }
      }

      // Soft translucent clear to leave glowing firework trails over the night gradient
      ctx.globalCompositeOperation = 'destination-out';
      ctx.fillStyle = 'rgba(0, 0, 0, 0.2)';
      ctx.fillRect(0, 0, width, height);

      ctx.globalCompositeOperation = 'lighter';

      // Update & draw rockets
      for (let i = rockets.length - 1; i >= 0; i--) {
        const r = rockets[i];
        r.trail.push({ x: r.x, y: r.y });
        if (r.trail.length > 7) r.trail.shift();

        r.x += r.vx;
        r.y += r.vy;
        r.vy += 0.04;

        // Draw rising trail
        for (let t = 0; t < r.trail.length; t++) {
          const p = r.trail[t];
          const ratio = (t + 1) / r.trail.length;
          ctx.beginPath();
          ctx.arc(p.x, p.y, 1.5 + ratio * 1.4, 0, Math.PI * 2);
          ctx.fillStyle = `rgba(254, 240, 138, ${ratio * 0.65})`;
          ctx.fill();
        }

        // Rocket head glow
        ctx.beginPath();
        ctx.arc(r.x, r.y, 3, 0, Math.PI * 2);
        ctx.fillStyle = '#FFFBEB';
        ctx.fill();

        if (r.y <= r.targetY || r.vy >= -0.8) {
          burst(r);
          rockets.splice(i, 1);
        }
      }

      // Update & draw sparks
      for (let i = sparks.length - 1; i >= 0; i--) {
        const s = sparks[i];
        s.prevX = s.x;
        s.prevY = s.y;
        s.vx *= s.drag;
        s.vy *= s.drag;
        s.vy += s.gravity;
        s.x += s.vx;
        s.y += s.vy;
        s.alpha -= s.decay;

        if (s.alpha <= 0.015) {
          sparks.splice(i, 1);
          continue;
        }

        const flicker = s.twinkle && Math.random() > 0.7 ? 0.45 : 1;
        ctx.globalAlpha = Math.max(0, Math.min(1, s.alpha * flicker));

        // Glowing streak line
        ctx.beginPath();
        ctx.moveTo(s.prevX, s.prevY);
        ctx.lineTo(s.x, s.y);
        ctx.strokeStyle = s.color;
        ctx.lineWidth = s.size;
        ctx.lineCap = 'round';
        ctx.stroke();

        // Tiny bright core dot
        ctx.beginPath();
        ctx.arc(s.x, s.y, s.size * 0.75, 0, Math.PI * 2);
        ctx.fillStyle = '#FFFFFF';
        ctx.fill();
      }

      ctx.globalAlpha = 1;
      rafId = window.requestAnimationFrame(frame);
    }

    rafId = window.requestAnimationFrame(frame);

    return () => {
      window.cancelAnimationFrame(rafId);
      window.removeEventListener('resize', resize);
    };
  }, []);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-[2] w-full h-full"
    />
  );
}
