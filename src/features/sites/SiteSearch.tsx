import { useState } from 'react';
import type { HeritageSite } from '../../types/domain';
import { Icon } from '../../components/ui/Icon';
import { Dialog } from '../../components/ui/Dialog';
import { searchSites } from './search';
export function SiteSearch({ sites, onSelect, onClose, loading, failed, onRetry }: { sites: HeritageSite[]; onSelect: (site: HeritageSite) => void; onClose: () => void; loading: boolean; failed: boolean; onRetry: () => void }) {
  const [query, setQuery] = useState('');
  const matches = searchSites(sites, query);
  return <Dialog id="searchModal" titleId="searchTitle" title="Heritage sites" panelClass="search-panel" closeId="closeSearchModal" closeLabel="Close heritage sites" onClose={onClose}>
    <label htmlFor="siteSearch" className="ui-field-label">Search by name</label>
    <input id="siteSearch" className="ui-field" type="search" placeholder="Search by name" value={query} onChange={event => setQuery(event.target.value)} />
    <div id="siteSearchResults" className="public-site-results" aria-live="polite">
      {loading ? <p>Loading heritage sites…</p> : failed ? <button type="button" className="ui-button ui-button--secondary" onClick={onRetry}>Retry loading sites</button> : matches.length ? matches.map(site => <button key={site.id} type="button" className="public-site-result" onClick={() => onSelect(site)}>{site.image && <img src={site.image} alt="" loading="lazy" />}<span><strong>{site.name}</strong><small>{site.category === 'must_visit' ? 'Must visit' : 'Recommended'}</small></span><Icon name="chevron" /></button>) : <p>No matching heritage sites.</p>}
    </div>
  </Dialog>;
}
