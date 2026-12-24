interface EnhancedSiteProps {
  title: string;
  domain: string;
  className: string;
}

export const EnhancedSites: EnhancedSiteProps[] = [
  {
    title: 'Hacker News',
    domain: 'news.ycombinator.com',
    className: 'text-orange-500 dark:text-orange-800',
  },
];
