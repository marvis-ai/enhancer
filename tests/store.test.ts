import test from 'node:test';
import assert from 'node:assert/strict';
import { createHNStore } from '../src/features/hacker-news/store/hn.ts';

const comment = { id: '1', username: 'reader', timestamp: '', title: '', titleUrl: '', body: 'Hi', timeAgo: '' };
const story = { id: '1', rank: 1, title: 'One', url: 'https://example.com', domain: 'example.com', points: 1,
  user: '', time: '', commentsCount: 0, commentsUrl: '' };

test('an empty final page preserves existing comments and stops pagination', async () => {
  const store = createHNStore(async () => ({ comments: [], hasMore: false }));
  store.getState().initializeSection('newcomments', [comment], true);
  await store.getState().loadMoreStories('newcomments');
  const section = store.getState().sections.newcomments;
  assert.deepEqual(section.items, [comment]);
  assert.equal(section.hasMore, false);
  assert.equal(section.isLoadingMore, false);
});

test('deduplicates overlapping pages and preserves cached stories across section changes', async () => {
  let calls = 0;
  const store = createHNStore(async () => { calls++; return { stories: [story, { ...story, id: '2' }], hasMore: true }; });
  store.getState().initializeSection('home', [story], true);
  await Promise.all([store.getState().loadMoreStories('home'), store.getState().loadMoreStories('home')]);
  assert.equal(calls, 1);
  assert.deepEqual(store.getState().sections.home.items.map(item => item.id), ['1', '2']);
  await store.getState().loadSection('home');
  assert.equal(calls, 1);
});

test('failed loads can be retried and pagination errors preserve existing entries', async () => {
  let fails = true;
  const store = createHNStore(async () => {
    if (fails) throw new Error('offline');
    return { comments: [comment], hasMore: true };
  });
  await store.getState().loadSection('newcomments');
  assert.equal(store.getState().sections.newcomments.loaded, false);
  assert.ok(store.getState().sections.newcomments.error);
  fails = false;
  await store.getState().loadSection('newcomments');
  assert.equal(store.getState().sections.newcomments.loaded, true);
  fails = true;
  await store.getState().loadMoreStories('newcomments');
  const section = store.getState().sections.newcomments;
  assert.deepEqual(section.items, [comment]);
  assert.equal(section.hasMore, true);
  assert.ok(section.error);
  assert.equal(section.isLoadingMore, false);
});
