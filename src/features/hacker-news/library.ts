import type { HNStory } from './contracts';
import { nativeUrl, safeWebUrl } from './urls';

export type Library = { saved: Record<string, HNStory>; hidden: Record<string, true> };
export const emptyLibrary: Library = { saved: {}, hidden: {} };
const savedPrefix = 'hn:saved:';
const hiddenPrefix = 'hn:hidden:';

export function decodeLibrary(values: Record<string, unknown>): Library {
  const saved: Record<string, HNStory> = Object.create(null);
  const hidden: Record<string, true> = Object.create(null);
  for (const [key, value] of Object.entries(values)) {
    if (key.startsWith(savedPrefix) && value && typeof value === 'object') {
      const row = value as Partial<HNStory>;
      if (typeof row.id !== 'string' || !/^\d+$/.test(row.id) || key !== savedPrefix + row.id ||
        typeof row.title !== 'string' || typeof row.url !== 'string' ||
        typeof row.domain !== 'string' || typeof row.user !== 'string' || typeof row.time !== 'string' ||
        typeof row.rank !== 'number' || typeof row.points !== 'number' || typeof row.commentsCount !== 'number' ||
        typeof row.commentsUrl !== 'string') continue;
      const url = safeWebUrl(row.url);
      const commentsUrl = nativeUrl(row.commentsUrl, '/item');
      if (!url) continue;
      saved[row.id] = { id: row.id, title: row.title, url, domain: row.domain, user: row.user,
        time: row.time, rank: row.rank, points: row.points, commentsCount: row.commentsCount, commentsUrl,
        publishedAt: typeof row.publishedAt === 'string' ? row.publishedAt : undefined };
    }
    if (key.startsWith(hiddenPrefix) && value === true && /^\d+$/.test(key.slice(hiddenPrefix.length))) hidden[key.slice(hiddenPrefix.length)] = true;
  }
  return { saved, hidden };
}

export async function setSaved(story: HNStory, saved: boolean) {
  const key = savedPrefix + story.id;
  if (saved) {
    const copy = { ...story };
    delete copy.voteUrl;
    await chrome.storage.local.set({ [key]: copy });
  }
  else await chrome.storage.local.remove(key);
}

export async function setHidden(id: string, hidden: boolean) {
  const key = hiddenPrefix + id;
  if (hidden) await chrome.storage.local.set({ [key]: true });
  else await chrome.storage.local.remove(key);
}
