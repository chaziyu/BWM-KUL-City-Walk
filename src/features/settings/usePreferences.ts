import { useEffect, useState } from 'react';
import { useLanguage } from '../../services/language';

const SCALE_KEY = 'jejak_ui_scale';

function readScale() {
  try {
    const value = Number(localStorage.getItem(SCALE_KEY) || 100);
    return Number.isFinite(value) ? Math.max(90, Math.min(120, value)) : 100;
  } catch {
    return 100;
  }
}

export function usePreferences() {
  const language = useLanguage();
  const [scale, setScale] = useState(readScale);

  useEffect(() => {
    document.documentElement.style.fontSize = `${scale}%`;
    try { localStorage.setItem(SCALE_KEY, String(scale)); } catch { /* Preferences are optional in restricted storage. */ }
  }, [scale]);

  return { ...language, scale, setScale };
}
