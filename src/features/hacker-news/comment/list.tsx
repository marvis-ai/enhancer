import { useCallback } from 'react';
import { LoaderPinwheelIcon } from 'lucide-react';
import { useHNStore } from '../store/hn';
import { CommentCard } from './card';
import { FeedPagination } from '../FeedPagination';
import { Button } from '@/components/ui/button';

export function CommentList({ currentSection }: { currentSection: string }) {
  const section = useHNStore(state => state.sections[currentSection]);
  const loadMore = useHNStore(state => state.loadMoreStories);
  const reload = useHNStore(state => state.loadSection);
  const onMore = useCallback(() => void loadMore(currentSection), [loadMore, currentSection]);
  if (!section || section.isLoading) return <p className="flex justify-center gap-2 py-12 text-zinc-500"><LoaderPinwheelIcon className="size-5 animate-spin" />Loading comments…</p>;
  if (!section.loaded && section.error) return <div className="text-center py-8"><p role="alert">{section.error}</p><Button onClick={() => void reload(currentSection, true)}>Retry</Button></div>;
  const comments = section.items.filter(item => 'username' in item);
  return <div className="space-y-3">
    {comments.map(comment => <CommentCard key={comment.id} comment={comment} />)}
    {!comments.length && <p className="text-center py-12 text-zinc-500">No comments found</p>}
    <FeedPagination hasMore={section.hasMore} loading={section.isLoadingMore} error={section.error} auto={comments.length > 0} onMore={onMore} />
  </div>;
}
