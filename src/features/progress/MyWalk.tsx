import { useLanguage } from '../../services/language';
import type { HeritageSite } from '../../types/domain';
import { Icon } from '../../components/ui/Icon';
import { Dialog } from '../../components/ui/Dialog';
import { getProgress } from './progress';
export function MyWalk({ sites, visited, onSelect, onReset, onClose }: { sites: HeritageSite[]; visited: string[]; onSelect: (site: HeritageSite) => void; onReset: () => void; onClose: () => void }) {
  const { t } = useLanguage();
  const { count, total } = getProgress(sites, visited);
  return <Dialog id="passportModal" titleId="passportTitle" title={t("My Walk")} panelClass="passport-panel" closeId="closePassportModal" closeLabel={t("Close my walk")} onClose={onClose}>
    <div className="walk-progress-summary"><strong>{count}<span> / {total}</span></strong><p id="passportInfo">{t("Must-visit sites explored")}</p><progress aria-label={t("Must-visit progress")} value={count} max={total || 1} /><small>{t("Progress stays on this device.")}</small></div>
    <div id="passportGrid" className="public-visited-list">{[...sites].sort((a,b) => Number(visited.includes(b.id)) - Number(visited.includes(a.id))).map(site => <button type="button" key={site.id} className="public-visited-item" onClick={() => onSelect(site)}><span>{site.name}</span><span className={visited.includes(site.id) ? "public-visit-state is-visited" : "public-visit-state"}>{visited.includes(site.id) ? <><Icon name="check" /> {t('Visited')}</> : t('Not visited')}</span></button>)}</div>
    <div className="passport-panel__actions"><button id="resetProgressBtn" className="ui-button ui-button--quiet reset-progress" type="button" disabled={!visited.length} onClick={() => { if (window.confirm(t('Clear visited sites on this device?'))) onReset(); }}>{t("Reset visited sites")}</button></div>
  </Dialog>;
}
