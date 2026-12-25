import test from 'node:test';
import assert from 'node:assert/strict';
import { modelAvailable, summarizeDiscussion } from '../src/features/hacker-news/story/insights';
import type { HNStory } from '../src/features/hacker-news/contracts';

const story: HNStory = { id: '1', rank: 1, title: 'Example discussion', url: 'https://example.com',
  domain: 'example.com', points: 3, user: 'reader', time: '', commentsCount: 2, commentsUrl: 'https://news.ycombinator.com/item?id=1' };

test('Sparkle reports unsupported browsers without calling a remote endpoint', async () => {
  assert.equal(await modelAvailable(), false);
});

test('on-device model receives only the provided title and comment excerpts and releases its session', async () => {
  let prompt = '';
  let destroyed = false;
  Object.defineProperty(globalThis, 'LanguageModel', { configurable: true, value: {
    availability: async () => 'available',
    create: async () => ({ prompt: async (input: string) => { prompt = input; return 'Example summary'; },
      destroy: () => { destroyed = true; } }),
  } });
  try {
    assert.equal(await modelAvailable(), true);
    const output = await summarizeDiscussion(story, { comments: ['One perspective', 'Another perspective'], count: 2 },
      new AbortController().signal, () => {});
    assert.equal(output, 'Example summary');
    assert.match(prompt, /One perspective/);
    assert.match(prompt, /Another perspective/);
    assert.ok(!prompt.includes(story.url));
    assert.equal(destroyed, true);
  } finally { Reflect.deleteProperty(globalThis, 'LanguageModel'); }
});
