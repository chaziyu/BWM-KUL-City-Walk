export type Basemap = 'vector' | 'offline' | 'raster';
export type MapState = { active: Basemap | null; pending: Basemap | null; packId: number | null; online: boolean; initialized: boolean; upgrade: boolean };
export const initialMapState: MapState = { active: null, pending: null, packId: null, online: true, initialized: false, upgrade: false };
type Event =
  | { type: 'environment'; checked: boolean; packId: number | null; online: boolean }
  | { type: 'ready' | 'failed'; layer: Basemap }
  | { type: 'retry' };
function request(state: MapState, layer: Basemap, upgrade = false): MapState {
  return { ...state, pending: state.active === layer ? null : layer, upgrade };
}
export function basemapState(state: MapState, event: Event): MapState {
  if (event.type === 'environment') {
    if (!event.checked) return state;
    const { packId, online } = event;
    const next = { ...state, initialized: true, packId, online };
    if (!state.initialized) return request(next, packId !== null ? 'offline' : 'vector', packId !== null && online);
    if (packId !== state.packId) {
      // A newly downloaded pack is the immediate target, even on a healthy network.
      // Do not throw away a working online renderer until the local map is ready.
      if (packId !== null) return request(next, 'offline', online && state.active !== 'vector');
      return request(next, 'vector');
    }
    if (!online && state.online && packId !== null) return request(next, 'offline');
    if (online && !state.online) {
      if (state.pending === 'offline') return { ...next, upgrade: true };
      return request(next, 'vector');
    }
    return state;
  }
  if (event.type === 'retry') {
    return request(state, state.packId !== null && !state.online ? 'offline' : 'vector');
  }
  const layer = event.layer;
  if (event.type === 'ready') {
    if (state.pending !== layer) return state;
    const next = { ...state, active: layer, pending: null, upgrade: false };
    return layer === 'offline' && state.upgrade && state.online ? request(next, 'vector') : next;
  }
  if (state.pending !== layer && state.active !== layer) return state;
  // A failed candidate never displaces a healthy active layer.
  if (state.pending === layer && state.active) {
    if (state.active === 'offline' && layer === 'vector' && state.packId === null) return request(state, 'raster');
    return { ...state, pending: null, upgrade: false };
  }
  if (state.active === layer && state.pending) return state;
  if (layer === 'vector') return request(state, state.packId !== null ? 'offline' : 'raster');
  if (layer === 'offline') return request(state, 'raster');
  return { ...state, pending: null, upgrade: false };
}
