import { useState } from 'react';
import { useLanguage } from '../../services/language';
import type { HeritageSite, SiteCategory } from '../../types/domain';
import { Icon } from '../../components/ui/Icon';
import { Dialog } from '../../components/ui/Dialog';
import { searchSites } from './search';
export function SiteSearch({ sites, filter, visited = [], onSelect, onClose, loading, failed, onRetry }: { filter?: SiteCategory; visited?: string[]; sites: HeritageSite[]; onSelect: (site: HeritageSite) => void; onClose: () => void; loading: boolean; failed: boolean; onRetry: () => void }) {
  const { t } = useLanguage();
  const [query, setQuery] = useState('');
  const matches = searchSites(query.trim() || !filter ? sites : sites.filter(site => site.category === filter), query);
  return <Dialog id="searchModal" titleId="searchTitle" title={t("Explore the old city")} panelClass="search-panel" closeId="closeSearchModal" closeLabel={t("Close heritage sites")} onClose={onClose}>
    <label htmlFor="siteSearch" className="ui-field-label">{t("Find a heritage site")}</label>
    <input id="siteSearch" className="ui-field" type="search" placeholder={t("Name or landmark")} value={query} onChange={event => setQuery(event.target.value)} />
    {!loading && !failed && <p className="catalogue-count">{matches.length} {t(query.trim() ? "matching sites" : filter === "must_visit" ? "must-visit sites" : filter === "recommended" ? "recommended sites" : "heritage sites")}</p>}
    <div id="siteSearchResults" className="public-site-results" aria-live="polite">
      {loading ? <p>{t("Loading heritage sites…")}</p> : failed ? <button type="button" className="ui-button ui-button--secondary" onClick={onRetry}>{t("Retry loading sites")}</button> : matches.length ? matches.map(site => <button key={site.id} type="button" className="public-site-result" onClick={() => onSelect(site)}>{site.image && <img src={site.image} alt="" loading="lazy" />}<span><strong>{site.name}</strong><small>{site.built && site.built !== 'N/A' ? site.built : site.category === 'must_visit' ? t('Must visit') : t('Recommended')}{visited.includes(site.id) && ' · ' + t('Visited')}</small></span><Icon name="chevron" /></button>) : <p>{t("No matching heritage sites.")}</p>}
    </div>
  </Dialog>;
}
