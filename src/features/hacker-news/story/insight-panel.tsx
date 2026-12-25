import { useEffect, useRef, useState } from 'react';
import { Button } from '@/components/ui/button';
import type { HNStory } from '../contracts';
import { fetchDiscussion, modelAvailable, summarizeDiscussion, type DiscussionPreview } from './insights';

export function InsightPanel({ story, onClose }: { story: HNStory; onClose: () => void }) {
  const ref = useRef<HTMLDialogElement>(null);
  const controller = useRef<AbortController | null>(null);
  const [preview, setPreview] = useState<DiscussionPreview | null>(null);
  const [available, setAvailable] = useState(false);
  const [error, setError] = useState('');
  const [summary, setSummary] = useState('');
  const [busy, setBusy] = useState(false);
  const [progress, setProgress] = useState<number | null>(null);
  useEffect(() => {
    const dialog = ref.current;
    if (dialog && !dialog.open) dialog.showModal();
    let active = true;
    void fetchDiscussion(story).then(value => { if (active) setPreview(value); })
      .catch(() => { if (active) setError('Could not load the discussion. Open it directly to read the comments.'); });
    void modelAvailable().then(value => { if (active) setAvailable(value); }).catch(() => {});
    return () => { active = false; controller.current?.abort(); if (dialog?.open) dialog.close(); };
  }, [story]);
  async function generate() {
    if (!preview || busy) return;
    const request = new AbortController();
    controller.current = request;
    setBusy(true); setError(''); setSummary(''); setProgress(null);
    try { setSummary(await summarizeDiscussion(story, preview, request.signal, setProgress)); }
    catch { if (!request.signal.aborted) setError('On-device AI could not complete the summary. The discussion excerpts are still available below.'); }
    finally { if (!request.signal.aborted) setBusy(false); }
  }
  return <dialog ref={ref} onCancel={e => { e.preventDefault(); onClose(); }} aria-label="Sparkle discussion insights"
    className="m-auto w-[min(92vw,38rem)] max-h-[85vh] overflow-y-auto rounded-xl bg-white dark:bg-zinc-900 text-zinc-700 dark:text-zinc-300 p-6 shadow-xl backdrop:bg-black/40">
    <div className="flex justify-between gap-4 items-start"><div><h2 className="text-xl font-semibold text-fuchsia-600">Sparkle</h2><p className="text-lg mt-1">{story.title}</p></div>
      <Button variant="ghost" onClick={onClose}>Close</Button></div>
    <p className="my-3 text-sm text-zinc-500">{story.points} points · {story.commentsCount} comments</p>
    {error && <p role="alert" className="text-sm text-red-600 my-2">{error}</p>}
    {!preview && !error && <p role="status">Loading discussion…</p>}
    {preview && <>
      <p className="text-xs text-zinc-500 my-3">Preview of {preview.comments.length} of {preview.count} visible comments. Only the sampled discussion is used.</p>
      {preview.comments.length > 0 && (available ? <Button onClick={() => void generate()} disabled={busy} className="bg-fuchsia-600 text-white hover:bg-fuchsia-700">
        {busy ? progress !== null && progress < 100 ? `Downloading model… ${progress}%` : 'Generating summary…' : 'Generate AI summary on device'}
      </Button> : <p className="text-sm italic text-zinc-500">On-device AI is unavailable in this browser. Showing original excerpts.</p>)}
      {summary && <section className="p-3 my-4 rounded-md bg-fuchsia-50 dark:bg-fuchsia-950"><h3 className="font-semibold mb-2">AI discussion summary</h3><p className="whitespace-pre-wrap text-sm">{summary}</p><p className="mt-2 text-xs text-zinc-500">Generated from excerpts. Verify against the original discussion.</p></section>}
      <h3 className="font-semibold mt-5 mb-2">Discussion excerpts</h3>
      {preview.comments.length ? <div className="space-y-3">{preview.comments.slice(0, 5).map((comment, index) => <blockquote key={index} className="border-l-2 border-orange-300 pl-3 text-sm break-words">{comment}</blockquote>)}</div> : <p className="text-sm text-zinc-500">No public comments found.</p>}
    </>}
    <a className="mt-5 block text-orange-600 underline" href={story.commentsUrl}>Open original discussion</a>
  </dialog>;
}
