import type { Trail } from '../../types/domain';
export function loadTrailData(): Promise<Trail[]>;
export function getCachedTrailData(): Trail[];
