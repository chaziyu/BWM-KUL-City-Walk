import type { HeritageSite } from '../../types/domain';
import { Dialog } from '../../components/ui/Dialog';
import { Icon } from '../../components/ui/Icon';
import { buildWalkingDirectionsUrl } from '../../utils/google-maps.js';

export function SiteDetails({ site, visited, onToggle, onClose }: { site: HeritageSite; visited: boolean; onToggle: () => void; onClose: () => void }) {
  const history = site.info_more || site.flyer_text || site.flyer_image;
  return <Dialog id="siteModal" titleId="siteModalTitle" title={site.name} subtitle={site.category === 'must_visit' ? 'Must visit' : 'Recommended'} panelClass="site-sheet" closeId="closeSiteModal" closeLabel="Close site details" onClose={onClose}>
    {site.image && <figure className="site-sheet__media"><img src={site.image} alt={site.name} /></figure>}
    <div className="site-support-actions">
      <a id="siteModalDirections" className="ui-button ui-button--primary" href={buildWalkingDirectionsUrl(...site.coordinates.marker)} target="_blank" rel="noopener noreferrer"><Icon name="directions" /> Directions</a>
      <button id="siteModalCheckInBtn" className="ui-button ui-button--secondary" type="button" aria-pressed={visited} onClick={onToggle}><Icon name="check" /> {visited ? 'Visited' : 'Mark visited'}</button>
    </div>
    <section className="reading-section"><h3>About this site</h3><p id="siteModalInfo">{site.info}</p></section>
    {site.faq && <section className="reading-section"><h3>Plan your visit</h3><dl className="visit-facts">{site.faq.opening_hours && <><dt>Hours</dt><dd>{site.faq.opening_hours}</dd></>}{site.faq.ticket_fee && <><dt>Admission</dt><dd>{site.faq.ticket_fee}</dd></>}{site.faq.tips && <><dt>Tip</dt><dd>{site.faq.tips}</dd></>}</dl></section>}
    {site.accessibilityNotes && <section className="reading-section"><h3>Accessibility</h3><p>{site.accessibilityNotes}</p></section>}
    {history && <details className="reading-section"><summary>History and architecture</summary><div id="siteModalMoreContent" className="reading-content">{site.info_more && <p>{site.info_more}</p>}{site.flyer_image && <img src={site.flyer_image} alt="Historical view" loading="lazy" />}{site.flyer_text && <p>{site.flyer_text}</p>}</div></details>}
    {site.quiz && <details id="siteModalQuizArea" className="reading-section"><summary>Did you know?</summary><div className="reading-content"><p>{site.quiz.q || site.quiz.question}</p><p><strong>Answer:</strong> {site.quiz.a || site.quiz.answer}</p></div></details>}
    {site.source && <p className="site-source">Source: {site.source}</p>}
  </Dialog>;
}
