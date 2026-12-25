import { useEffect, useState } from 'react';
import { readPreferences, defaultPreferences, type Preferences } from './preferences';

export function usePreferences(initial?: Preferences) {
  const [preferences, setPreferences] = useState(initial ?? defaultPreferences);
  const [ready, setReady] = useState(!!initial);
  const [error, setError] = useState('');
  useEffect(() => {
    let active = true;
    let revision = 0;
    const refresh = async () => {
      const current = ++revision;
      try {
        const result = await readPreferences();
        if (active && current === revision) {
          setPreferences(result);
          setReady(true);
          setError('');
        }
      } catch {
        if (active && current === revision) setError('Could not load preferences.');
      }
    };
    const listener = (_changes: Record<string, chrome.storage.StorageChange>, area: string) => {
      if (area === 'local' && Object.keys(_changes).some(key => key.startsWith('hn:preference:'))) void refresh();
    };
    chrome.storage.onChanged.addListener(listener);
    void refresh();
    return () => {
      active = false;
      chrome.storage.onChanged.removeListener(listener);
    };
  }, []);
  return { preferences, ready, error };
}
