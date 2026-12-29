import { Component, type ReactNode } from 'react';
export class MapErrorBoundary extends Component<{ children: ReactNode; onRetry: () => void }, { failed: boolean }> {
  state = { failed: false };
  static getDerivedStateFromError() { return { failed: true }; }
  render() {
    if (!this.state.failed) return this.props.children;
    return <div id="mapError" role="alert" className="public-map-error"><p>Unable to load the map. You can still browse heritage sites.</p><button type="button" className="ui-button ui-button--primary" onClick={this.props.onRetry}>Retry map</button></div>;
  }
}
