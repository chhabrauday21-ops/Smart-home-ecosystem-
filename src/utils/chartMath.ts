import { TelemetryPoint } from '../types/strata';

export function buildSmoothPath(points: TelemetryPoint[]): string {
  if (points.length === 0) return '';
  if (points.length === 1) return `M ${points[0].x} ${points[0].y}`;

  let path = `M ${points[0].x} ${points[0].y}`;
  for (let i = 0; i < points.length - 1; i++) {
    const p0 = points[i];
    const p1 = points[i + 1];
    const midX = (p0.x + p1.x) / 2;
    path += ` C ${midX} ${p0.y}, ${midX} ${p1.y}, ${p1.x} ${p1.y}`;
  }
  return path;
}

export function findClosestPointIndex(points: TelemetryPoint[], targetX: number): number {
  let closestIdx = 0;
  let minDiff = Infinity;
  points.forEach((pt, idx) => {
    const diff = Math.abs(pt.x - targetX);
    if (diff < minDiff) {
      minDiff = diff;
      closestIdx = idx;
    }
  });
  return closestIdx;
}

export function clampTooltipPercent(rawPercent: number, min = 16, max = 84): number {
  return Math.min(max, Math.max(min, rawPercent));
}
