# Hacker News adapter

The content entry point is `index.tsx`. It reads extension preferences, initializes the feed from the native document, and mounts the React interface in a Shadow DOM. The parser and same-origin request service live in `src/assets/scripts/hn.ts`.

The section store accepts a fetch function through its factory, keeping UI and networking separate. The library stores saved stories and hidden IDs in Chrome local storage. Sorting and filtering are pure functions.

Run the project-level typecheck, lint, tests, and build before loading the extension in Chrome. Inspect the supported feed routes, native discussion pages, popup toggling, persistence across reloads, and Sparkle on a device with and without on-device AI support.
