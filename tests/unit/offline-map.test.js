import { describe, it, expect, vi, afterEach } from 'vitest';
import { tileList, validTemplate, offlineStyle, MAX_TILES, readMapPack } from '../../src/services/offline-map';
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
    expect(style.sources.local.tiles).toEqual(['https://example.test/offline-map/tiles/{z}/{x}/{y}.pbf']);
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
