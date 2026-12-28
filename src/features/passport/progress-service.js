// @ts-check
import { readVisited, writeVisited } from '../../services/storage.js';
import { isMustVisitSite } from '../sites/site-domain.js';

/** @typedef {import('../../types/domain.js').HeritageSite} HeritageSite */
export function createProgressService() {
  /** @type {string[]} */
  let visited = [];
  /** @type {string[]} */
  let mainIds = [];
  function load() { visited = readVisited(); return getCompletionState(); }
  /** @param {HeritageSite[]} sites */
  function setMainSites(sites) {
    mainIds = [...new Set(sites.filter(isMustVisitSite).map(site => String(site.id)))];
    return getCompletionState();
  }
  function getCompletionState() {
    const completedIds = mainIds.filter(id => visited.includes(id));
    return { visitedSites: [...visited], completedIds, count: completedIds.length, total: mainIds.length };
  }
  /** @param {string | number} id */
  function isCompleted(id) { return visited.includes(String(id)); }
  /** @param {string | number} id */
  function toggleVisited(id) {
    const key = String(id);
    visited = isCompleted(key) ? visited.filter(item => item !== key) : [...visited, key];
    return writeVisited(visited);
  }
  function reset() { visited = []; return writeVisited(visited); }
  return { load, setMainSites, getCompletionState, isCompleted, toggleVisited, reset };
}
