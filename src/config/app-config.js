const env = import.meta.env || {};
export function numberSetting(name, fallback) {
  const raw = env[name];
  if (raw === undefined || raw === null || String(raw).trim() === '') return fallback;
  const value = Number(raw);
  return Number.isFinite(value) ? value : fallback;
}
function centerSetting() {
  try {
    const value = JSON.parse(env.VITE_DEFAULT_CENTER || 'null');
    if (Array.isArray(value) && value.length === 2 && value.every(Number.isFinite)) return value;
  } catch {}
  return [3.1495519988154683, 101.69609103393907];
}
export const DEFAULT_CENTER = centerSetting();
export const ZOOM = numberSetting('VITE_ZOOM', 16);
export const ZOOM_THRESHOLD = numberSetting('VITE_ZOOM_THRESHOLD', ZOOM);
export const POLYGON_OPACITY = numberSetting('VITE_POLYGON_OPACITY', 0.2);
