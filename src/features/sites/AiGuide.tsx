import { useEffect, useRef, useState } from 'react';
import { useLanguage } from '../../services/language';
import { cachedAnswers, saveAnswer } from '../../services/answer-cache';

type Turnstile = { render: (container: HTMLElement, options: { sitekey: string; action: string; appearance: 'interaction-only'; size: 'compact' | 'flexible'; callback: (token: string) => void; 'error-callback': () => void; 'expired-callback': () => void; 'timeout-callback': () => void; }) => string; remove: (id: string) => void };
const browser = window as Window & { turnstile?: Turnstile };
let loader: Promise<Turnstile> | undefined;
function loadTurnstile(): Promise<Turnstile> {
  if (browser.turnstile) return Promise.resolve(browser.turnstile);
  if (!loader) loader = new Promise<Turnstile>((resolve, reject) => {
    const script = document.createElement('script');
    script.src = 'https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit';
    script.async = true;
    const timeout = window.setTimeout(() => { script.remove(); reject(new Error('Turnstile timeout')); }, 15000);
    script.onload = () => { clearTimeout(timeout); if (browser.turnstile) resolve(browser.turnstile); else { script.remove(); reject(new Error('Turnstile unavailable')); } };
    script.onerror = () => { clearTimeout(timeout); script.remove(); reject(new Error('Turnstile unavailable')); };
    document.head.append(script);
  }).catch(error => { loader = undefined; throw error; });
  return loader;
}
function Verification({ siteKey, onToken, onError }: { siteKey: string; onToken: (token: string) => void; onError: () => void }) {
  const ref = useRef<HTMLDivElement>(null);
  const callbacks = useRef({ onToken, onError });
  callbacks.current = { onToken, onError };
  useEffect(() => {
    let active = true;
    let api: Turnstile | undefined;
    let id: string | undefined;
    void loadTurnstile().then(value => {
      if (!active || !ref.current) return;
      api = value;
      id = value.render(ref.current, { sitekey: siteKey, action: 'heritage_guide', appearance: 'interaction-only', size: ref.current.clientWidth < 300 ? 'compact' : 'flexible',
        callback: token => { if (active) callbacks.current.onToken(token); },
        'error-callback': () => { if (active) callbacks.current.onError(); },
        'expired-callback': () => { if (active) callbacks.current.onError(); },
        'timeout-callback': () => { if (active) callbacks.current.onError(); },
      });
    }).catch(() => { if (active) callbacks.current.onError(); });
    return () => { active = false; if (api && id !== undefined) api.remove(id); };
  }, [siteKey]);
  return <div className="ai-verification" ref={ref} />;
}
const TOPICS = [
  { value: 'history', label: 'What is the history of this place?' },
  { value: 'architecture', label: 'What makes its architecture unique?' },
  { value: 'significance', label: 'Why is this place significant?' },
] as const;
type Topic = typeof TOPICS[number]['value'];
export function AiGuide({ siteId, active }: { siteId: string; active: boolean }) {
  const { language, t } = useLanguage();
  const [status, setStatus] = useState<'idle' | 'loading' | 'ready' | 'unavailable'>('idle');
  const [siteKey, setSiteKey] = useState('');
  const [topic, setTopic] = useState<Topic | null>(null);
  const [answers, setAnswers] = useState<Partial<Record<Topic, string>>>(() => cachedAnswers(siteId, language));
  const [error, setError] = useState('');
  const [phase, setPhase] = useState<'verify' | 'generate' | null>(null);
  const [attempt, setAttempt] = useState(0);
  const [challenge, setChallenge] = useState(0);
  const controller = useRef<AbortController | null>(null);
  const submitting = useRef(false);
  useEffect(() => {
    if (!active) return;
    const abort = new AbortController();
    setStatus('loading');
    void fetch('/api/ai/status', { signal: abort.signal, cache: 'no-store' }).then(async response => {
      if (!response.ok) throw new Error('unavailable');
      const data = await response.json();
      if (abort.signal.aborted) return;
      if (data.publicInference === true && typeof data.siteKey === 'string' && data.siteKey) {
        setSiteKey(data.siteKey); setStatus('ready');
      } else setStatus('unavailable');
    }).catch(() => { if (!abort.signal.aborted) setStatus('unavailable'); });
    return () => abort.abort();
  }, [active, attempt]);
  useEffect(() => () => controller.current?.abort(), []);
  function choose(next: Topic) {
    if (phase || (status !== 'ready' && !answers[next])) return;
    setTopic(next); setError('');
    if (!answers[next]) { setChallenge(value => value + 1); setPhase('verify'); }
  }
  function verificationFailed() {
    if (submitting.current) return;
    setPhase(null); setError('Verification unavailable. Try again.');
  }
  async function ask(token: string) {
    if (!topic || !token || phase !== 'verify' || submitting.current || !active) return;
    submitting.current = true;
    const selected = topic;
    const abort = new AbortController(); controller.current = abort;
    setPhase('generate'); setError('');
    const timeout = window.setTimeout(() => abort.abort(), 30000);
    try {
      const response = await fetch('/api/ai/ask', {
        method: 'POST', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ siteId, topic: selected, language, token }), signal: abort.signal,
      });
      if (response.status === 429) { setError('Guide limit reached. Try later.'); return; }
      if (response.status === 403) { setError('Verification unavailable. Try again.'); return; }
      if (!response.ok) throw new Error('unavailable');
      const data = await response.json();
      if (typeof data.answer !== 'string' || !data.answer.trim()) throw new Error('unavailable');
      if (!abort.signal.aborted) {
        saveAnswer(siteId, language, selected, data.answer);
        setAnswers(current => ({ ...current, [selected]: data.answer }));
      }
    } catch {
      if (controller.current === abort) setError('Guide unavailable. You can still read the site history.');
    } finally {
      clearTimeout(timeout);
      if (controller.current === abort) { submitting.current = false; setPhase(null); }
    }
  }
  return <section className="reading-section ai-guide" aria-labelledby="ai-guide-title">
    <h3 id="ai-guide-title">{t('AI heritage guide')}</h3>
    <p className="ui-copy">{t('Ask a question about this site')}</p>
    {(status === 'idle' || status === 'loading') && <p role="status">{t('Preparing guide…')}</p>}
    {status === 'unavailable' && <p className="ui-copy">{t('Guide unavailable. You can still read the site history.')} <button type="button" className="quiz-reset" onClick={() => setAttempt(value => value + 1)}>{t('Try again')}</button></p>}
    {(status === 'ready' || Object.keys(answers).length > 0) && <div className="ai-guide__body">
      <div className="ai-questions">{TOPICS.map(item => <button key={item.value} type="button" className="ai-question" aria-pressed={topic === item.value} disabled={phase !== null || (status !== 'ready' && !answers[item.value])} onClick={() => choose(item.value)}>
        <span>{t(item.label)}{answers[item.value] && <small className="ai-saved-label">{t('Saved answer')}</small>}</span><span aria-hidden="true">›</span>
      </button>)}</div>
      {active && phase === 'verify' && <Verification key={challenge} siteKey={siteKey} onToken={token => void ask(token)} onError={verificationFailed} />}
      {phase && <p role="status" className="ai-progress">{t(phase === 'verify' ? 'Checking verification…' : 'Generating answer…')}</p>}
      {topic && answers[topic] && <div className="ai-answer-region" aria-live="polite"><p className="ai-guide__answer" lang={language}>{answers[topic]}</p></div>}
      {error && <p role="status" className="ui-copy">{t(error)} {topic && <button type="button" className="quiz-reset" disabled={phase !== null} onClick={() => choose(topic)}>{t('Try again')}</button>}</p>}
      <small className="visit-note">{t('AI-generated from the site catalogue; details may be incomplete.')}</small>
    </div>}
  </section>;
}
