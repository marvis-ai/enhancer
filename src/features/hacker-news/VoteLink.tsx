import { FaCaretUp } from 'react-icons/fa';
import { loginUrl, nativeUrl } from './urls';

export function VoteLink({ voteUrl, itemUrl }: { voteUrl?: string; itemUrl: string }) {
  const direct = nativeUrl(voteUrl ?? '', '/vote');
  const fallback = nativeUrl(itemUrl, '/item') || loginUrl(location);
  return <a href={direct || fallback} title={direct ? 'Upvote on Hacker News' : 'Open Hacker News to vote or sign in'}
    aria-label={direct ? 'Upvote on Hacker News' : 'Open Hacker News to vote or sign in'}
    className="flex size-9 items-center justify-center rounded-md text-zinc-400 hover:text-orange-500 focus-visible:outline focus-visible:outline-orange-500">
    <FaCaretUp className="size-6" />
  </a>;
}
