import { PROGRESS_KEY, writeVisited } from './storage';

// Preserve old self-reported check-ins and quiz completions as local progress.
export function migrateData() {
  try {
    const storage = globalThis.localStorage;
    try { storage.removeItem('bwm_ai_answers_v1'); } catch {}
    if (storage.getItem(PROGRESS_KEY) !== null) return;
    const ids: string[] = [];
    for (const prefix of ['jejak_', 'jejak_demo_', 'jejak_visitor_', 'jejak_admin_']) {
      for (const suffix of ['visited', 'discovered']) {
        try {
          const value: unknown = JSON.parse(storage.getItem(prefix + suffix) || '[]');
          if (Array.isArray(value)) ids.push(...value.filter(id => typeof id === 'string' || typeof id === 'number').map(String));
        } catch {}
      }
    }
    // Keep legacy records for rollback; the new key prevents re-import after reset.
    writeVisited(ids, storage);
  } catch {}
}
