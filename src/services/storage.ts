export const PROGRESS_KEY = 'bwm_walk_visited_v1';

export function readVisited(storage?: Pick<Storage, 'getItem'>): string[] {
  try {
    const value: unknown = JSON.parse((storage ?? globalThis.localStorage).getItem(PROGRESS_KEY) || '[]');
    return Array.isArray(value) ? [...new Set(value.filter(id => typeof id === 'string' || typeof id === 'number').map(String))] : [];
  } catch {
    return [];
  }
}
export function writeVisited(ids: readonly string[], storage?: Pick<Storage, 'setItem'>): boolean {
  try {
    (storage ?? globalThis.localStorage).setItem(PROGRESS_KEY, JSON.stringify([...new Set(ids.map(String))]));
    return true;
  } catch {
    return false;
  }
}
