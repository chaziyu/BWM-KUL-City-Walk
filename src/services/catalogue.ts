/** Cache validated build-time data and deduplicate concurrent requests; failures remain retryable. */
export function createCatalogueLoader<T>(url: URL, label: string, normalize: (record: T) => T = record => record): () => Promise<T[]> {
  let pending: Promise<T[]> | undefined;
  return () => {
    pending ??= fetch(url).then(async response => {
      if (!response.ok) throw new Error(`Unable to load ${label} (HTTP ${response.status}).`);
      const data: unknown = await response.json();
      if (!Array.isArray(data)) throw new Error(`Invalid ${label} catalogue.`);
      // Canonical data is schema-validated during build/CI.
      return (data as T[]).map(normalize);
    }).catch(error => {
      pending = undefined;
      throw error;
    });
    return pending;
  };
}
