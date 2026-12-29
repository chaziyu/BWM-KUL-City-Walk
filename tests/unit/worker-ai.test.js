import { describe, expect, it, vi } from 'vitest';
import worker from '../../worker/index.mjs';
const req = (path, init) => new Request('https://example.test' + path, init);
describe('Cloudflare Worker AI binding', () => {
  it('reports binding availability without running inference', async () => {
    const run = vi.fn();
    const response = await worker.fetch(req('/api/ai/status'), { AI: { run } });
    expect(await response.json()).toEqual({ bound: true, publicInference: false });
    expect(response.headers.get('cache-control')).toBe('no-store');
    expect(run).not.toHaveBeenCalled();
  });
  it('rejects public inference and arbitrary API paths', async () => {
    const run = vi.fn();
    const env = { AI: { run }, AI_TEST_TOKEN: 'x'.repeat(32) };
    for (const headers of [{}, { Authorization: 'Bearer wrong' }]) {
      expect((await worker.fetch(req('/api/ai/smoke-test', { method: 'POST', headers }), env)).status).toBe(404);
    }
    expect((await worker.fetch(req('/api/ai/ask', { method: 'POST' }), env)).status).toBe(404);
    expect(run).not.toHaveBeenCalled();
  });
  it('allows only an authenticated fixed smoke test', async () => {
    const run = vi.fn().mockResolvedValue({ choices: [{ message: { content: 'READY' } }] });
    const token = 'x'.repeat(32);
    const response = await worker.fetch(req('/api/ai/smoke-test', { method: 'POST', headers: { Authorization: 'Bearer ' + token } }), { AI: { run }, AI_TEST_TOKEN: token });
    expect(response.status).toBe(200);
    expect(run).toHaveBeenCalledOnce();
    expect(run.mock.calls[0][0]).toBe('@cf/google/gemma-4-26b-a4b-it');
    expect(run.mock.calls[0][1].max_completion_tokens).toBe(32);
  });
  it('delegates non-API requests to static assets', async () => {
    const fetch = vi.fn().mockResolvedValue(new Response('static'));
    const request = req('/');
    expect(await (await worker.fetch(request, { ASSETS: { fetch } })).text()).toBe('static');
    expect(fetch).toHaveBeenCalledWith(request);
  });
});
