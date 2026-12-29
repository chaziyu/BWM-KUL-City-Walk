import { describe, expect, it, vi } from 'vitest';
import { readFileSync } from 'node:fs';
import { runInNewContext } from 'node:vm';

function setup(cached) {
  const handlers = {};
  const match = vi.fn().mockResolvedValue(cached);
  const fetch = vi.fn().mockResolvedValue({ network: true });
  const self = { location: { origin: 'https://example.test' }, addEventListener: (name, handler) => { handlers[name] = handler; } };
  runInNewContext(readFileSync('public/sw.js', 'utf8'), { self, caches: { open: async () => ({ match }) }, URL, fetch });
  const navigate = path => {
    const request = { method: 'GET', mode: 'navigate', url: 'https://example.test' + path };
    let promise;
    handlers.fetch({ request, respondWith(value) { promise = value; } });
    return promise;
  };
  return { navigate, match, fetch };
}
describe('PWA navigation on static asset hosts', () => {
  it('returns only the canonical cached root for offline navigation', async () => {
    const cached = { redirected: false };
    const { navigate, match, fetch } = setup(cached);
    expect(await navigate('/')).toBe(cached);
    expect(await navigate('/index.html')).toBe(cached);
    expect(match).toHaveBeenCalledWith('/');
    expect(fetch).not.toHaveBeenCalled();
  });
  it('never serves a cached followed redirect as a navigation response', async () => {
    const { navigate, fetch } = setup({ redirected: true });
    expect(await navigate('/')).toEqual({ network: true });
    expect(fetch).toHaveBeenCalledOnce();
  });
  it('falls back to the actual network navigation if the shell is missing', async () => {
    const { navigate, fetch } = setup(undefined);
    expect(await navigate('/index.html')).toEqual({ network: true });
    expect(fetch).toHaveBeenCalledWith(expect.objectContaining({ url: 'https://example.test/index.html' }));
  });
});
