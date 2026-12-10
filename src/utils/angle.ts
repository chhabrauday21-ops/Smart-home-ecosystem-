export function normalizeAngle(angle: number): number {
  return ((Math.round(angle) % 360) + 360) % 360;
}

export function formatAngleDegrees(angle: number): string {
  return `${String(normalizeAngle(angle)).padStart(3, '0')}°`;
}

export function clampScale(scale: number, min = 0.9, max = 1.25): number {
  return Math.max(min, Math.min(max, Number(scale.toFixed(2))));
}

export function clampTilt(tilt: number, min = -8, max = 8): number {
  return Math.max(min, Math.min(max, tilt));
}
