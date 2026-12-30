import { Dialog } from '../../components/ui/Dialog';
import { Icon } from '../../components/ui/Icon';
import { LANGUAGES, type Language } from '../../services/language';
import type { OfflineMapState } from '../../services/useOfflineMap';
import { OfflineStorage } from './OfflineStorage';

export function SettingsPanel({
  t,
  language,
  setLanguage,
  scale,
  setScale,
  standalone,
  canInstall,
  onInstall,
  onInstallError,
  offline,
  onClose,
}: {
  t: (key: string) => string;
  language: Language;
  setLanguage: (language: Language) => void;
  scale: number;
  setScale: (scale: number | ((current: number) => number)) => void;
  standalone: boolean;
  canInstall: boolean;
  onInstall: () => Promise<boolean>;
  onInstallError: () => void;
  offline: OfflineMapState;
  onClose: () => void;
}) {
  return <Dialog id="helpModal" titleId="helpTitle" title={t('Help & settings')} panelClass="help-panel" closeId="closeHelpModal" closeLabel={t('Close help')} onClose={onClose}>
    <section className="help-intro"><p>{t('Explore heritage sites, follow a walk and mark your visits.')}</p><p className="ui-copy">{t('Progress stays on this device. GPS is optional. Directions need internet access.')}</p></section>
    <section className="reading-section"><label htmlFor="appLanguage" className="ui-field-label">{t('Language')}</label><select id="appLanguage" className="ui-field" value={language} onChange={event => setLanguage(event.target.value as Language)}>{LANGUAGES.map(item => <option key={item.value} value={item.value}>{item.label}</option>)}</select></section>
    <section className="reading-section"><h3>{t('Text size')}</h3><div className="reading-size"><button id="btnUIScaleDown" className="ui-icon-button" type="button" aria-label="Decrease text size" disabled={scale <= 90} onClick={() => setScale(value => Math.max(90, value - 10))}><Icon name="minus" /></button><span>{scale}%</span><button id="btnUIScaleUp" className="ui-icon-button" type="button" aria-label="Increase text size" disabled={scale >= 120} onClick={() => setScale(value => Math.min(120, value + 10))}><Icon name="plus" /></button></div></section>
    {!standalone && canInstall && <button id="installAppBtn" className="ui-button ui-button--secondary" type="button" onClick={() => { void onInstall().then(installed => { if (!installed) onInstallError(); }); }}>{t('Install app')}</button>}
    {!standalone && !canInstall && <p className="install-hint">Install from your browser menu. On iPhone, use Share → Add to Home Screen.</p>}
    <OfflineStorage offline={offline} />
    <footer className="help-credit">Student project for Badan Warisan Malaysia. Not an official BWM service. Content rights belong to their respective owners.</footer>
  </Dialog>;
}
