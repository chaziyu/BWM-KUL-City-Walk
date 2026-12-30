import type { ReactNode } from 'react';

export function AppShell({
  desktop,
  sidebarOpen,
  header,
  navigation,
  explorer,
  map,
  children,
}: {
  desktop: boolean;
  sidebarOpen: boolean;
  header: ReactNode;
  navigation: ReactNode;
  explorer: ReactNode;
  map: ReactNode;
  children: ReactNode;
}) {
  return <div className={`app-frame${sidebarOpen ? ' sidebar-open' : ''}`}>
    {header}
    <main className="exploration-workspace" aria-label="Heritage exploration">
      <aside className="exploration-sidebar" aria-label="Explore heritage">
        {navigation}
        <div id="explorationPanel" className="exploration-panel" inert={desktop && !sidebarOpen}>
          {explorer}
        </div>
      </aside>
      <div className="map-region">{map}</div>
    </main>
    {children}
  </div>;
}
