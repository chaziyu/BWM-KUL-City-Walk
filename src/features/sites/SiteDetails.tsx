import type { HeritageSite } from '../../types/domain';
import { Dialog } from '../../components/ui/Dialog';
import { Icon } from '../../components/ui/Icon';
import { buildWalkingDirectionsUrl } from '../../utils/google-maps.js';
import { readingParagraphs } from './reading';

export function SiteDetails({ site, visited, onToggle, onClose }: { site: HeritageSite; visited: boolean; onToggle: () => void; onClose: () => void }) {
  const guide = site.visitor;
  const knownDate = site.built && site.built !== 'N/A';
  const knownArchitect = site.architects && site.architects !== 'N/A';
  const history = [site.info, site.info_more, site.flyer_text].filter((text): text is string => Boolean(text));
  const subtitle = [site.category === 'must_visit' ? 'Must visit' : 'Recommended', site.estimatedVisitMinutes ? `~${site.estimatedVisitMinutes} min stop` : ''].filter(Boolean).join(' · ');
  return <Dialog id="siteModal" titleId="siteModalTitle" title={site.name} subtitle={subtitle} panelClass="site-sheet" closeId="closeSiteModal" closeLabel="Close site details" onClose={onClose}>
    {site.image && <figure className="site-sheet__media"><img src={site.image} alt={site.name} /></figure>}
    <div className="site-support-actions">
      <a id="siteModalDirections" className="ui-button ui-button--primary" href={buildWalkingDirectionsUrl(...site.coordinates.marker)} target="_blank" rel="noopener noreferrer"><Icon name="directions" /> Directions</a>
      <button id="siteModalCheckInBtn" className="ui-button ui-button--secondary" type="button" aria-pressed={visited} onClick={onToggle}><Icon name="check" /> {visited ? 'Visited' : 'Mark visited'}</button>
    </div>
    <section className="site-overview">
      <p id="siteModalInfo">{guide?.summary || site.info}</p>
      {knownDate && <p className="site-date"><strong>Date:</strong> {site.built}</p>}
    </section>
    {guide && <section className="reading-section visitor-highlight"><h3>Look for</h3><p>{guide.lookFor}</p></section>}
    {(site.faq || guide?.tip || site.accessibilityNotes) && <section className="reading-section">
      <h3>Before you visit</h3>
      {site.faq && <dl className="visit-facts">{site.faq.opening_hours && <><dt>Access</dt><dd>{site.faq.opening_hours}</dd></>}{site.faq.ticket_fee && <><dt>Admission</dt><dd>{site.faq.ticket_fee}</dd></>}</dl>}
      {(guide?.tip || site.faq?.tips) && <p className="visitor-tip"><strong>Tip:</strong> {guide?.tip || site.faq?.tips}</p>}
      {site.accessibilityNotes && <p className="visitor-tip"><strong>Accessibility:</strong> {site.accessibilityNotes}</p>}
      {site.faq && <small className="visit-note">Visitor information may change. Check locally before entering.</small>}
    </section>}
    {(history.length > 0 || site.flyer_image) && <details className="reading-section full-history"><summary>Read the full history</summary><div id="siteModalMoreContent" className="reading-content">
      {knownArchitect && <p className="site-date"><strong>Architects:</strong> {site.architects}</p>}
      {site.flyer_image && <img src={site.flyer_image} alt="Historical view" loading="lazy" />}
      {history.flatMap((text, index) => readingParagraphs(text).map((paragraph, i) => <p key={`${index}-${i}`}>{paragraph}</p>))}
    </div></details>}
    {site.quiz && <details id="siteModalQuizArea" className="reading-section"><summary>Did you know?</summary><div className="reading-content"><p>{site.quiz.q || site.quiz.question}</p><p><strong>Answer:</strong> {site.quiz.a || site.quiz.answer}</p></div></details>}
    {site.source && <p className="site-source">Source: {site.source}</p>}
  </Dialog>;
}
