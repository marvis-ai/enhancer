import { useState, useCallback } from 'react';
import { LoaderPinwheelIcon } from 'lucide-react';
import { useHNStore } from '../store/hn';
import { StoryCard } from './card';
import { Tabbar } from '../header/tabbar';
import { FeedPagination } from '../FeedPagination';
import { filterStories, type DateRange, type StorySort } from './filter';
import { useLibrary } from '../use-library';
import { Button } from '@/components/ui/button';

export const StoryList = ({ currentSection }: { currentSection: string }) => {
  const section = useHNStore(state => state.sections[currentSection]);
  const loadMore = useHNStore(state => state.loadMoreStories);
  const loadSection = useHNStore(state => state.loadSection);
  const { library, save, hide, error } = useLibrary();
  const [sort, setSort] = useState<StorySort>('ranked');
  const [range, setRange] = useState<DateRange>('all');
  const [query, setQuery] = useState('');
  const [showHidden, setShowHidden] = useState(false);
  const onMore = useCallback(() => void loadMore(currentSection), [loadMore, currentSection]);
  const stories = (section?.items ?? []).filter(item => 'points' in item);
  const visible = filterStories(stories, library, sort, range, query, showHidden);
  const savedView = sort === 'saved';

  return <div className="space-y-3">
    <Tabbar sort={sort} onSort={setSort} range={range} onRange={setRange} query={query} onQuery={setQuery} showHidden={showHidden} onShowHidden={setShowHidden} />
    {error && <p role="alert" className="text-red-600 text-sm">{error}</p>}
    {!savedView && section?.isLoading && <p className="flex justify-center gap-2 py-12 text-zinc-500"><LoaderPinwheelIcon className="size-5 animate-spin" />Loading…</p>}
    {!savedView && !section?.loaded && section?.error && <div className="text-center py-8"><p role="alert">{section.error}</p><Button onClick={() => void loadSection(currentSection, true)}>Retry</Button></div>}
    {(!section?.isLoading || savedView) && visible.map(story => <StoryCard key={story.id} story={story}
      saved={!!library.saved[story.id]} hidden={!!library.hidden[story.id]} onSave={() => void save(story, !library.saved[story.id])} onHide={() => void hide(story.id, !library.hidden[story.id])} />)}
    {!visible.length && (!section?.isLoading || savedView) && (savedView || section?.loaded) && <p className="text-center text-zinc-500 py-8">{savedView ? 'No saved stories match.' : 'No stories match your filters.'}</p>}
    {!savedView && section?.loaded && <FeedPagination hasMore={section.hasMore} error={section.error} loading={section.isLoadingMore}
      auto={visible.length > 0 && !query && range === 'all'} onMore={onMore} />}
  </div>;
};
