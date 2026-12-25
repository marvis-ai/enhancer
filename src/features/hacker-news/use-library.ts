import { useEffect, useState } from 'react';
import { decodeLibrary, emptyLibrary, setSaved, setHidden } from './library';
import type { HNStory } from './contracts';

export function useLibrary() {
  const [library, setLibrary] = useState(emptyLibrary);
  const [error, setError] = useState('');
  useEffect(() => {
    let active = true;
    let revision = 0;
    const refresh = async () => {
      const current = ++revision;
      try {
        const values = await chrome.storage.local.get(null);
        if (active && current === revision) { setLibrary(decodeLibrary(values)); setError(''); }
      } catch { if (active && current === revision) setError('Could not load saved or hidden stories.'); }
    };
    const listener = (changes: Record<string, chrome.storage.StorageChange>, area: string) => {
      if (area === 'local' && Object.keys(changes).some(key => /^hn:(saved|hidden):/.test(key))) void refresh();
    };
    chrome.storage.onChanged.addListener(listener);
    void refresh();
    return () => { active = false; chrome.storage.onChanged.removeListener(listener); };
  }, []);
  async function save(story: HNStory, value: boolean) {
    try { await setSaved(story, value); setError(''); }
    catch { setError('Could not save the story.'); }
  }
  async function hide(id: string, value: boolean) {
    try { await setHidden(id, value); setError(''); }
    catch { setError('Could not update hidden stories.'); }
  }
  return { library, error, save, hide };
}
