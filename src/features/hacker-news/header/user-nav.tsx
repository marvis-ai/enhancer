import { useState } from 'react';
import { Avatar, AvatarFallback } from '@/components/ui/avatar';
import { Button } from '@/components/ui/button';
import { ALargeSmallIcon } from 'lucide-react';
import { MdOutlineCreate } from 'react-icons/md';
import { ReadingSettings } from '@/components/ReadingSettings';
import type { Preferences } from '@/lib/extension/preferences';
import { loginUrl } from '../urls';

export type Account = { username: string; karma: string };

export function UserNav({ preferences, account }: { preferences: Preferences; account: Account }) {
  const [settings, setSettings] = useState(false);
  return <div className="relative flex items-center gap-2 sm:gap-4">
    <Button variant="ghost" size="icon-lg" title="Reading settings" aria-label="Reading settings" aria-expanded={settings}
      onClick={() => setSettings(!settings)} className="cursor-pointer rounded-full group hover:bg-zinc-100 dark:hover:bg-zinc-800">
      <ALargeSmallIcon className="size-6 text-zinc-500" />
    </Button>
    {settings && <div className="absolute right-0 top-full mt-2 z-50 w-64 bg-white dark:bg-zinc-900 shadow-lg border border-zinc-200 dark:border-zinc-700 rounded-md p-4"
      onKeyDown={event => { if (event.key === 'Escape') setSettings(false); }}>
      <div className="flex items-center justify-between mb-4"><span className="text-sm font-medium">Reading settings</span><button onClick={() => setSettings(false)} className="text-xs text-zinc-500">Close</button></div>
      <ReadingSettings preferences={preferences} />
    </div>}
    <a href="https://news.ycombinator.com/submit" className="flex items-center gap-2 rounded-md border border-orange-500 hover:bg-orange-500 hover:text-white text-zinc-500 px-3 py-2 text-sm">
      <MdOutlineCreate className="size-4" />Submit
    </a>
    <a href={account.username ? 'https://news.ycombinator.com/user?' + new URLSearchParams({ id: account.username }) : loginUrl(location)}
      aria-label={account.username ? 'Hacker News profile: ' + account.username : 'Sign in to Hacker News'} title={account.username ? [account.username, account.karma].filter(Boolean).join(' · ') : 'Sign in'}>
      <Avatar className="size-10"><AvatarFallback className="bg-orange-500 text-white text-xs">{account.username ? account.username.slice(0, 2).toUpperCase() : 'Login'}</AvatarFallback></Avatar>
    </a>
  </div>;
}
