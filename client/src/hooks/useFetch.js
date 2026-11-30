import { useState, useEffect, useCallback } from 'react';
import { api } from '../api/index.js';

export function useFetch(url, options = {}) {
  const [data, setData] = useState(options.initialData ?? null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const fetchData = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await api(url, options);
      setData(res);
      return res;
    } catch (err) {
      setError(err.message || 'Fetch failed');
      throw err;
    } finally {
      setLoading(false);
    }
  }, [url]);

  useEffect(() => {
    if (options.manual) return;
    fetchData().catch(() => {});
  }, [fetchData, options.manual]);

  return { data, loading, error, refetch: fetchData, setData };
}

export default useFetch;

