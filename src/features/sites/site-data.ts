import type { HeritageSite } from '../../types/domain';
import { createCatalogueLoader } from '../../services/catalogue';
export const loadSiteData = createCatalogueLoader<HeritageSite>(
  new URL('../../../data/sites.json', import.meta.url), 'heritage site data',
  site => ({ ...site, id: String(site.id) }),
);
