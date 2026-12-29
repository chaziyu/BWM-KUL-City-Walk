import { useLayoutEffect, useRef, useState, type KeyboardEvent } from 'react';
import type { HeritageSite } from '../../types/domain';
import { Dialog } from '../../components/ui/Dialog';
import { Icon } from '../../components/ui/Icon';
import { buildWalkingDirectionsUrl } from '../../utils/google-maps';
import { readingParagraphs } from './reading';
import { SiteQuiz } from './SiteQuiz';
import { AiGuide } from './AiGuide';
import { useLanguage } from '../../services/language';

const TABS = [{ id: 'overview', label: 'Overview' }, { id: 'history', label: 'History' }, { id: 'discover', label: 'Discover' }] as const;
type Tab = typeof TABS[number]['id'];
export function SiteDetails({ site, visited, onToggle, onClose, onBack }: { site: HeritageSite; visited: boolean; onToggle: () => void; onClose: () => void; onBack?: () => void }) {
  const { t, language } = useLanguage();
  const [tab, setTab] = useState<Tab>('overview');
  const [expanded, setExpanded] = useState(false);
  const body = useRef<HTMLDivElement>(null);
  const scroll = useRef<Record<Tab, number>>({ overview: 0, history: 0, discover: 0 });
  const guide = site.visitor;
  const knownDate = site.built && site.built !== 'N/A';
  const knownArchitect = site.architects && site.architects !== 'N/A';
  const history = [site.info, site.info_more, site.flyer_text].filter((text): text is string => Boolean(text));
  const subtitle = site.category === 'must_visit' ? t('Must visit') : t('Recommended');
  useLayoutEffect(() => { if (body.current) body.current.scrollTop = scroll.current[tab]; }, [tab]);
  function changeTab(next: Tab) {
    if (next === tab) return;
    scroll.current[tab] = body.current?.scrollTop || 0;
    setTab(next);
    if (next !== 'overview') setExpanded(true);
  }
  function tabKeys(event: KeyboardEvent<HTMLButtonElement>, index: number) {
    let next = index;
    if (event.key === 'ArrowRight') next = (index + 1) % TABS.length;
    else if (event.key === 'ArrowLeft') next = (index + TABS.length - 1) % TABS.length;
    else if (event.key === 'Home') next = 0;
    else if (event.key === 'End') next = TABS.length - 1;
    else return;
    event.preventDefault();
    changeTab(TABS[next].id);
    document.getElementById('site-tab-' + TABS[next].id)?.focus();
  }
  const tabs = <div className="site-tab-bar">
    <div className="site-tabs" role="tablist" aria-label={t('Site details')}>
      {TABS.map((item, index) => <button key={item.id} id={'site-tab-' + item.id} type="button" role="tab"
        aria-selected={tab === item.id} aria-controls={'site-panel-' + item.id} tabIndex={tab === item.id ? 0 : -1}
        onClick={() => changeTab(item.id)} onKeyDown={event => tabKeys(event, index)}>{t(item.label)}</button>)}
    </div>
    <button className="site-expand ui-icon-button" type="button" aria-label={t(expanded ? 'Compact details' : 'Expand details')}
      aria-expanded={expanded} onClick={() => setExpanded(value => !value)}><Icon name={expanded ? 'minus' : 'plus'} /></button>
  </div>;
  const actions = <div className="site-support-actions">
    <a id="siteModalDirections" className="ui-button ui-button--primary" href={buildWalkingDirectionsUrl(...site.coordinates.marker)} target="_blank" rel="noopener noreferrer"><Icon name="directions" /> {t('Directions')}</a>
    <button id="siteModalCheckInBtn" className="ui-button ui-button--secondary" type="button" aria-pressed={visited} onClick={onToggle}><Icon name="check" /> {visited ? t('Visited') : t('Mark visited')}</button>
  </div>;
  return <Dialog id="siteModal" titleId="siteModalTitle" title={site.name} subtitle={subtitle} panelClass="site-sheet" closeId="closeSiteModal" closeLabel={t('Close site details')} onClose={onClose}
    leading={onBack && <button type="button" className="site-back ui-icon-button" aria-label={t('Back to catalogue')} onClick={onBack}><Icon name="chevron" /></button>}
    headerExtra={tabs} footer={actions} bodyRef={body} sheetSize={expanded ? 'expanded' : 'compact'}>
    <section id="site-panel-overview" className="site-tab-content" role="tabpanel" aria-labelledby="site-tab-overview" hidden={tab !== 'overview'} tabIndex={0}>
      <div className="site-overview-grid" data-has-image={Boolean(site.image)}>
      <div className="site-overview-visual">
        {site.image && <figure className="site-sheet__media"><img src={site.image} alt={site.name} /></figure>}
      </div>
      <div className="site-overview-copy">
      <section className="site-overview"><p id="siteModalInfo" className="site-lead">{guide?.summary || site.info}</p></section>
        {(knownDate || site.estimatedVisitMinutes) && <dl className="site-quick-facts">
          {knownDate && <div><dt>{t('Date:')}</dt><dd>{site.built}</dd></div>}
          {site.estimatedVisitMinutes && <div><dt>{t('Suggested visit')}</dt><dd>~{site.estimatedVisitMinutes} {t('min')}</dd></div>}
        </dl>}

      {(site.faq || guide?.tip || site.accessibilityNotes) && <section className="reading-section">
        <h3>{t('Before you visit')}</h3>
        {site.faq && <dl className="visit-facts">{site.faq.opening_hours && <><dt>{t('Access')}</dt><dd>{site.faq.opening_hours}</dd></>}{site.faq.ticket_fee && <><dt>{t('Admission')}</dt><dd>{site.faq.ticket_fee}</dd></>}</dl>}
        {(guide?.tip || site.faq?.tips) && <p className="visitor-tip"><strong>{t('Tip:')}</strong> {guide?.tip || site.faq?.tips}</p>}
        {site.accessibilityNotes && <p className="visitor-tip"><strong>{t('Accessibility:')}</strong> {site.accessibilityNotes}</p>}
        {site.faq && <small className="visit-note">{t('Visitor information may change. Check locally before entering.')}</small>}
      </section>}
      {guide && <section className="reading-section visitor-highlight"><h3><Icon name="locate" />{t('Look closely')}</h3><p>{guide.lookFor}</p></section>}
      </div>
      </div>
    </section>
    <section id="site-panel-history" className="site-tab-content" role="tabpanel" aria-labelledby="site-tab-history" hidden={tab !== 'history'} tabIndex={0}>
      {language !== 'en' && <small className="visit-note">{t('The original heritage records and quizzes remain in English.')}</small>}
      <div className="full-history reading-content" id="siteModalMoreContent">
        {knownArchitect && <p className="site-date"><strong>{t('Architects:')}</strong> {site.architects}</p>}
        {site.flyer_image && <img src={site.flyer_image} alt="Historical view" loading="lazy" />}
        {history.flatMap((text, index) => readingParagraphs(text).map((paragraph, i) => <p key={`${index}-${i}`}>{paragraph}</p>))}
      </div>
      {site.source && <p className="site-source">{t('Source:')} {site.source}</p>}
    </section>
    <section id="site-panel-discover" className="site-tab-content" role="tabpanel" aria-labelledby="site-tab-discover" hidden={tab !== 'discover'} tabIndex={0}>
      <div className="site-discover-grid">
        <AiGuide key={site.id + language} siteId={site.id} active={tab === 'discover'} />
        <div className="site-discover-quiz"><SiteQuiz key={site.id} quiz={site.quiz} /></div>
      </div>
      {language !== 'en' && <small className="visit-note">{t('The original heritage records and quizzes remain in English.')}</small>}
    </section>
  </Dialog>;
}
