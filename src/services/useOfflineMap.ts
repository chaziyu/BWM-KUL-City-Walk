import { useEffect, useRef, useState } from 'react';
import { clearMap, downloadMap, readMapPack, type MapPack } from './offline-map';

// One controller for the app, shared by the map prompt and settings. Closing a
// settings dialog cannot cancel or restart an explicitly requested download.
export function useOfflineMap() {
  const [pack, setPack] = useState<MapPack | null>(null);
  const [checked, setChecked] = useState(false);
  const [online, setOnline] = useState(() => navigator.onLine);
  const [supported, setSupported] = useState(() => Boolean(globalThis.caches && navigator.serviceWorker?.controller));
  const [busy, setBusy] = useState(false);
  const [progress, setProgress] = useState({ done: 0, total: 0 });
  const [message, setMessage] = useState('');
  const controller = useRef<AbortController | null>(null);
  const removing = useRef(false);
  useEffect(() => {
    let active = true;
    let generation = 0;
    const refresh = () => {
      const current = ++generation;
      void readMapPack().then(saved => {
        if (active && current === generation) { setPack(current => current?.createdAt === saved?.createdAt ? current : saved); setChecked(true); }
      });
    };
    const connection = () => { setOnline(navigator.onLine); refresh(); };
    const worker = () => { setSupported(Boolean(globalThis.caches && navigator.serviceWorker?.controller)); refresh(); };
    refresh();
    window.addEventListener('online', connection);
    window.addEventListener('offline', connection);
    window.addEventListener('bwm-offline-map-change', refresh);
    navigator.serviceWorker?.addEventListener('controllerchange', worker);
    return () => {
      active = false;
      controller.current?.abort();
      window.removeEventListener('online', connection);
      window.removeEventListener('offline', connection);
      window.removeEventListener('bwm-offline-map-change', refresh);
      navigator.serviceWorker?.removeEventListener('controllerchange', worker);
    };
  }, []);
  async function start() {
    if (controller.current || removing.current || !supported || !navigator.onLine) return;
    const abort = new AbortController();
    controller.current = abort;
    setBusy(true); setMessage(''); setProgress({ done: 0, total: 0 });
    try {
      const saved = await downloadMap(abort.signal, (done, total) => setProgress({ done, total }));
      setPack(saved); setMessage('Offline map saved.');
    } catch {
      setMessage(abort.signal.aborted ? 'Download cancelled.' : 'Download failed. Check connection and storage.');
    } finally { controller.current = null; setBusy(false); }
  }
  async function remove() {
    if (controller.current || removing.current) return;
    removing.current = true;
    setBusy(true); setMessage('');
    try { await clearMap(); setPack(null); }
    catch { setMessage('Storage unavailable.'); }
    finally { removing.current = false; setBusy(false); }
  }
  return { pack, checked, online, supported, busy, progress, message, start, remove, cancel: () => controller.current?.abort(), clearMessage: () => setMessage('') };
}
export type OfflineMapState = ReturnType<typeof useOfflineMap>;
