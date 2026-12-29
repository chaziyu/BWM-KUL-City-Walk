import { useEffect, useRef, useState } from 'react';
import { useLanguage } from '../../services/language';
import { answerCount, clearAnswers } from '../../services/answer-cache';
import { clearMap, downloadMap, readMapPack, PHOTO_CACHE, type MapPack } from '../../services/offline-map';
const size = (bytes: number) => (bytes / 1024 / 1024).toFixed(1) + ' MB';
export function OfflineStorage() {
  const { t } = useLanguage();
  const [pack, setPack] = useState<MapPack | null>(null);
  const [estimate, setEstimate] = useState<StorageEstimate>();
  const [photos, setPhotos] = useState(0);
  const [answers, setAnswers] = useState(answerCount);
  const [busy, setBusy] = useState(false);
  const [progress, setProgress] = useState({ done: 0, total: 0 });
  const [message, setMessage] = useState('');
  const [supported, setSupported] = useState(Boolean(globalThis.caches && navigator.serviceWorker?.controller));
  const controller = useRef<AbortController | null>(null);
  async function refresh() {
    setPack(await readMapPack());
    setAnswers(answerCount());
    try {
      setEstimate(await navigator.storage?.estimate?.());
      setPhotos(globalThis.caches && await caches.has(PHOTO_CACHE) ? (await (await caches.open(PHOTO_CACHE)).keys()).length : 0);
    } catch { /* Storage may be blocked in private browsing. */ }
  }
  useEffect(() => {
    void refresh();
    const change = () => { setSupported(Boolean(globalThis.caches && navigator.serviceWorker?.controller)); };
    navigator.serviceWorker?.addEventListener('controllerchange', change);
    return () => { controller.current?.abort(); navigator.serviceWorker?.removeEventListener('controllerchange', change); };
  }, []);
  async function start() {
    if (busy || !supported) return;
    const abort = new AbortController(); controller.current = abort;
    setBusy(true); setMessage(''); setProgress({ done: 0, total: 0 });
    try {
      await downloadMap(abort.signal, (done, total) => setProgress({ done, total }));
      setMessage('Offline map saved.');
    } catch { setMessage(abort.signal.aborted ? 'Download cancelled.' : 'Download failed. Check connection and storage.'); }
    finally { setBusy(false); controller.current = null; await refresh(); }
  }
  async function remove(kind: 'map' | 'photos' | 'answers') {
    if (busy) return;
    setMessage('');
    try {
      if (kind === 'map') await clearMap();
      else if (kind === 'photos') await caches.delete(PHOTO_CACHE);
      else if (!clearAnswers()) throw new Error('Storage unavailable');
      setMessage('Saved data cleared.');
    } catch { setMessage('Storage unavailable.'); }
    await refresh();
  }
  return <section className="reading-section offline-settings">
    <h3>{t('Offline & storage')}</h3>
    <p className="ui-copy">{t('App data is saved automatically. Download the central KL map before your walk.')}</p>
    {estimate?.usage !== undefined && estimate.quota !== undefined && <p className="ui-copy">{t('Site storage')}: {size(estimate.usage)} / {size(estimate.quota)}</p>}
    <div className="offline-setting-row"><div><strong>{t('Offline map')}</strong><small>{pack ? size(pack.bytes) + ' · ' + pack.tileCount + ' ' + t('tiles') : t('Not downloaded · up to 40 MB')}</small></div>
      {pack ? <button className="ui-button ui-button--secondary" disabled={busy} onClick={() => void remove('map')}>{t('Remove')}</button> : <button className="ui-button ui-button--secondary" disabled={busy || !supported} onClick={() => void start()}>{t('Download')}</button>}</div>
    {!supported && <small className="visit-note">{t('Open the installed or online production app to enable map downloads.')}</small>}
    {busy && <div><progress value={progress.done} max={progress.total || 1} /><p role="status">{progress.done}/{progress.total || '…'} {t('tiles')}</p><button className="ui-button ui-button--secondary" onClick={() => controller.current?.abort()}>{t('Cancel')}</button></div>}
    <small className="visit-note">{t('Offline map shows roads, water, buildings and heritage markers; street labels and directions require internet.')}</small>
    <div className="offline-setting-row"><div><strong>{t('Saved photos')}</strong><small>{photos} / 64</small></div><button className="ui-button ui-button--secondary" disabled={busy || !photos} onClick={() => void remove('photos')}>{t('Clear')}</button></div>
    <div className="offline-setting-row"><div><strong>{t('Saved AI answers')}</strong><small>{answers} / 32</small></div><button className="ui-button ui-button--secondary" disabled={busy || !answers} onClick={() => void remove('answers')}>{t('Clear')}</button></div>
    <small className="visit-note">{t('Clearing these caches does not delete your visits or preferences.')}</small>
    {message && <p role="status" className="ui-copy">{t(message)}</p>}
  </section>;
}
