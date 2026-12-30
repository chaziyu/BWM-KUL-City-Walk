import { useEffect, useState } from 'react';
import type { HeritageSite } from '../../types/domain';
import { loadSiteData } from '../../features/sites/site-data';

export function useCatalogue() {
  const [sites, setSites] = useState<HeritageSite[]>([]);
  const [failed, setFailed] = useState(false);
  const [loading, setLoading] = useState(true);
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    let active = true;
    setLoading(true);
    setFailed(false);
    void loadSiteData().then(data => {
      if (active) {
        setSites(data);
        setLoading(false);
      }
    }, () => {
      if (active) {
        setFailed(true);
        setLoading(false);
      }
    });
    return () => { active = false; };
  }, [attempt]);

  return { sites, loading, failed, retry: () => setAttempt(value => value + 1) };
}
