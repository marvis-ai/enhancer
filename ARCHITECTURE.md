# Enhancer AI architecture

## Overview

Enhancer AI is a Manifest V3 browser extension. The Hacker News adapter runs as one TypeScript content bundle. A popup shares the extension's preferences through Chrome storage. Native Hacker News links handle voting, account actions, submitting, and opening individual discussions.

```mermaid
flowchart TD
  A["Native HN feed"] --> B["HN parser and fetch service"]
  B --> C["Zustand section store"]
  C --> D["React feed in Shadow DOM"]
  P["Extension popup"] --> S["Chrome local storage"]
  S --> D
  D --> S
  D --> E["Native HN actions"]
  D --> F["On-device discussion summary"]
```

## Responsibilities

| Module | Responsibility |
| --- | --- |
| `src/assets/scripts/hn.ts` | Parse the native page and fetch additional same-origin feed pages. Normalize URLs and sanitize comment markup. |
| `src/features/hacker-news/routes.ts` | Map feed navigation and identify pages that can be enhanced. |
| `src/features/hacker-news/contracts.ts` | Shared typed story, comment, and section result contracts. |
| `src/features/hacker-news/index.tsx` | Read preferences, initialize feed data, mount React and scoped styles, restore native content on startup or render failure. |
| `src/features/hacker-news/store/hn.ts` | Cache each section, deduplicate pagination results, maintain loading and retry state. The store factory accepts a fetch dependency for tests. |
| `src/features/hacker-news/story/filter.ts` | Pure sorting, search, date, saved, and hidden filters. |
| `src/features/hacker-news/library.ts` | Persist saved snapshots and hidden IDs in separate local storage keys. Vote authorization URLs are never saved. |
| `src/lib/extension/preferences.ts` | Validate and persist shared enhancement and reading settings. |
| `src/features/hacker-news/story/insights.ts` | Fetch public discussion excerpts and optionally summarize them with Chrome's on-device model. |
| `scripts/build-content.ts` | Build the fixed-name content bundle and CSS. |

## Lifecycle

1. Chrome runs the content script after document idle.
2. The adapter checks whether the current path is an eligible feed and enhancement is enabled.
3. It parses the original HN DOM. On unsupported or unexpected markup it leaves the original page visible.
4. React mounts in a closed Shadow DOM. The original center element is hidden after stylesheet loading and a successful React commit.
5. Navigation within enhanced feeds updates browser history and uses the cached section store. Individual discussions and account actions navigate to the original HN pages.
6. Requests are same-origin and deduplicated by URL. Failed requests show a retry action. Paging stops after a repeated or empty page.
7. Reading preferences and the story library synchronize through storage change events. The popup reloads the active tab when enhancement is toggled.

## Build and validation

- `pnpm typecheck` checks application, tests, and tooling.
- `pnpm lint` checks TypeScript source.
- `pnpm test` runs the Node test suite.
- `pnpm build` builds the popup, copies public assets, and builds the content bundle.
- `pnpm dev` watches both bundle targets.

The manifest declares `assets/hn-ui.js` as the only content script. The stylesheet `assets/hn-ui.css` is a web-accessible extension resource on Hacker News and is loaded into the shadow root. Neither stylesheet nor enhancement logic changes unsupported native pages.

## Privacy and limitations

Saved stories and preferences are stored locally in Chrome. Sparkle samples up to 12 public discussion comments from Hacker News. Optional summarization uses the browser's on-device model when available. No API keys, background cloud service, or external AI endpoint are configured. The preview remains usable without AI. Search, popularity sorting, and date filters operate on loaded feed items. Reddit remains an unimplemented adapter.
