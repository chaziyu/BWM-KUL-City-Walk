import { useEffect, useState } from 'react';
import { useLanguage } from '../../services/language';
import type { HeritageSite, Trail, TrailPlan } from '../../types/domain';
import { Dialog } from '../../components/ui/Dialog';
import { loadTrailData } from './trail-data';
import { buildTrailPlan, getTrailById } from './trail-engine';

export function StoryWalks({ sites, onSelect, onClose, onShowWalk }: { onShowWalk: (plan: TrailPlan) => void; sites: HeritageSite[]; onSelect: (site: HeritageSite) => void; onClose: () => void }) {
  const { t } = useLanguage();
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
  return <Dialog id="trailModal" titleId="trailTitle" title={t("Choose your walk")} panelClass="trail-panel" closeId="closeTrailModal" closeLabel={t("Close story walks")} onClose={onClose}>
    <p className="ui-copy trail-panel__intro">{t("Follow a story through the streets of Kuala Lumpur, at your own pace.")}</p>
    <div className="trail-panel__controls">
      <label htmlFor="trailThemeSelect" className="ui-field-label">{t("Story")}</label><select id="trailThemeSelect" className="ui-field trail-select" value={trailId} onChange={event => setTrailId(event.target.value)}>{trails.map(trail => <option key={trail.id} value={trail.id}>{trail.title} — {trail.theme}</option>)}</select>
      <fieldset className="trail-duration"><legend className="ui-field-label">{t("Time available")}</legend><div className="trail-duration__tabs">{[30, 60, 90].map(value => <button type="button" className="trail-duration__button" key={value} aria-pressed={minutes === value} onClick={() => setMinutes(value)}><strong>{value}</strong> <span>min</span></button>)}</div></fieldset>
      <div id="trailSummary" className="trail-summary" aria-live="polite">{failed ? <button type="button" className="ui-button ui-button--secondary" onClick={() => setAttempt(value => value + 1)}>{t("Retry story walks")}</button> : plan ? <><p className="trail-summary__meta">About {plan.estimatedMinutes} min · {plan.stops.length} stops</p><p className="trail-summary__copy">{plan.summary}</p><button id="showWalkOnMap" type="button" className="ui-button ui-button--primary walk-map-button" disabled={!plan.stops.length} onClick={() => onShowWalk(plan)}>{t("Show walk on map")}</button></> : <p>{t("Preparing your walk…")}</p>}</div>
    </div>
    <div className="trail-panel__route"><h3 className="walk-stops-title">{t("Your stops")}</h3><ol id="trailStops" className="trail-stop-list">{plan?.stops.map((stop, index) => <li className="trail-stop" key={stop.site.id}><button type="button" className="trail-stop__button" onClick={() => onSelect(stop.site)}><span className="trail-stop__marker">{index + 1}</span><span className="trail-stop__content"><strong className="trail-stop__title">{stop.site.name}</strong><span className="trail-stop__timing">{index > 0 && `${stop.walkMinutesFromPrevious} min walk · `}Explore about {stop.visitMinutes} min</span><span className="trail-stop__chapter">{stop.chapter}</span></span><span aria-hidden="true" className="trail-stop__chevron">›</span></button></li>)}</ol></div>
  </Dialog>;
}
