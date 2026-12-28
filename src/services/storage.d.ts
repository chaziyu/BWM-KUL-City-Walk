export const PROGRESS_KEY: string;
export function readVisited(storage?: Pick<Storage,'getItem'>): string[];
export function writeVisited(ids: string[], storage?: Pick<Storage,'setItem'>): boolean;
