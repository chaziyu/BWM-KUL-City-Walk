import type { HeritageSite } from '../../types/domain';
export function loadSiteData(): Promise<HeritageSite[]>;
export function getCachedSiteData(): HeritageSite[];
