import type { HeritageSite } from '../../types/domain';
export function searchSites(sites: readonly HeritageSite[], query: string): HeritageSite[] {
  const tokens = query.normalize('NFKC').trim().toLocaleLowerCase().split(/\s+/).filter(Boolean);
  return sites.filter(site => {
    const content = [site.name, ...(site.aliases || []), ...(site.search_terms || [])].join(' ').normalize('NFKC').toLocaleLowerCase();
    return tokens.every(token => content.includes(token));
  });
}
