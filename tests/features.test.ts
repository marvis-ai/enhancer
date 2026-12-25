import assert from 'node:assert/strict';
import test from 'node:test';
import { decodePreferences, defaultPreferences } from '../src/lib/extension/preferences';
import { decodeLibrary, emptyLibrary } from '../src/features/hacker-news/library';
import { filterStories } from '../src/features/hacker-news/story/filter';
import { nativeUrl, safeWebUrl } from '../src/features/hacker-news/urls';
import { sectionFromLocation, supportsFeed } from '../src/features/hacker-news/routes';
import type { HNStory } from '../src/features/hacker-news/contracts';

const now = Date.parse('2026-12-24T12:00:00Z');
const makeStory = (id: string, overrides: Partial<HNStory> = {}): HNStory => ({
  id, rank: Number(id), title: 'Story ' + id, url: 'https://example.com/' + id,
  domain: 'example.com', points: 5, user: 'alice', time: '1 hour ago',
  commentsCount: 2, commentsUrl: 'https://news.ycombinator.com/item?id=' + id,
  publishedAt: new Date(now - 3600000).toISOString(), ...overrides,
});
const first = makeStory('1');
const second = makeStory('2', { points: 30, commentsCount: 1 });
const old = makeStory('3', { publishedAt: '2026-12-21T12:00:00Z', commentsCount: 30 });

test('preferences are enabled by default and invalid persisted values fall back', () => {
  assert.deepEqual(decodePreferences({}), defaultPreferences);
  assert.deepEqual(decodePreferences({ 'hn:preference:enabled': false, 'hn:preference:fontSize': 'large',
    'hn:preference:theme': 'bad', 'hn:preference:compact': 'true' }),
  { enabled: false, fontSize: 'large', theme: 'system', compact: false });
});

test('library restores saved and hidden entries, rejects malformed records and discards vote authorization', () => {
  const library = decodeLibrary({
    'hn:saved:1': { ...first, voteUrl: 'https://news.ycombinator.com/vote?auth=secret' },
    'hn:saved:2': { id: '2', title: 'Incomplete', url: 'https://example.com' },
    'hn:saved:3': { ...old, url: 'javascript:alert(1)' },
    'hn:hidden:2': true, 'hn:hidden:__proto__': true,
  });
  assert.deepEqual(Object.keys(library.saved), ['1']);
  assert.equal(library.saved['1'].voteUrl, undefined);
  assert.deepEqual(Object.keys(library.hidden), ['2']);
});

test('sorting uses scores, dates, and comment counts without mutating feed order', () => {
  const stories = [first, old, second];
  assert.deepEqual(filterStories(stories, emptyLibrary, 'popular', 'all', '', false, now).map(s => s.id), ['2', '1', '3']);
  assert.deepEqual(filterStories(stories, emptyLibrary, 'recent', 'all', '', false, now).map(s => s.id), ['1', '2', '3']);
  assert.deepEqual(filterStories(stories, emptyLibrary, 'most-commented', 'all', '', false, now).map(s => s.id), ['3', '1', '2']);
  assert.deepEqual(stories.map(s => s.id), ['1', '3', '2']);
});
test('date, search, hidden and saved filters support restoring hidden stories', () => {
  const library = { saved: { '3': old }, hidden: { '1': true as const } };
  const stories = [first, second, old];
  assert.deepEqual(filterStories(stories, library, 'ranked', 'day', 'example', false, now), [second]);
  assert.deepEqual(filterStories(stories, library, 'ranked', 'day', 'story 1', true, now), [first]);
  assert.deepEqual(filterStories([], library, 'saved', 'all', '', false, now), [old]);
});
test('native pages are preserved and news alias is supported', () => {
  assert.equal(sectionFromLocation(new URL('https://news.ycombinator.com/news')), 'home');
  assert.equal(supportsFeed('/news'), true);
  for (const path of ['/item', '/login', '/submit', '/user', '/vote']) assert.equal(supportsFeed(path), false);
});
test('external story links are permitted while native actions are restricted to HN', () => {
  assert.equal(safeWebUrl('item?id=1'), 'https://news.ycombinator.com/item?id=1');
  assert.equal(safeWebUrl('javascript:alert(1)'), '');
  assert.equal(safeWebUrl('https://user:password@example.com'), '');
  assert.equal(nativeUrl('https://example.com/vote?id=1', '/vote'), '');
  assert.equal(nativeUrl('https://news.ycombinator.com/item?id=1', '/vote'), '');
  assert.equal(nativeUrl('/vote?id=1', '/vote'), 'https://news.ycombinator.com/vote?id=1');
});
