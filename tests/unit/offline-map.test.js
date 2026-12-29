import { describe, it, expect, vi, afterEach } from 'vitest';
import { tileList, validTemplate, offlineStyle, MAX_TILES, readMapPack, downloadMap, MAP_CACHE, readOfflineTile } from '../../src/services/offline-map';
afterEach(() => vi.unstubAllGlobals());
describe('bounded regional map', () => {
  it('enumerates unique tiles within explicit limits', () => {
    const tiles = tileList(12, 16);
    expect(tiles.length).toBeGreaterThan(0);
    expect(tiles.length).toBeLessThan(MAX_TILES);
    expect(new Set(tiles.map(t => [t.z,t.x,t.y].join('/'))).size).toBe(tiles.length);
    expect(() => tileList(12, 20)).toThrow();
  });
  it('only downloads OpenFreeMap vector tile templates', () => {
    expect(validTemplate('https://tiles.openfreemap.org/planet/latest/{z}/{x}/{y}.pbf')).toBe(true);
    expect(validTemplate('https://tile.openstreetmap.org/{z}/{x}/{y}.png')).toBe(false);
    expect(validTemplate('https://tiles.openfreemap.org.evil.example/planet/{z}/{x}/{y}.pbf')).toBe(false);
  });
  it('renders a self-contained style without external resources', () => {
    vi.stubGlobal('location', { origin: 'https://example.test' });
    const style = offlineStyle({ minzoom:12,maxzoom:14,bytes:10,tileCount:10,version:1,createdAt:1 });
    expect(style.sources.local.tiles).toEqual(['bwm-offline://tiles/{z}/{x}/{y}.pbf']);
    expect(style.glyphs).toBeUndefined();
    expect(style.sprite).toBeUndefined();
    expect(style.layers.some(layer => layer.type === 'line')).toBe(true);
  });
  it('does not advertise a partial pack', async () => {
    vi.stubGlobal('location', { origin: 'https://example.test' });
    vi.stubGlobal('caches', { has: async () => true, open: async () => ({ match: async () => undefined }) });
    expect(await readMapPack()).toBeNull();
  });
});

describe('offline download transaction', () => {
  function setup(fail = false) {
    const records = new Map();
    const cache = { match: async key => records.get(key)?.clone(), put: async (key, response) => { records.set(key, response.clone()); } };
    vi.stubGlobal('location', { origin: 'https://example.test' });
    vi.stubGlobal('navigator', { serviceWorker: { controller: {} } });
    vi.stubGlobal('window', { dispatchEvent: () => true });
    vi.stubGlobal('caches', { has: async () => records.size > 0, open: async () => cache, delete: async () => { records.clear(); return true; } });
    const fetcher = vi.fn(async url => {
      if (url.endsWith('/planet')) return Response.json({ tiles: ['https://tiles.openfreemap.org/planet/latest/{z}/{x}/{y}.pbf'], minzoom: 12, maxzoom: 14 });
      return new Response(new Uint8Array([1,2,3]), { status: fail ? 503 : 200 });
    });
    vi.stubGlobal('fetch', fetcher);
    return { records, fetcher };
  }
  it('stores a complete pack, reuses it and stays within one request at a time', async () => {
    const { records, fetcher } = setup();
    const progress = vi.fn();
    const pack = await downloadMap(new globalThis.AbortController().signal, progress);
    expect(pack.tileCount).toBe(tileList(12,14).length);
    expect(pack.bytes).toBe(pack.tileCount * 3);
    expect(records.size).toBe(pack.tileCount + 1);
    expect(await readMapPack()).toEqual(pack);
    const tile = tileList(12,14)[0];
    const result = await readOfflineTile('bwm-offline://tiles/' + tile.z + '/' + tile.x + '/' + tile.y + '.pbf', new globalThis.AbortController().signal);
    expect([...new Uint8Array(result.data)]).toEqual([1,2,3]);
    expect(progress).toHaveBeenLastCalledWith(pack.tileCount,pack.tileCount);
    await downloadMap(new globalThis.AbortController().signal, progress);
    expect(fetcher).toHaveBeenCalledTimes(pack.tileCount + 1);
  });
  it('removes an incomplete pack on provider failure', async () => {
    const { records } = setup(true);
    await expect(downloadMap(new globalThis.AbortController().signal, () => {})).rejects.toThrow();
    expect(records.size).toBe(0);
    expect(await readMapPack()).toBeNull();
    expect(MAP_CACHE).toBe('bwm-kul-offline-map-v1');
  });
});
