import { Track } from '../data/gameData';

export interface TrackSample {
  x: number;
  y: number;
  tx: number; // unit tangent x
  ty: number; // unit tangent y
  nx: number; // unit normal x
  ny: number; // unit normal y
  curvature: number;
  dist: number;
}

export interface TrackGeometry {
  samples: TrackSample[];
  totalLength: number;
  roadWidth: number;
  bounds: { minX: number; maxX: number; minY: number; maxY: number };
}

export function buildTrackGeometry(track: Track): TrackGeometry {
  const svgNS = 'http://www.w3.org/2000/svg';
  const pathEl = document.createElementNS(svgNS, 'path');
  pathEl.setAttribute('d', track.svgPath);

  const rawLen = pathEl.getTotalLength();
  const sampleCount = 260;

  // Map normalized SVG 0..100 coordinates into a spacious racing world
  const scale = 30;
  const rawPoints: { x: number; y: number }[] = [];

  for (let i = 0; i < sampleCount; i++) {
    const pt = pathEl.getPointAtLength((i / sampleCount) * rawLen);
    rawPoints.push({ x: pt.x * scale, y: pt.y * scale });
  }

  // Smooth points gently using 2 passes of closed averaging so corners flow cleanly
  let pts = rawPoints;
  for (let pass = 0; pass < 2; pass++) {
    const nextPts: { x: number; y: number }[] = [];
    for (let i = 0; i < pts.length; i++) {
      const prev = pts[(i - 1 + pts.length) % pts.length];
      const curr = pts[i];
      const next = pts[(i + 1) % pts.length];
      nextPts.push({
        x: prev.x * 0.2 + curr.x * 0.6 + next.x * 0.2,
        y: prev.y * 0.2 + curr.y * 0.6 + next.y * 0.2,
      });
    }
    pts = nextPts;
  }

  // Rotate array so index 0 sits right at the track's startPoint
  const targetX = track.startPoint.x * scale;
  const targetY = track.startPoint.y * scale;
  let startIdx = 0;
  let bestDistSq = Infinity;
  for (let i = 0; i < pts.length; i++) {
    const dx = pts[i].x - targetX;
    const dy = pts[i].y - targetY;
    const d2 = dx * dx + dy * dy;
    if (d2 < bestDistSq) {
      bestDistSq = d2;
      startIdx = i;
    }
  }
  const rotated = [...pts.slice(startIdx), ...pts.slice(0, startIdx)];

  let minX = Infinity;
  let maxX = -Infinity;
  let minY = Infinity;
  let maxY = -Infinity;
  for (const p of rotated) {
    if (p.x < minX) minX = p.x;
    if (p.x > maxX) maxX = p.x;
    if (p.y < minY) minY = p.y;
    if (p.y > maxY) maxY = p.y;
  }

  const samples: TrackSample[] = [];
  let cumulative = 0;

  for (let i = 0; i < rotated.length; i++) {
    const prev = rotated[(i - 1 + rotated.length) % rotated.length];
    const curr = rotated[i];
    const next = rotated[(i + 1) % rotated.length];

    if (i > 0) {
      cumulative += Math.hypot(curr.x - prev.x, curr.y - prev.y);
    }

    const dx = next.x - prev.x;
    const dy = next.y - prev.y;
    const len = Math.hypot(dx, dy) || 1;
    const tx = dx / len;
    const ty = dy / len;
    const nx = -ty;
    const ny = tx;

    // Curvature estimate over a wider window for smooth AI corner braking
    const back = rotated[(i - 5 + rotated.length) % rotated.length];
    const fwd = rotated[(i + 5) % rotated.length];
    const v1x = curr.x - back.x;
    const v1y = curr.y - back.y;
    const v2x = fwd.x - curr.x;
    const v2y = fwd.y - curr.y;
    const l1 = Math.hypot(v1x, v1y) || 1;
    const l2 = Math.hypot(v2x, v2y) || 1;
    const dot = Math.max(-1, Math.min(1, (v1x * v2x + v1y * v2y) / (l1 * l2)));
    const angle = Math.acos(dot);

    samples.push({
      x: curr.x,
      y: curr.y,
      tx,
      ty,
      nx,
      ny,
      curvature: angle,
      dist: cumulative,
    });
  }

  const closing = Math.hypot(
    rotated[0].x - rotated[rotated.length - 1].x,
    rotated[0].y - rotated[rotated.length - 1].y,
  );
  const totalLength = cumulative + closing;

  // Tighter road width on iconic street tracks like Monaco / Baku
  const roadWidth =
    track.id === 'monaco' || track.id === 'baku'
      ? 112
      : track.category === 'ulicna'
        ? 128
        : 146;

  return {
    samples,
    totalLength,
    roadWidth,
    bounds: { minX, maxX, minY, maxY },
  };
}

export function findClosestSample(
  geom: TrackGeometry,
  x: number,
  y: number,
  hintIdx?: number,
): { index: number; distance: number; signedOffset: number } {
  const { samples } = geom;
  const n = samples.length;

  let bestIdx = 0;
  let bestDistSq = Infinity;

  if (hintIdx !== undefined) {
    // Search local window first for speed & stability at crossings
    const windowSize = 18;
    for (let delta = -windowSize; delta <= windowSize; delta++) {
      const i = (hintIdx + delta + n) % n;
      const dx = x - samples[i].x;
      const dy = y - samples[i].y;
      const d2 = dx * dx + dy * dy;
      if (d2 < bestDistSq) {
        bestDistSq = d2;
        bestIdx = i;
      }
    }
  } else {
    for (let i = 0; i < n; i++) {
      const dx = x - samples[i].x;
      const dy = y - samples[i].y;
      const d2 = dx * dx + dy * dy;
      if (d2 < bestDistSq) {
        bestDistSq = d2;
        bestIdx = i;
      }
    }
  }

  const s = samples[bestIdx];
  const dx = x - s.x;
  const dy = y - s.y;
  const signedOffset = dx * s.nx + dy * s.ny;

  return {
    index: bestIdx,
    distance: Math.sqrt(bestDistSq),
    signedOffset,
  };
}
