import { Calendar, Search, TrendingUp } from 'lucide-react';
import type { DateRange, StorySort } from '../story/filter';

const sorts: { value: StorySort; label: string }[] = [
  { value: 'ranked', label: 'Ranked' },
  { value: 'popular', label: 'Popular' },
  { value: 'recent', label: 'Recent' },
  { value: 'most-commented', label: 'Most commented' },
  { value: 'saved', label: 'Saved' },
];

export function Tabbar({ sort, onSort, range, onRange, query, onQuery, showHidden, onShowHidden }: {
  sort: StorySort; onSort: (value: StorySort) => void;
  range: DateRange; onRange: (value: DateRange) => void;
  query: string; onQuery: (value: string) => void;
  showHidden: boolean; onShowHidden: (value: boolean) => void;
}) {
  return <div className="mb-4 space-y-3">
    <div className="flex flex-wrap items-center gap-2 justify-between">
      <div aria-label="Story sort" className="flex flex-wrap gap-1 rounded-md bg-white/75 border border-zinc-200 dark:bg-zinc-900 dark:border-zinc-700 p-1">
        {sorts.map(item => <button key={item.value} type="button" aria-pressed={sort === item.value} onClick={() => onSort(item.value)}
          className={`rounded px-3 py-1.5 text-sm cursor-pointer transition-colors ${sort === item.value ? 'bg-orange-100 text-orange-800 dark:bg-orange-950 dark:text-orange-200' : 'text-zinc-500 hover:text-orange-600'}`}>
          {item.value === 'popular' && <TrendingUp className="inline size-4 mr-1" />}{item.label}
        </button>)}
      </div>
      <label className="flex items-center gap-2 text-sm text-zinc-500"><Calendar className="size-4" />
        <select aria-label="Date range" value={range} onChange={e => onRange(e.target.value as DateRange)} className="rounded-md bg-white/75 dark:bg-zinc-900 p-2 border border-zinc-200 dark:border-zinc-700">
          <option value="all">All dates</option><option value="day">Past 24 hours</option><option value="week">Past week</option>
        </select>
      </label>
    </div>
    <div className="flex flex-wrap items-center justify-between gap-3">
      <label className="flex items-center gap-2 rounded-md bg-white/75 dark:bg-zinc-900 px-3 py-2 border border-zinc-200 dark:border-zinc-700 flex-1 min-w-40">
        <Search className="size-4 text-zinc-400" /><input className="w-full text-sm outline-none" placeholder="Search loaded stories" aria-label="Search loaded stories" value={query} onChange={e => onQuery(e.target.value)} />
      </label>
      <label className="flex items-center gap-2 text-xs text-zinc-500"><input type="checkbox" checked={showHidden} onChange={e => onShowHidden(e.target.checked)} /> Show hidden</label>
    </div>
  </div>;
}
