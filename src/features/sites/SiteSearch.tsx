import { useState } from 'react';
import type { HeritageSite } from '../../types/domain';
import { Dialog } from '../../components/ui/Dialog';
import { searchSites } from './search';
export function SiteSearch({ sites, onSelect, onClose, loading, failed, onRetry }: { sites: HeritageSite[]; onSelect: (site: HeritageSite) => void; onClose: () => void; loading: boolean; failed: boolean; onRetry: () => void }) {
  const [query, setQuery] = useState('');
  const matches = searchSites(sites, query);
  return <Dialog id="searchModal" titleId="searchTitle" panelClass="trail-panel" closeId="closeSearchModal" closeLabel="Close heritage sites" onClose={onClose}>
    <header className="trail-panel__header"><h2 id="searchTitle" className="ui-title">Heritage sites</h2></header>
    <label htmlFor="siteSearch" className="ui-field-label">Search sites</label>
    <input id="siteSearch" className="ui-field" type="search" placeholder="Search by name" value={query} onChange={event => setQuery(event.target.value)} />
    <div id="siteSearchResults" className="public-site-results" aria-live="polite">
      {loading ? <p>Loading heritage sites…</p> : failed ? <button type="button" className="ui-button ui-button--secondary" onClick={onRetry}>Retry loading sites</button> : matches.length ? matches.map(site => <button key={site.id} type="button" className="ui-button ui-button--quiet public-site-result" onClick={() => onSelect(site)}>{site.name}</button>) : <p>No matching heritage sites.</p>}
    </div>
  </Dialog>;
}
