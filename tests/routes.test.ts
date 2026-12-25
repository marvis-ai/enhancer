import assert from 'node:assert/strict';
import test from 'node:test';
import { isCommentSection, paths, sectionFromLocation } from '../src/features/hacker-news/routes.ts';

for (const [section, path] of Object.entries(paths)) {
  test(`round-trip ${section}`, () => {
    const url = new URL(path, 'https://news.ycombinator.com');
    assert.equal(sectionFromLocation(url), section);
    assert.equal(isCommentSection(section), path.includes('comments'));
  });
}

test('matches the exact 24-hour filter regardless of parameter order', () => {
  const section = (search: string) => sectionFromLocation({ pathname: '/bestcomments', search });
  assert.equal(section('?p=2&h=24'), 'best24comments');
  assert.equal(section('?h=240'), 'bestcomments');
  assert.equal(section('?otherh=24'), 'bestcomments');
});
