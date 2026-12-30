import { InlinePanelContext } from '../../components/ui/panel-context';
import { MyWalk } from '../../features/progress/MyWalk';
import { SiteSearch } from '../../features/sites/SiteSearch';
import { StoryWalks } from '../../features/trails/StoryWalks';
import type { HeritageSite, SiteCategory, TrailPlan } from '../../types/domain';
import type { PanelRoute } from '../navigation';

export function ExplorerPanel({
  kind,
  desktop,
  sites,
  filter,
  visited,
  loading,
  failed,
  onRetry,
  onSelect,
  onClose,
  onReset,
  onShowWalk,
}: {
  kind: NonNullable<PanelRoute>['kind'] | null;
  desktop: boolean;
  sites: HeritageSite[];
  filter: SiteCategory;
  visited: string[];
  loading: boolean;
  failed: boolean;
  onRetry: () => void;
  onSelect: (site: HeritageSite) => void;
  onClose: () => void;
  onReset: () => void;
  onShowWalk: (plan: TrailPlan) => void;
}) {
  return <InlinePanelContext.Provider value={desktop}>
    {kind === 'search' && <SiteSearch sites={sites} filter={filter} visited={visited} onSelect={onSelect} onClose={onClose} loading={loading} failed={failed} onRetry={onRetry} />}
    {kind === 'trails' && <StoryWalks sites={sites} onSelect={onSelect} onClose={onClose} onShowWalk={onShowWalk} />}
    {kind === 'progress' && <MyWalk sites={sites} visited={visited} onSelect={onSelect} onReset={onReset} onClose={onClose} />}
  </InlinePanelContext.Provider>;
}
