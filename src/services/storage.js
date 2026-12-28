export const PROGRESS_KEY = 'bwm_walk_visited_v1';

export function readVisited(storage = globalThis.localStorage) {
  try {
    const value = JSON.parse(storage.getItem(PROGRESS_KEY) || '[]');
    return Array.isArray(value) ? [...new Set(value.filter(id => typeof id === 'string' || typeof id === 'number').map(String))] : [];
  } catch {
    return [];
  }
}

export function writeVisited(ids, storage = globalThis.localStorage) {
  try {
    storage.setItem(PROGRESS_KEY, JSON.stringify([...new Set(ids.map(String))]));
    return true;
  } catch {
    return false;
  }
}
