import type { Trail } from '../../types/domain';
import { createCatalogueLoader } from '../../services/catalogue';
export const loadTrailData = createCatalogueLoader<Trail>(
  new URL('../../../data/trails.json', import.meta.url), 'Story Walks',
);
