import type { HeritageSite } from '../../types/domain';
import { Dialog } from '../../components/ui/Dialog';
import { getProgress } from './progress';
export function MyWalk({ sites, visited, onSelect, onReset, onClose }: { sites: HeritageSite[]; visited: string[]; onSelect: (site: HeritageSite) => void; onReset: () => void; onClose: () => void }) {
  const { count, total } = getProgress(sites, visited);
  return <Dialog id="passportModal" titleId="passportTitle" panelClass="passport-panel" closeId="closePassportModal" closeLabel="Close my walk" onClose={onClose}>
    <p className="ui-kicker">Your trail</p><h2 id="passportTitle" className="ui-title">My Walk</h2>
    <p id="passportInfo" className="ui-copy passport-panel__info">Visited {count} of {total} must-visit heritage sites.</p>
    <div id="passportGrid" className="public-visited-list">{sites.map(site => <button type="button" key={site.id} className="ui-button ui-button--secondary public-visited-item" onClick={() => onSelect(site)}><span>{site.name}</span><span className="public-visit-state">{visited.includes(site.id) ? 'Visited' : 'Not visited'}</span></button>)}</div>
    <div className="passport-panel__actions"><button id="resetProgressBtn" className="ui-button ui-button--quiet" type="button" disabled={!visited.length} onClick={() => { if (window.confirm('Clear visited sites on this device?')) onReset(); }}>Reset visited sites</button></div>
  </Dialog>;
}
