import type { Coordinates } from '../types/domain';
const env = import.meta.env;
export function numberSetting(name: string, fallback: number) {
  const raw: unknown = env[name];
  if (raw === undefined || raw === null || String(raw).trim() === '') return fallback;
  const value = Number(raw);
  return Number.isFinite(value) ? value : fallback;
}
function centerSetting(): Coordinates {
  try {
    const value: unknown = JSON.parse(env.VITE_DEFAULT_CENTER || 'null');
    if (Array.isArray(value) && value.length === 2 && value.every(Number.isFinite)) return [Number(value[0]), Number(value[1])];
  } catch {}
  return [3.1495519988154683, 101.69609103393907];
}
export const DEFAULT_CENTER = centerSetting();
export const ZOOM = Math.min(20, Math.max(14, numberSetting('VITE_ZOOM', 16)));
export const ZOOM_THRESHOLD = Math.min(20, Math.max(14, numberSetting('VITE_ZOOM_THRESHOLD', ZOOM)));
export const POLYGON_OPACITY = Math.max(0, Math.min(1, numberSetting('VITE_POLYGON_OPACITY', 0.2)));
