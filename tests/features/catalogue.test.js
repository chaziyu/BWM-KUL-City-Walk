import { afterEach, describe, expect, it, vi } from 'vitest';
import { createCatalogueLoader } from '../../src/services/catalogue';
afterEach(() => vi.unstubAllGlobals());
describe('catalogue loader', () => {
  it('deduplicates simultaneous loads and caches successful data', async () => {
    const fetchMock = vi.fn().mockResolvedValue({ ok: true, json: async () => [{ id: '1' }] });
    vi.stubGlobal('fetch', fetchMock);
    const load = createCatalogueLoader(new URL('https://example.invalid/catalogue.json'), 'test');
    const first = load();
    expect(load()).toBe(first);
    expect(await first).toEqual([{ id: '1' }]);
    await load();
    expect(fetchMock).toHaveBeenCalledOnce();
  });
  it('rejects invalid data and allows a retry', async () => {
    const fetchMock = vi.fn().mockResolvedValueOnce({ ok: true, json: async () => ({}) }).mockResolvedValueOnce({ ok: true, json: async () => [] });
    vi.stubGlobal('fetch', fetchMock);
    const load = createCatalogueLoader(new URL('https://example.invalid/catalogue.json'), 'test');
    await expect(load()).rejects.toThrow('Invalid test catalogue');
    await expect(load()).resolves.toEqual([]);
  });
});
