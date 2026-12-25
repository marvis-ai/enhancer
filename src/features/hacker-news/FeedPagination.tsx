import { useEffect, useRef } from 'react';
import { Button } from '@/components/ui/button';
import { LoaderPinwheelIcon } from 'lucide-react';

export function FeedPagination({ hasMore, loading, error, auto, onMore }: {
  hasMore: boolean; loading: boolean; error: string | null; auto: boolean; onMore: () => void;
}) {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (!auto || !hasMore || loading || error || !ref.current || !('IntersectionObserver' in window)) return;
    const observer = new IntersectionObserver(entries => { if (entries.some(entry => entry.isIntersecting)) onMore(); }, { rootMargin: '180px' });
    observer.observe(ref.current);
    return () => observer.disconnect();
  }, [hasMore, loading, error, auto, onMore]);
  if (!hasMore && !error) return <p className="text-center py-8 text-zinc-500 text-sm">You've reached the end</p>;
  return <div ref={ref} className="flex flex-col items-center py-8 gap-2">
    {error && <p role="alert" className="text-red-600 text-sm">{error}</p>}
    <Button variant="ghost" disabled={loading} onClick={onMore}>
      {loading ? <><LoaderPinwheelIcon className="size-4 animate-spin" />Loading more…</> : error ? 'Retry' : 'Load more'}
    </Button>
  </div>;
}
