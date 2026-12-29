import { MODEL, json, publicReady, askGuide, extractAnswer } from './guide.mjs';
export { HeritageAiGuard } from './guide.mjs';

async function authorized(request, secret) {
  if (typeof secret !== 'string' || secret.length < 32) return false;
  const value = request.headers.get('Authorization') || '';
  if (!value.startsWith('Bearer ') || value.length > 1024) return false;
  const encoder = new globalThis.TextEncoder();
  const hash = async text => new Uint8Array(await globalThis.crypto.subtle.digest('SHA-256', encoder.encode(text)));
  const [provided, expected] = await Promise.all([hash(value.slice(7)), hash(secret)]);
  let difference = 0;
  for (let i = 0; i < expected.length; i++) difference |= provided[i] ^ expected[i];
  return difference === 0;
}

export default {
  async fetch(request, env) {
    const { pathname } = new globalThis.URL(request.url);
    if (pathname === '/api/ai/status') {
      if (request.method !== 'GET') return json({ error: 'Method not allowed' }, 405, { Allow: 'GET' });
      const enabled = publicReady(env);
      return json({ bound: typeof env.AI?.run === 'function', publicInference: enabled, ...(enabled ? { siteKey: env.TURNSTILE_SITE_KEY } : {}) });
    }
    if (pathname === '/api/ai/ask') return askGuide(request, env);
    if (pathname === '/api/ai/smoke-test') {
      if (request.method !== 'POST') return json({ error: 'Method not allowed' }, 405, { Allow: 'POST' });
      // Disabled unless an operator supplies a strong secret via Cloudflare.
      // Never accept user prompts or run inference from a public request.
      if (publicReady(env) || !await authorized(request, env.AI_TEST_TOKEN)) return json({ error: 'Not found' }, 404);
      if (typeof env.AI?.run !== 'function') return json({ error: 'AI binding unavailable' }, 503);
      try {
        const result = await env.AI.run(MODEL, {
          messages: [{ role: 'user', content: 'Reply with the word READY.' }],
          max_completion_tokens: 32,
          chat_template_kwargs: { enable_thinking: false },
        });
        if (!extractAnswer(result)) return json({ error: 'Inference returned no answer' }, 503);
        return json({ ok: true, model: MODEL });
      } catch {
        return json({ error: 'Inference unavailable' }, 503);
      }
    }
    if (pathname === '/api' || pathname.startsWith('/api/')) return json({ error: 'Not found' }, 404);
    return env.ASSETS.fetch(request);
  },
};
