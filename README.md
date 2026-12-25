# Enhancer AI

A browser extension that enhances the Hacker News reading experience with a modern interface and optional on-device AI discussion insights.

## Features

- Enhanced story and comment feeds, including New, Past, Ask, Show, Jobs, and comment filters.
- Native Hacker News links for article reading, full discussions, voting, submitting, and account access.
- Ranked, popular, recent, and most-commented sorting for loaded stories. Search, date filters, and a saved-stories view.
- Save and remove bookmarks, hide stories, and reveal or restore hidden stories.
- Shared font size, compact mode, and light, dark, or system appearance.
- Reading progress, back-to-top, infinite scrolling, and manual pagination retry.
- Sparkle discussion insights with public comment excerpts and optional Chrome on-device summaries.
- Popup enable/disable switch, persistent local settings, and native fallback on unsupported pages.

## Installation

Requires a modern Chromium browser, Node.js 22+ and pnpm.

```bash
pnpm install
pnpm build
```

Open `chrome://extensions/`, enable Developer mode, choose Load unpacked, and select the `dist` folder. Reload the extension after rebuilding, then visit [Hacker News](https://news.ycombinator.com/).

## Development

```bash
pnpm typecheck
pnpm lint
pnpm test
pnpm build
pnpm dev
```

See [ARCHITECTURE.md](ARCHITECTURE.md) for module boundaries and the build lifecycle.

## Notes

- Ranking, filtering, and dates use currently loaded stories. Load additional pages to search or sort more results.
- Bookmarks, hidden stories, and appearance are saved locally in the browser.
- Native individual discussions and account pages remain available. HN authentication and vote handling stay with Hacker News.
- Sparkle uses the browser's Prompt API when supported and may require a model download. Other browsers show original discussion excerpts. No external AI service is contacted.
- Hacker News is the only supported site. Reddit and additional sites are future work.

## License

MIT
