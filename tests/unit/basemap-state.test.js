import { describe, expect, it } from 'vitest';
import { basemapState, initialMapState } from '../../src/features/map/basemap-state';
const env = (s, packId, online = true, checked = true) => basemapState(s, {type:'environment',packId,online,checked});
const ready = (s, layer) => basemapState(s, {type:'ready',layer});
const fail = (s, layer) => basemapState(s, {type:'failed',layer});
describe('cache-first basemap transitions', () => {
  it('waits for the cache check, then loads local before online', () => {
    const checking = env(initialMapState, null, true, false);
    expect(checking.pending).toBeNull();
    const local = env(checking, 1);
    expect(local.pending).toBe('offline');
    const upgrading = ready(local,'offline');
    expect(upgrading).toMatchObject({active:'offline',pending:'vector'});
    expect(ready(upgrading,'vector')).toMatchObject({active:'vector',pending:null});
    expect(fail(upgrading,'vector')).toMatchObject({active:'offline',pending:null});
  });
  it('activates a completed download without first removing a working online layer', () => {
    const online = ready(env(initialMapState,null),'vector');
    const staging = env(online, 1);
    expect(staging).toMatchObject({active:'vector',pending:'offline'});
    expect(ready(staging,'offline')).toMatchObject({active:'offline',pending:null});
  });
  it('keeps cached map on reconnect until the online map is ready', () => {
    const offline = ready(env(initialMapState,1,false),'offline');
    const reconnect = env(offline,1,true);
    expect(reconnect).toMatchObject({active:'offline',pending:'vector'});
    expect(env(reconnect,1,false)).toMatchObject({active:'offline',pending:null});
  });
  it('falls back to raster when no cache exists', () => {
    expect(fail(env(initialMapState,null),'vector').pending).toBe('raster');
  });
});
