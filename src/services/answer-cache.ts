// Only catalogue-grounded public answers are saved; never tokens or visitor identifiers.
const KEY = 'bwm_ai_answers_v1';
const MAX_ENTRIES = 32;
const TTL = 7 * 86400000;
// Vite hashes the catalogue URL. Bump the guide version when the prompt/model changes.
const REVISION = 'guide-gemma4-v1:' + new URL('../../data/sites.json', import.meta.url).pathname;
export type GuideTopic = 'history' | 'architecture' | 'significance';
type Entry = { key: string; answer: string; expires: number };
type Stored = { revision: string; entries: Entry[] };
function load(now = Date.now()): Entry[] {
  try {
    const data: Stored = JSON.parse(localStorage.getItem(KEY) || 'null');
    if (data?.revision !== REVISION || !Array.isArray(data.entries)) return [];
    return data.entries.filter(e => e && typeof e.key === 'string' && typeof e.answer === 'string' &&
      e.answer.length > 0 && e.answer.length <= 2400 && Number.isFinite(e.expires) && e.expires > now).slice(0, MAX_ENTRIES);
  } catch { return []; }
}
const keyOf = (site: string, language: string, topic: GuideTopic) => JSON.stringify([site, language, topic]);
export function cachedAnswers(site: string, language: string): Partial<Record<GuideTopic, string>> {
  const entries = load();
  const result: Partial<Record<GuideTopic, string>> = {};
  for (const topic of ['history', 'architecture', 'significance'] as const) {
    const entry = entries.find(e => e.key === keyOf(site, language, topic));
    if (entry) result[topic] = entry.answer;
  }
  return result;
}
export function saveAnswer(site: string, language: string, topic: GuideTopic, answer: string): boolean {
  if (!answer.trim() || answer.length > 2400) return false;
  try {
    const key = keyOf(site, language, topic);
    const entries = [{ key, answer, expires: Date.now() + TTL }, ...load().filter(e => e.key !== key)].slice(0, MAX_ENTRIES);
    localStorage.setItem(KEY, JSON.stringify({ revision: REVISION, entries }));
    return true;
  } catch { return false; }
}
export function answerCount() { return load().length; }
export function clearAnswers() { try { localStorage.removeItem(KEY); return true; } catch { return false; } }
