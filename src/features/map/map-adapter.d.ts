import type { HeritageSite, SiteCategory } from '../../types/domain';
export interface MapAdapter {
  initialize(): Promise<unknown>;
  destroy(): void;
  refresh(): void;
  filter(mode: SiteCategory): void;
  recenter(): void;
  locate(): void;
}
export function createMapAdapter(options: { container: HTMLElement; sites: HeritageSite[]; isVisited: (id: string) => boolean; onSelect: (site: HeritageSite) => void; onStatus: (message: string) => void }): MapAdapter;
