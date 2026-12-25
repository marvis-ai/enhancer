export interface HNStory {
  id: string;
  rank: number;
  title: string;
  url: string;
  domain: string;
  points: number;
  user: string;
  time: string;
  commentsCount: number;
  commentsUrl: string;
  publishedAt?: string;
  voteUrl?: string;
}

export interface HNComment {
  id: string;
  username: string;
  timestamp: string;
  title: string;
  titleUrl: string;
  body: string;
  timeAgo: string;
  voteUrl?: string;
  permalink?: string;
}

export type SectionResult =
  | { stories: HNStory[]; hasMore: boolean }
  | { comments: HNComment[]; hasMore: boolean };
