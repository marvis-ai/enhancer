import { useState } from 'react';
import { toast } from 'sonner';
import { Label } from '@/components/ui/label';
import { Switch } from '@/components/ui/switch';
import { ReadingSettings } from './ReadingSettings';
import { usePreferences } from '@/lib/extension/use-preferences';
import { writePreference } from '@/lib/extension/preferences';

export const EnableSwitcher = ({ domain }: { domain: string | null }) => {
  const { preferences, ready, error } = usePreferences();
  const [busy, setBusy] = useState(false);
  const supported = domain === 'news.ycombinator.com';
  async function toggle(value: boolean) {
    setBusy(true);
    try {
      await writePreference('enabled', value);
      toast.success(value ? 'Enhancement enabled' : 'Enhancement disabled');
      const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });
      if (tab?.id !== undefined && tab.url && new URL(tab.url).hostname === domain) await chrome.tabs.reload(tab.id);
    } catch { toast.error('Could not update the page. Reload it manually.'); }
    finally { setBusy(false); }
  }
  return <div className="flex flex-col gap-4">
    <div className="flex items-center gap-2">
      <Label htmlFor="enable-enhancement" className="text-lg text-zinc-700 dark:text-zinc-400">Enable Enhancement</Label>
      <Switch id="enable-enhancement" className="cursor-pointer data-[state=checked]:bg-pink-600"
        disabled={!supported || !ready || busy} checked={supported && preferences.enabled} onCheckedChange={toggle} />
    </div>
    {supported ? <><p className="text-zinc-500 text-sm">Current: {domain}</p><ReadingSettings preferences={preferences} /></>
      : <p className="text-zinc-500 italic">Extension is not available for this site.</p>}
    {error && <p role="alert">{error}</p>}
  </div>;
};
