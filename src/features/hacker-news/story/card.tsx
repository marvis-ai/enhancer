import { useState } from 'react';
import type { HNStory } from '../contracts';
import { Button } from '@/components/ui/button';
import { MessageCircleIcon, ClockIcon, UserIcon, BookmarkIcon, LinkIcon, SparklesIcon, EyeOffIcon, EyeIcon } from 'lucide-react';
import { safeWebUrl, nativeUrl } from '../urls';
import { VoteLink } from '../VoteLink';
import { InsightPanel } from './insight-panel';

interface StoryCardProps {
  story: HNStory; saved: boolean; hidden: boolean; onSave: () => void; onHide: () => void;
}

export const StoryCard = ({ story, saved, hidden, onSave, onHide }: StoryCardProps) => {
  const [insights, setInsights] = useState(false);
  const storyUrl = safeWebUrl(story.url);
  const discussion = nativeUrl(story.commentsUrl, '/item');
  return <article className="story-card bg-white/75 dark:bg-zinc-900/75 backdrop-blur-xs rounded-md p-4 flex items-start gap-4 border border-white dark:border-zinc-800 group">
    <div className="w-8 sm:w-12 shrink-0 text-center pt-2"><p className="text-zinc-600 dark:text-zinc-400 text-xl font-serif">{story.rank || '–'}</p></div>
    <div className="flex-1 min-w-0">
      <div className="flex items-start gap-3">
        <div className="flex-1 min-w-0">
          <a href={storyUrl || undefined} target="_blank" rel="noopener noreferrer" title={story.title}
            className="story-title text-2xl text-zinc-700 visited:text-zinc-500 hover:text-orange-600 dark:text-zinc-300 block mb-2 leading-snug break-words">{story.title}</a>
          <div className="flex flex-wrap items-center gap-3 text-xs text-zinc-500 mb-2">
            {story.user && <a href={'https://news.ycombinator.com/user?' + new URLSearchParams({ id: story.user })} className="flex items-center gap-1 hover:text-orange-600"><UserIcon className="size-3" />{story.user}</a>}
            {story.time && <span className="flex items-center gap-1"><ClockIcon className="size-3" />{story.time}</span>}
            {story.domain && <a href={storyUrl || undefined} target="_blank" rel="noopener noreferrer" className="flex items-center gap-1 text-orange-500"><LinkIcon className="size-3" />{story.domain}</a>}
          </div>
        </div>
        <div className="shrink-0 w-12 sm:w-20 flex flex-col items-center">
          <VoteLink voteUrl={story.voteUrl} itemUrl={discussion} />
          <span className="text-2xl sm:text-3xl font-serif text-zinc-600 dark:text-zinc-300">{story.points > 1000 ? (story.points / 1000).toFixed(1) + 'k' : story.points}</span>
          <span className="text-[9px] text-zinc-400">points</span>
        </div>
      </div>
      <div className="flex flex-wrap items-center gap-1 text-zinc-500">
        {discussion && <a href={discussion} className="inline-flex items-center gap-1.5 px-2 py-2 text-sm rounded-md hover:bg-zinc-100 dark:hover:bg-zinc-800"><MessageCircleIcon className="size-4" />{story.commentsCount ? story.commentsCount + ' comments' : 'discuss'}</a>}
        <Button variant="ghost" onClick={onHide} className="gap-1.5 text-zinc-500">{hidden ? <EyeIcon className="size-4" /> : <EyeOffIcon className="size-4" />}{hidden ? 'unhide' : 'hide'}</Button>
        <Button variant="ghost" onClick={onSave} aria-pressed={saved} className={saved ? 'text-orange-600 gap-1.5' : 'text-zinc-500 gap-1.5'}><BookmarkIcon className={saved ? 'size-4 fill-current' : 'size-4'} />{saved ? 'saved' : 'save'}</Button>
        {discussion && <Button variant="ghost" onClick={() => setInsights(true)} className="gap-1.5 text-zinc-500"><SparklesIcon className="size-4 text-fuchsia-600" />sparkle</Button>}
      </div>
    </div>
    {insights && <InsightPanel story={story} onClose={() => setInsights(false)} />}
  </article>;
};
