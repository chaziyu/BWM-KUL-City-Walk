import { useEffect, useState } from 'react';
import type { HeritageSite, Trail } from '../../types/domain';
import { Dialog } from '../../components/ui/Dialog';
import { loadTrailData } from './trail-data.js';
import { buildTrailPlan, getTrailById } from './trail-engine';

export function StoryWalks({ sites, onSelect, onClose }: { sites: HeritageSite[]; onSelect: (site: HeritageSite) => void; onClose: () => void }) {
  const [trails, setTrails] = useState<Trail[]>([]);
  const [trailId, setTrailId] = useState('');
  const [minutes, setMinutes] = useState(60);
  const [failed, setFailed] = useState(false);
  const [attempt, setAttempt] = useState(0);
  useEffect(() => {
    let active = true;
    setFailed(false);
    void loadTrailData().then(data => {
      if (!active) return;
      setTrails(data);
      setTrailId(current => current || data[0]?.id || '');
    }, () => { if (active) setFailed(true); });
    return () => { active = false; };
  }, [attempt]);
  const plan = buildTrailPlan(getTrailById(trails, trailId), sites, minutes);
  return <Dialog id="trailModal" titleId="trailTitle" panelClass="trail-panel" closeId="closeTrailModal" closeLabel="Close story walks" onClose={onClose}>
    <header className="trail-panel__header"><p className="ui-kicker">Story Walks</p><h2 id="trailTitle" className="ui-title">Choose a story to walk</h2><p className="ui-copy trail-panel__intro">Choose a theme and how much time you have.</p></header>
    <div className="trail-panel__controls">
      <label htmlFor="trailThemeSelect" className="ui-field-label">Story</label><select id="trailThemeSelect" className="ui-field trail-select" value={trailId} onChange={event => setTrailId(event.target.value)}>{trails.map(trail => <option key={trail.id} value={trail.id}>{trail.title} — {trail.theme}</option>)}</select>
      <fieldset className="trail-duration"><legend className="ui-field-label">Time available</legend><div className="trail-duration__tabs">{[30, 60, 90].map(value => <button type="button" className="trail-duration__button" key={value} aria-pressed={minutes === value} onClick={() => setMinutes(value)}>{value} min</button>)}</div></fieldset>
      <div id="trailSummary" className="trail-summary" aria-live="polite">{failed ? <button type="button" className="ui-button ui-button--secondary" onClick={() => setAttempt(value => value + 1)}>Retry story walks</button> : plan ? <><p className="trail-summary__meta">{plan.theme} · about {plan.estimatedMinutes} min · {plan.stops.length} stops</p><p className="trail-summary__copy">{plan.summary}</p></> : <p>Preparing your walk…</p>}</div>
    </div>
    <div className="trail-panel__route"><ol id="trailStops" className="trail-stop-list">{plan?.stops.map((stop, index) => <li className="trail-stop" key={stop.site.id}><button type="button" className="trail-stop__button" onClick={() => onSelect(stop.site)}><span className="trail-stop__marker">{index + 1}</span><span className="trail-stop__content"><strong className="trail-stop__title">{stop.site.name}</strong><span className="trail-stop__timing">{index > 0 && `${stop.walkMinutesFromPrevious} min walk · `}Explore about {stop.visitMinutes} min</span><span className="trail-stop__chapter">{stop.chapter}</span></span><span aria-hidden="true" className="trail-stop__chevron">›</span></button></li>)}</ol></div>
  </Dialog>;
}
