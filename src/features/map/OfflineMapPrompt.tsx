import { useState } from 'react';
import { Icon } from '../../components/ui/Icon';
import { useLanguage } from '../../services/language';
import type { OfflineMapState } from '../../services/useOfflineMap';
const DISMISSED = 'bwm_offline_map_prompt_dismissed_v1';
function wasDismissed() { try { return localStorage.getItem(DISMISSED) === '1'; } catch { return false; } }
export function OfflineMapPrompt({ offline, activeWalk }: { offline: OfflineMapState; activeWalk: boolean }) {
  const { t } = useLanguage();
  const [dismissed, setDismissed] = useState(wasDismissed);
  const { supported, checked, online, busy, pack, message, progress } = offline;
  const saved = Boolean(pack);
  if (!supported || !checked || (!busy && (dismissed || !online || activeWalk || (saved && !message)))) return null;
  function dismiss() {
    offline.clearMessage();
    if (saved) return;
    setDismissed(true);
    try { localStorage.setItem(DISMISSED, '1'); } catch { /* Still dismiss for this session. */ }
  }
  return <section className="offline-map-prompt" aria-label={t('Offline map')}>
    <div className="offline-prompt-heading">
      <strong>{t(saved ? 'Offline map saved.' : 'Explore without internet')}</strong>
      {!busy && <button type="button" className="ui-icon-button" aria-label={t('Dismiss offline map suggestion')} onClick={dismiss}><Icon name="close" /></button>}
    </div>
    {!saved && !busy && <><p>{t('Save the heritage map before your walk.')}</p><div className="offline-prompt-actions"><button type="button" className="ui-button ui-button--primary" onClick={() => void offline.start()}>{t('Save offline map')}</button><small>{t('Up to 40 MB')}</small></div></>}
    {busy && !saved && <div className="offline-prompt-progress"><progress aria-label={t('Downloading offline map')} value={progress.done} max={progress.total || 1} /><div className="offline-prompt-actions"><span role="status">{progress.done}/{progress.total || '…'} {t('tiles')}</span><button type="button" className="quiz-reset" onClick={offline.cancel}>{t('Cancel')}</button></div></div>}
    {message && !saved && <p role="status">{t(message)}</p>}
    {saved && <p role="status">{t('Ready for your walk without internet.')}</p>}
  </section>;
}
