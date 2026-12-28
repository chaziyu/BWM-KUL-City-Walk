import { PROGRESS_KEY, writeVisited } from './storage.js';

// Preserve old self-reported check-ins and quiz completions as local progress.
export function migrateData() {
  try {
    const storage = globalThis.localStorage;
    if (storage.getItem(PROGRESS_KEY) !== null) return;
    const ids = [];
    for (const prefix of ['jejak_', 'jejak_demo_', 'jejak_visitor_', 'jejak_admin_']) {
      for (const suffix of ['visited', 'discovered']) {
        try {
          const value = JSON.parse(storage.getItem(prefix + suffix) || '[]');
          if (Array.isArray(value)) ids.push(...value.filter(id => typeof id === 'string' || typeof id === 'number').map(String));
        } catch {}
      }
    }
    // Leave legacy records intact for rollback; the new key prevents re-import after reset.
    writeVisited(ids, storage);
  } catch {}
}
