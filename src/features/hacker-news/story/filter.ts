import type { HNStory } from '../contracts';
import type { Library } from '../library';

export type StorySort = 'ranked' | 'popular' | 'recent' | 'most-commented' | 'saved';
export type DateRange = 'all' | 'day' | 'week';

function timestamp(story: HNStory) {
  return story.publishedAt ? Date.parse(story.publishedAt) || 0 : 0;
}

export function filterStories(stories: HNStory[], library: Library, sort: StorySort, range: DateRange, query: string, showHidden: boolean, now = Date.now()) {
  const source = sort === 'saved' ? Object.values(library.saved).map(saved => stories.find(story => story.id === saved.id) ?? saved) : stories;
  const term = query.trim().toLowerCase();
  const cutoff = now - (range === 'day' ? 1 : 7) * 86400000;
  const filtered = source.filter(story =>
    (showHidden || sort === 'saved' || !library.hidden[story.id]) &&
    (range === 'all' || timestamp(story) >= cutoff) &&
    (!term || [story.title, story.domain, story.user].some(value => value.toLowerCase().includes(term))),
  );
  if (sort === 'popular') filtered.sort((a, b) => b.points - a.points);
  else if (sort === 'recent') filtered.sort((a, b) => timestamp(b) - timestamp(a));
  else if (sort === 'most-commented') filtered.sort((a, b) => b.commentsCount - a.commentsCount);
  return filtered;
}
