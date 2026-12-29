import type { StyleSpecification } from 'maplibre-gl';
import { VECTOR_ATTRIBUTION } from '../features/map/basemap';

export const MAP_CACHE = 'bwm-kul-offline-map-v1';
export const PHOTO_CACHE = 'bwm-kul-photos-v1';
const PROVIDER = 'https://tiles.openfreemap.org';
const TILEJSON = PROVIDER + '/planet';
export const MAX_BYTES = 40 * 1024 * 1024;
export const MAX_TILES = 1500;
const BOUNDS: [number, number, number, number] = [101.65, 3.11, 101.74, 3.19];
type Tile = { z: number; x: number; y: number };
export type MapPack = { version: 1; minzoom: number; maxzoom: number; bytes: number; tileCount: number; createdAt: number };
const url = (path: string) => new URL(path, globalThis.location.origin).href;
const manifest = () => url('/offline-map/manifest');
const tileKey = ({z,x,y}: Tile) => url('/offline-map/tiles/' + z + '/' + x + '/' + y + '.pbf');
let downloading = false;
export function tileList(minzoom: number, maxzoom: number): Tile[] {
  if (!Number.isInteger(minzoom) || !Number.isInteger(maxzoom) || minzoom < 12 || maxzoom > 16 || minzoom > maxzoom) throw new Error('Invalid offline zoom range');
  const tiles: Tile[] = [];
  for (let z = minzoom; z <= maxzoom; z++) {
    const n = 2 ** z;
    const x = (lon: number) => Math.floor((lon + 180) / 360 * n);
    const y = (lat: number) => Math.floor((1 - Math.asinh(Math.tan(lat * Math.PI / 180)) / Math.PI) / 2 * n);
    for (let tx = Math.max(0, x(BOUNDS[0]) - 1); tx <= Math.min(n - 1, x(BOUNDS[2]) + 1); tx++) {
      for (let ty = Math.max(0, y(BOUNDS[3]) - 1); ty <= Math.min(n - 1, y(BOUNDS[1]) + 1); ty++) tiles.push({ z, x: tx, y: ty });
    }
  }
  if (tiles.length > MAX_TILES) throw new Error('Offline tile limit exceeded');
  return tiles;
}
export async function readMapPack(): Promise<MapPack | null> {
  try {
    if (!globalThis.caches) return null;
    const cache = await caches.open(MAP_CACHE);
    const response = await cache.match(manifest());
    if (!response) return null;
    const data: MapPack = await response.json();
    if (data.version !== 1 || !Number.isFinite(data.createdAt) || !Number.isInteger(data.bytes) ||
      data.bytes < 0 || data.bytes > MAX_BYTES || data.tileCount !== tileList(data.minzoom, data.maxzoom).length) return null;
    return data;
  } catch { return null; }
}
export function validTemplate(template: unknown): template is string {
  if (typeof template !== 'string' || !['{z}', '{x}', '{y}'].every(key => template.includes(key))) return false;
  try {
    const parsed = new URL(template);
    return parsed.origin === PROVIDER && !parsed.username && !parsed.password && parsed.pathname.startsWith('/planet/');
  } catch { return false; }
}
async function readBounded(response: Response, remaining: number): Promise<Uint8Array<ArrayBuffer>> {
  if (!response.ok || !response.body) throw new Error('Map download failed');
  const reader = response.body.getReader();
  const chunks: Uint8Array[] = [];
  let length = 0;
  try {
    while (true) {
      const { done, value } = await reader.read();
      if (done) break;
      length += value.byteLength;
      if (length > remaining) { await reader.cancel(); throw new Error('Offline size limit exceeded'); }
      chunks.push(value);
    }
  } finally { reader.releaseLock(); }
  const bytes = new Uint8Array(length);
  let offset = 0;
  for (const chunk of chunks) { bytes.set(chunk, offset); offset += chunk.length; }
  return bytes;
}
async function download(signal: AbortSignal, progress: (done: number, total: number) => void): Promise<MapPack> {
  if (downloading || !globalThis.caches || !navigator.serviceWorker?.controller) throw new Error('Offline storage unavailable');
  downloading = true;
  try {
    const existing = await readMapPack();
    if (existing) return existing;
    const estimate = await navigator.storage?.estimate?.().catch(() => undefined);
    if (estimate?.quota && estimate.usage !== undefined && estimate.quota - estimate.usage < MAX_BYTES + 5 * 1024 * 1024) throw new Error('Not enough device storage');
    const metadata = await fetch(TILEJSON, { signal, cache: 'no-store', redirect: 'error' });
    if (!metadata.ok) throw new Error('Map metadata unavailable');
    const data = JSON.parse(new TextDecoder().decode(await readBounded(metadata, 256 * 1024)));
    const template = data.tiles?.[0];
    if (!validTemplate(template) || (data.scheme && data.scheme !== 'xyz') ||
      !Number.isInteger(data.maxzoom) || data.maxzoom < 14) throw new Error('Unsupported map metadata');
    const minzoom = Math.max(12, Number.isInteger(data.minzoom) ? data.minzoom : 0);
    const maxzoom = Math.min(16, data.maxzoom);
    const tiles = tileList(minzoom, maxzoom);
    await caches.delete(MAP_CACHE);
    const cache = await caches.open(MAP_CACHE);
    let bytes = 0;
    progress(0, tiles.length);
    // Explicit, small area download. One request at a time; stop on ANY error or quota limit.
    for (let index = 0; index < tiles.length; index++) {
      if (signal.aborted) throw new Error('Download cancelled');
      const tile = tiles[index];
      const source = template.replaceAll('{z}', String(tile.z)).replaceAll('{x}', String(tile.x)).replaceAll('{y}', String(tile.y));
      const response = await fetch(source, { signal, cache: 'no-store', redirect: 'error' });
      if (!response.ok) throw new Error('Map provider unavailable');
      const body = await readBounded(response, MAX_BYTES - bytes);
      bytes += body.byteLength;
      await cache.put(tileKey(tile), new Response(body, { headers: { 'Content-Type': 'application/vnd.mapbox-vector-tile' } }));
      progress(index + 1, tiles.length);
    }
    if (signal.aborted) throw new Error('Download cancelled');
    const pack: MapPack = { version: 1, minzoom, maxzoom, bytes, tileCount: tiles.length, createdAt: Date.now() };
    await cache.put(manifest(), new Response(JSON.stringify(pack), { headers: { 'Content-Type': 'application/json' } }));
    // Ask for best-effort durable storage after the explicit download; the
    // browser may decline (especially private browsing). No extra permission
    // or denial is required for using the pack during the current session.
    if (navigator.storage?.persist) void navigator.storage.persist().catch(() => false);
    window.dispatchEvent(new Event('bwm-offline-map-change'));
    return pack;
  } catch (error) {
    // An incomplete pack is never advertised as usable.
    await caches.delete(MAP_CACHE).catch(() => false);
    throw error;
  } finally { downloading = false; }
}
export async function downloadMap(signal: AbortSignal, progress: (done: number, total: number) => void) {
  // Web Locks also serialize explicit downloads in separate tabs where available.
  if (navigator.locks) return navigator.locks.request(MAP_CACHE, { signal }, () => download(signal, progress));
  return download(signal, progress);
}
export async function clearMap() {
  const remove = async () => {
    if (downloading) throw new Error('Download in progress');
    await caches.delete(MAP_CACHE);
    window.dispatchEvent(new Event('bwm-offline-map-change'));
  };
  if (navigator.locks) return navigator.locks.request(MAP_CACHE, remove);
  return remove();
}
export function offlineStyle(pack: MapPack): StyleSpecification {
  // Deliberately independent of remote styles, glyphs and sprites. Heritage labels
  // are still provided by the existing local Leaflet marker layer.
  return { version: 8, sources: { local: {
    type: 'vector', tiles: ['bwm-offline://tiles/{z}/{x}/{y}.pbf'],
    minzoom: pack.minzoom, maxzoom: pack.maxzoom, bounds: BOUNDS, attribution: VECTOR_ATTRIBUTION,
  } }, layers: [
    { id: 'background', type: 'background', paint: { 'background-color': '#f4f1e7' } },
    { id: 'landcover', type: 'fill', source: 'local', 'source-layer': 'landcover', paint: { 'fill-color': '#e2e8d7' } },
    { id: 'park', type: 'fill', source: 'local', 'source-layer': 'park', paint: { 'fill-color': '#d7e4ca', 'fill-opacity': .7 } },
    { id: 'water', type: 'fill', source: 'local', 'source-layer': 'water', paint: { 'fill-color': '#acd0dc' } },
    { id: 'waterway', type: 'line', source: 'local', 'source-layer': 'waterway', paint: { 'line-color': '#acd0dc', 'line-width': 2 } },
    { id: 'building', type: 'fill', source: 'local', 'source-layer': 'building', paint: { 'fill-color': '#d7d1c3', 'fill-outline-color': '#c4bdb0' } },
    { id: 'roads-outline', type: 'line', source: 'local', 'source-layer': 'transportation', paint: { 'line-color': '#c8c4b8', 'line-width': ['interpolate', ['linear'], ['zoom'], 12, 1, 17, 7, 20, 18] } },
    { id: 'roads', type: 'line', source: 'local', 'source-layer': 'transportation', paint: { 'line-color': '#ffffff', 'line-width': ['interpolate', ['linear'], ['zoom'], 12, .5, 17, 5, 20, 15] } },
  ] };
}

/** Read vector bytes directly from Cache Storage, without an HTTP round trip
 * or waiting for a service worker to take control after navigation. */
export async function readOfflineTile(resource: string, signal: AbortSignal): Promise<{ data: ArrayBuffer }> {
  const match = /^bwm-offline:\/\/tiles\/(\d+)\/(\d+)\/(\d+)\.pbf$/.exec(resource);
  if (!match) throw new Error('Invalid offline tile URL');
  signal.throwIfAborted();
  const [, z, x, y] = match;
  const cache = await caches.open(MAP_CACHE);
  const response = await cache.match(tileKey({ z: Number(z), x: Number(x), y: Number(y) }));
  if (!response?.ok) throw new Error('Offline tile unavailable');
  const data = await response.arrayBuffer();
  signal.throwIfAborted();
  return { data };
}
