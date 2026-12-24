import type { HNStory, HNComment, SectionResult } from './features/hacker-news/contracts';

declare global {
  interface Window {
    __ENHANCER_AI_STORIES__?: HNStory[];
    __ENHANCER_AI_COMMENTS__?: HNComment[];
    __ENHANCER_AI_FETCH_SECTION__?: (
      section: string,
      isNextPage?: boolean,
    ) => Promise<SectionResult>;
  }
}
