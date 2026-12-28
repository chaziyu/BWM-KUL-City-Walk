import { useState } from 'react';
import { readVisited, writeVisited } from '../../services/storage.js';
import { migrateData } from '../../services/storage-migration.js';
import { toggleVisited } from './progress';

export function useProgress() {
  const [visited, setVisited] = useState<string[]>(() => {
    migrateData();
    return readVisited();
  });
  const [storageError, setStorageError] = useState(false);
  function save(next: string[]) {
    setVisited(next);
    setStorageError(!writeVisited(next));
  }
  return { visited, storageError, toggle: (id: string) => save(toggleVisited(visited, id)), reset: () => save([]) };
}
