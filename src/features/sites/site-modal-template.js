export function createSiteModalTemplate() {
  return `<div id="siteModal" class="classic-modal-backdrop fixed inset-0 hidden" role="dialog" aria-modal="true" aria-labelledby="siteModalTitle">
        <div class="classic-modal-content site-sheet animate-fade-scale">
            <div class="site-sheet__media">
                <img id="siteModalImage" src="" alt="Heritage site">
                <button id="closeSiteModal" aria-label="Close site details" class="ui-icon-button site-sheet__close">×</button>
            </div>

            <div class="site-sheet__body">
                <div class="site-sheet__heading">
                    <span id="siteModalLabel" class="ui-kicker"></span>
                    <h2 id="siteModalTitle" class="ui-title">Site Title</h2>
                </div>

                

                <p id="siteModalInfo" class="site-sheet__intro">Site info loading...</p>

                <div id="siteModalMore" class="site-more">
                    <button id="siteModalMoreBtn" class="ui-button ui-button--quiet site-more__toggle">More information</button>
                    <div id="siteModalMoreContent" class="site-more__content hidden whitespace-pre-line"></div>
                </div>

                <button id="siteModalCheckInBtn" aria-pressed="false" class="ui-button ui-button--primary">
                    Mark as visited
                </button>

                

                <div class="site-support-actions">
                    <button id="siteModalDirections" class="ui-button ui-button--secondary site-support-actions__directions">Walking directions</button>
                    
                </div>

                

                <details id="siteModalQuizArea" class="site-quiz">
                    <summary>Optional heritage question</summary>
                    <p id="siteModalQuizQ" class="site-quiz__question"></p>
                    <p>Answer: <span id="siteModalQuizAnswer"></span></p>
                </details>
            </div>
        </div>
    </div>`;
}
