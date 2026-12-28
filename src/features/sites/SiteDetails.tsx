import type { HeritageSite } from '../../types/domain';
import { Dialog } from '../../components/ui/Dialog';
import { buildWalkingDirectionsUrl } from '../../utils/google-maps.js';

export function SiteDetails({ site, visited, onToggle, onClose }: { site: HeritageSite; visited: boolean; onToggle: () => void; onClose: () => void }) {
  const more = site.info_more || site.flyer_text || site.flyer_image || site.faq || site.accessibilityNotes;
  return <Dialog id="siteModal" titleId="siteModalTitle" panelClass="site-sheet" closeId="closeSiteModal" closeLabel="Close site details" closeClass="site-sheet__close" onClose={onClose}>
    {site.image && <div className="site-sheet__media"><img src={site.image} alt={site.name} /></div>}
    <div className="site-sheet__body">
      <div className="site-sheet__heading"><span className="ui-kicker">{site.category === 'must_visit' ? 'Must visit' : 'Recommended'}</span><h2 id="siteModalTitle" className="ui-title">{site.name}</h2></div>
      <p id="siteModalInfo" className="site-sheet__intro">{site.info}</p>
      {more && <details className="site-more"><summary className="ui-button ui-button--quiet site-more__toggle">More information</summary><div id="siteModalMoreContent" className="site-more__content whitespace-pre-line">
        {site.info_more && <p>{site.info_more}</p>}
        {site.flyer_image && <img src={site.flyer_image} alt="Historical view" loading="lazy" />}
        {site.flyer_text && <p>{site.flyer_text}</p>}
        {site.faq && <dl>{site.faq.opening_hours && <><dt>Hours</dt><dd>{site.faq.opening_hours}</dd></>}{site.faq.ticket_fee && <><dt>Fee</dt><dd>{site.faq.ticket_fee}</dd></>}{site.faq.tips && <><dt>Tip</dt><dd>{site.faq.tips}</dd></>}</dl>}
        {site.accessibilityNotes && <p>{site.accessibilityNotes}</p>}
        {site.source && <p>Source: {site.source}</p>}
      </div></details>}
      <button id="siteModalCheckInBtn" className="ui-button ui-button--primary" type="button" aria-pressed={visited} onClick={onToggle}>{visited ? 'Mark as not visited' : 'Mark as visited'}</button>
      <div className="site-support-actions"><a id="siteModalDirections" className="ui-button ui-button--secondary" href={buildWalkingDirectionsUrl(...site.coordinates.marker)} target="_blank" rel="noopener noreferrer">Walking directions</a></div>
      {site.quiz && <details id="siteModalQuizArea" className="site-quiz"><summary>Optional heritage question</summary><p className="site-quiz__question">{site.quiz.q || site.quiz.question}</p><p>Answer: {site.quiz.a || site.quiz.answer}</p></details>}
    </div>
  </Dialog>;
}
