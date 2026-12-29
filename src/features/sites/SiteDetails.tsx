import type { HeritageSite } from '../../types/domain';
import { Dialog } from '../../components/ui/Dialog';
import { Icon } from '../../components/ui/Icon';
import { buildWalkingDirectionsUrl } from '../../utils/google-maps';
import { readingParagraphs } from './reading';
import { SiteQuiz } from './SiteQuiz';
import { AiGuide } from './AiGuide';
import { useLanguage } from '../../services/language';

export function SiteDetails({ site, visited, onToggle, onClose }: { site: HeritageSite; visited: boolean; onToggle: () => void; onClose: () => void }) {
  const { t, language } = useLanguage();
  const guide = site.visitor;
  const knownDate = site.built && site.built !== 'N/A';
  const knownArchitect = site.architects && site.architects !== 'N/A';
  const history = [site.info, site.info_more, site.flyer_text].filter((text): text is string => Boolean(text));
  const subtitle = [site.category === 'must_visit' ? t('Must visit') : t('Recommended'), site.estimatedVisitMinutes ? `~${site.estimatedVisitMinutes} min stop` : ''].filter(Boolean).join(' · ');
  return <Dialog id="siteModal" titleId="siteModalTitle" title={site.name} subtitle={subtitle} panelClass="site-sheet" closeId="closeSiteModal" closeLabel={t("Close site details")} onClose={onClose}>
    {site.image && <figure className="site-sheet__media"><img src={site.image} alt={site.name} /></figure>}
    <div className="site-support-actions">
      <a id="siteModalDirections" className="ui-button ui-button--primary" href={buildWalkingDirectionsUrl(...site.coordinates.marker)} target="_blank" rel="noopener noreferrer"><Icon name="directions" /> {t('Directions')}</a>
      <button id="siteModalCheckInBtn" className="ui-button ui-button--secondary" type="button" aria-pressed={visited} onClick={onToggle}><Icon name="check" /> {visited ? t('Visited') : t('Mark visited')}</button>
    </div>
    <section className="site-overview">
      {language !== 'en' && <small className="visit-note">{t('The original heritage records and quizzes remain in English.')}</small>}
      <p id="siteModalInfo" className="site-lead">{guide?.summary || site.info}</p>
      {knownDate && <p className="site-date"><strong>{t("Date:")}</strong> {site.built}</p>}
    </section>
    {guide && <section className="reading-section visitor-highlight"><h3>{t("Look closely")}</h3><p>{guide.lookFor}</p></section>}
    <SiteQuiz key={site.id} quiz={site.quiz} />
    <AiGuide key={site.id + language} siteId={site.id} />
    {(site.faq || guide?.tip || site.accessibilityNotes) && <section className="reading-section">
      <h3>{t("Before you visit")}</h3>
      {site.faq && <dl className="visit-facts">{site.faq.opening_hours && <><dt>{t("Access")}</dt><dd>{site.faq.opening_hours}</dd></>}{site.faq.ticket_fee && <><dt>{t("Admission")}</dt><dd>{site.faq.ticket_fee}</dd></>}</dl>}
      {(guide?.tip || site.faq?.tips) && <p className="visitor-tip"><strong>{t("Tip:")}</strong> {guide?.tip || site.faq?.tips}</p>}
      {site.accessibilityNotes && <p className="visitor-tip"><strong>{t("Accessibility:")}</strong> {site.accessibilityNotes}</p>}
      {site.faq && <small className="visit-note">{t("Visitor information may change. Check locally before entering.")}</small>}
    </section>}
    {(history.length > 0 || site.flyer_image) && <details className="reading-section full-history"><summary>{t("Read the full history")}</summary><div id="siteModalMoreContent" className="reading-content">
      {knownArchitect && <p className="site-date"><strong>{t("Architects:")}</strong> {site.architects}</p>}
      {site.flyer_image && <img src={site.flyer_image} alt="Historical view" loading="lazy" />}
      {history.flatMap((text, index) => readingParagraphs(text).map((paragraph, i) => <p key={`${index}-${i}`}>{paragraph}</p>))}
    </div></details>}
    {site.source && <p className="site-source">{t('Source:')} {site.source}</p>}
  </Dialog>;
}
