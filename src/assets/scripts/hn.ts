import { paths, isCommentSection, type Section } from '../../features/hacker-news/routes';
import type { HNStory, HNComment, SectionResult } from '../../features/hacker-news/contracts';
import { HN_ORIGIN, nativeUrl, safeWebUrl } from '../../features/hacker-news/urls';

const text = (row: ParentNode, selector: string) => row.querySelector(selector)?.textContent?.trim() ?? '';
const href = (row: ParentNode, selector: string) => row.querySelector(selector)?.getAttribute('href') ?? '';
const validId = (id: string | null): id is string => !!id && /^\d+$/.test(id);
const count = (value: string) => Math.max(0, parseInt(value, 10) || 0);

function voteUrl(row: Element, id: string) {
  const url = nativeUrl(href(row, 'a.votelink[id^="up_"]'), '/vote');
  if (!url) return undefined;
  const query = new URL(url).searchParams;
  return query.get('id') === id && query.get('how') === 'up' ? url : undefined;
}

export function scrapeStories(doc: Document): HNStory[] {
  return Array.from(doc.querySelectorAll('tr.athing')).flatMap(row => {
    const id = row.getAttribute('id');
    const title = text(row, '.titleline > a');
    const url = safeWebUrl(href(row, '.titleline > a'));
    if (!validId(id) || !title || !url) return [];
    const meta = row.nextElementSibling;
    const comments = meta && Array.from(meta.querySelectorAll('.subtext a')).find(link =>
      /\b(?:comment|comments|discuss)\b/i.test(link.textContent ?? ''),
    );
    const age = meta?.querySelector('.age')?.getAttribute('title')?.split(' ')[0];
    return [{
      id, rank: count(text(row, '.rank')), title, url, domain: text(row, '.sitestr'),
      points: meta ? count(text(meta, '.score')) : 0,
      user: meta ? text(meta, '.hnuser') : '',
      time: meta ? text(meta, '.age') : '',
      commentsCount: count(comments?.textContent ?? ''),
      commentsUrl: nativeUrl(comments?.getAttribute('href') ?? '', '/item') || HN_ORIGIN + '/item?id=' + id,
      publishedAt: age && !Number.isNaN(Date.parse(age)) ? age : undefined,
      voteUrl: voteUrl(row, id),
    }];
  });
}

// Preserve comment formatting with a strict element and attribute allowlist.
const allowed = new Set(['P', 'BR', 'B', 'STRONG', 'I', 'EM', 'CODE', 'PRE', 'BLOCKQUOTE', 'A', 'UL', 'OL', 'LI']);
export function sanitizeComment(element: Element): string {
  const output = element.ownerDocument.createElement('div');
  function copy(node: Node, target: Node) {
    if (node.nodeType === 3) { target.appendChild(element.ownerDocument.createTextNode(node.textContent ?? '')); return; }
    if (node.nodeType !== 1) return;
    const el = node as Element;
    if (['SCRIPT', 'STYLE', 'IFRAME', 'OBJECT', 'SVG', 'FORM'].includes(el.tagName)) return;
    if (!allowed.has(el.tagName)) { el.childNodes.forEach(child => copy(child, target)); return; }
    const next = element.ownerDocument.createElement(el.tagName.toLowerCase());
    if (el.tagName === 'A') {
      const url = safeWebUrl(el.getAttribute('href') ?? '');
      if (url) { next.setAttribute('href', url); next.setAttribute('rel', 'noopener noreferrer'); next.setAttribute('target', '_blank'); }
    }
    target.appendChild(next);
    el.childNodes.forEach(child => copy(child, next));
  }
  element.childNodes.forEach(node => copy(node, output));
  return output.innerHTML;
}

export function scrapeComments(doc: Document): HNComment[] {
  return Array.from(doc.querySelectorAll('tr.athing.comtr, tr.athing:has(.commtext)')).flatMap(row => {
    const id = row.getAttribute('id');
    const username = text(row, '.comhead .hnuser');
    const content = row.querySelector('.comment .commtext');
    if (!validId(id) || !username || !content || !content.textContent?.trim()) return [];
    const timeAgo = text(row, '.comhead .age a');
    return [{
      id, username, timestamp: row.querySelector('.age')?.getAttribute('title') ?? timeAgo,
      title: text(row, '.comhead .onstory a'),
      titleUrl: nativeUrl(href(row, '.comhead .onstory a'), '/item'),
      body: sanitizeComment(content), timeAgo,
      permalink: nativeUrl(href(row, '.age a'), '/item') || HN_ORIGIN + '/item?id=' + id,
      voteUrl: voteUrl(row, id),
    }];
  });
}

export function getNextPageUrl(doc: Document, base = HN_ORIGIN): string | null {
  return nativeUrl(href(doc, 'a.morelink[rel="next"], a.morelink'), undefined, base) || null;
}

const nextPageUrls = new Map<Section, string | null>();
const pending = new Map<string, Promise<Document>>();

export async function fetchDocument(value: string): Promise<Document> {
  const url = nativeUrl(value);
  if (!url) throw new Error('Unsupported Hacker News URL');
  const existing = pending.get(url);
  if (existing) return existing;
  const request = fetch(url, { signal: AbortSignal.timeout(20000) }).then(async response => {
    if (!response.ok) throw new Error(`HTTP ${response.status}`);
    if (!nativeUrl(response.url)) throw new Error('Unexpected response location');
    return new DOMParser().parseFromString(await response.text(), 'text/html');
  });
  pending.set(url, request);
  try { return await request; }
  finally { pending.delete(url); }
}

export function initializeFeed(section: Section, doc: Document, base: string): SectionResult {
  const next = getNextPageUrl(doc, base);
  nextPageUrls.set(section, next);
  return isCommentSection(section)
    ? { comments: scrapeComments(doc), hasMore: !!next }
    : { stories: scrapeStories(doc), hasMore: !!next };
}

export async function fetchSection(section: string, isNextPage = false): Promise<SectionResult> {
  if (!Object.hasOwn(paths, section)) throw new Error('Unknown section');
  const key = section as Section;
  const url = isNextPage ? nextPageUrls.get(key) : HN_ORIGIN + paths[key];
  if (!url) return isCommentSection(key) ? { comments: [], hasMore: false } : { stories: [], hasMore: false };
  const doc = await fetchDocument(url);
  const result = initializeFeed(key, doc, url);
  if (nextPageUrls.get(key) === url) {
    nextPageUrls.set(key, null);
    return { ...result, hasMore: false };
  }
  return result;
}

export function readAccount(doc: Document) {
  const username = text(doc, '#me');
  return { username, karma: text(doc, '#karma') };
}
