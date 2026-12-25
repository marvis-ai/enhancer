import { useState } from 'react';
import { writePreference, type Preferences } from '@/lib/extension/preferences';
import { Switch } from '@/components/ui/switch';

export function ReadingSettings({ preferences }: { preferences: Preferences }) {
  const [error, setError] = useState('');
  async function change<K extends keyof Preferences>(key: K, value: Preferences[K]) {
    try { await writePreference(key, value); setError(''); }
    catch { setError('Could not save your settings. Try again.'); }
  }
  return <div className="flex flex-col gap-4 text-sm text-zinc-600 dark:text-zinc-300">
    <label className="flex items-center justify-between gap-4">Font size
      <select className="rounded-md border border-zinc-300 dark:border-zinc-700 bg-transparent p-2" value={preferences.fontSize}
        onChange={event => void change('fontSize', event.target.value as Preferences['fontSize'])}>
        <option value="small">Small</option><option value="medium">Medium</option><option value="large">Large</option>
      </select>
    </label>
    <label className="flex items-center justify-between gap-4">Theme
      <select className="rounded-md border border-zinc-300 dark:border-zinc-700 bg-transparent p-2" value={preferences.theme}
        onChange={event => void change('theme', event.target.value as Preferences['theme'])}>
        <option value="system">System</option><option value="light">Light</option><option value="dark">Dark</option>
      </select>
    </label>
    <label className="flex items-center justify-between gap-4">Compact mode
      <Switch checked={preferences.compact} onCheckedChange={value => void change('compact', value)} />
    </label>
    {error && <p role="alert" className="text-red-600">{error}</p>}
  </div>;
}
