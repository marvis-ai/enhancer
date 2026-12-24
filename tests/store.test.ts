import test from 'node:test';
import assert from 'node:assert/strict';
import { useHNStore } from '../src/features/hacker-news/store/hn.ts';

test('an empty final page preserves existing comments and stops pagination', async () => {
  const comment = {
    id: '1', username: 'reader', timestamp: '', title: '', titleUrl: '', body: 'Hi', timeAgo: '',
  };
  const initial = useHNStore.getState();
  Object.defineProperty(globalThis, 'window', {
    configurable: true,
    value: { __ENHANCER_AI_FETCH_SECTION__: async () => ({ comments: [], hasMore: false }) },
  });
  try {
    initial.initializeSection('newcomments', [comment], true);
    await initial.loadMoreStories('newcomments');
    const section = useHNStore.getState().sections.newcomments;
    assert.deepEqual(section.items, [comment]);
    assert.equal(section.hasMore, false);
    assert.equal(section.isLoadingMore, false);
  } finally {
    Reflect.deleteProperty(globalThis, 'window');
    useHNStore.setState(initial, true);
  }
});
