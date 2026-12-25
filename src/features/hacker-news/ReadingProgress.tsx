import { useEffect, useState } from 'react';
import { ArrowUpIcon } from 'lucide-react';

export function ReadingProgress() {
  const [progress, setProgress] = useState(0);
  const [showTop, setShowTop] = useState(false);
  useEffect(() => {
    let frame = 0;
    const update = () => {
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(() => {
        const root = document.scrollingElement;
        const max = root ? root.scrollHeight - root.clientHeight : 0;
        const top = root?.scrollTop ?? 0;
        setProgress(max > 0 ? Math.max(0, Math.min(100, top / max * 100)) : 0);
        setShowTop(top > 500);
      });
    };
    window.addEventListener('scroll', update, { passive: true });
    window.addEventListener('resize', update);
    const observer = new ResizeObserver(update);
    observer.observe(document.body);
    update();
    return () => { cancelAnimationFrame(frame); observer.disconnect(); window.removeEventListener('scroll', update); window.removeEventListener('resize', update); };
  }, []);
  return <>
    <div role="progressbar" aria-label="Reading progress" aria-valuenow={Math.round(progress)} className="fixed left-0 top-0 w-full h-0.5 z-[60] pointer-events-none">
      <div className="bg-orange-500 h-full" style={{ width: progress + '%' }} />
    </div>
    {showTop && <button title="Back to top" aria-label="Back to top" onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
      className="fixed bottom-6 right-6 rounded-full bg-orange-500 text-white p-3 shadow-lg z-40 hover:bg-orange-600"><ArrowUpIcon className="size-5" /></button>}
  </>;
}
