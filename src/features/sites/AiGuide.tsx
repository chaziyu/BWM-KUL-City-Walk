import { useEffect, useRef, useState } from 'react';
import { useLanguage } from '../../services/language';

type Turnstile = { render: (container: HTMLElement, options: { sitekey: string; action: string; callback: (token: string) => void; 'error-callback': () => void; 'expired-callback': () => void; }) => string; remove: (id: string) => void };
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
      id = value.render(ref.current, { sitekey: siteKey, action: 'heritage_guide',
        callback: token => { if (active) callbacks.current.onToken(token); },
        'error-callback': () => { if (active) callbacks.current.onError(); },
        'expired-callback': () => { if (active) callbacks.current.onToken(''); },
      });
    }).catch(() => { if (active) callbacks.current.onError(); });
    return () => { active = false; if (api && id !== undefined) api.remove(id); };
  }, [siteKey]);
  return <div className="ai-verification" ref={ref} />;
}
const TOPICS = [{ value: 'history', label: 'History' }, { value: 'architecture', label: 'Architecture' }, { value: 'significance', label: 'Heritage significance' }];
export function AiGuide({ siteId }: { siteId: string }) {
  const { language, t } = useLanguage();
  const [open, setOpen] = useState(false);
  const [status, setStatus] = useState<'idle' | 'loading' | 'ready' | 'unavailable'>('idle');
  const [siteKey, setSiteKey] = useState('');
  const [topic, setTopic] = useState('history');
  const [token, setToken] = useState('');
  const [answer, setAnswer] = useState('');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const [challenge, setChallenge] = useState(0);
  const controller = useRef<AbortController | null>(null);
  const answerLanguage = useRef(language);
  useEffect(() => {
    if (!open) return;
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
  }, [open]);
  useEffect(() => () => controller.current?.abort(), []);
  function clearAnswer() { setAnswer(''); setError(''); setToken(''); setChallenge(value => value + 1); }
  async function ask() {
    if (busy || !token || status !== 'ready') return;
    controller.current?.abort();
    const abort = new AbortController(); controller.current = abort;
    setBusy(true); setError(''); setAnswer(''); answerLanguage.current = language;
    try {
      const response = await fetch('/api/ai/ask', {
        method: 'POST', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ siteId, topic, language, token }), signal: abort.signal,
      });
      if (abort.signal.aborted) return;
      if (response.status === 429) { setError('Guide limit reached. Try later.'); return; }
      if (response.status === 403) { setError('Verification unavailable. Try again.'); return; }
      if (!response.ok) throw new Error('unavailable');
      const data = await response.json();
      if (typeof data.answer !== 'string' || !data.answer.trim()) throw new Error('unavailable');
      if (!abort.signal.aborted) setAnswer(data.answer);
    } catch { if (!abort.signal.aborted) setError('Guide unavailable. You can still read the site history.'); }
    finally { if (!abort.signal.aborted) { setBusy(false); setToken(''); setChallenge(value => value + 1); } }
  }
  return <details className="reading-section ai-guide" onToggle={event => setOpen(event.currentTarget.open)}>
    <summary>{t('AI heritage guide')}</summary>
    {open && (status === 'idle' || status === 'loading') && <p role="status">{t('Preparing guide…')}</p>}
    {open && status === 'unavailable' && <p className="ui-copy">{t('Guide unavailable. You can still read the site history.')}</p>}
    {open && status === 'ready' && <div className="ai-guide__body">
      <label className="ui-field-label" htmlFor="aiGuideTopic">{t('Ask a question about this site')}</label>
      <select id="aiGuideTopic" className="ui-field" value={topic} disabled={busy} onChange={event => { setTopic(event.target.value); clearAnswer(); }}>
        {TOPICS.map(item => <option key={item.value} value={item.value}>{t(item.label)}</option>)}
      </select>
      {answer ? <><p className="ai-guide__answer" lang={answerLanguage.current}>{answer}</p><button type="button" className="ui-button ui-button--secondary" onClick={clearAnswer}>{t('Choose another question')}</button></> : <>
        <Verification key={challenge} siteKey={siteKey} onToken={setToken} onError={() => { setToken(''); setError('Verification unavailable. Try again.'); }} />
        <button type="button" className="ui-button ui-button--primary" disabled={!token || busy} onClick={() => void ask()}>{t(busy ? 'Generating answer…' : 'Ask guide')}</button>
      </>}
      {error && <p role="status" className="ui-copy">{t(error)} <button type="button" className="quiz-reset" disabled={busy} onClick={clearAnswer}>{t('Try again')}</button></p>}
      <small className="visit-note">{t('AI-generated from the site catalogue; details may be incomplete.')}</small>
    </div>}
  </details>;
}
