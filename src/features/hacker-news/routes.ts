export const paths = {
  home: '/',
  new: '/newest',
  past: '/front',
  newcomments: '/newcomments',
  bestcomments: '/bestcomments',
  best24comments: '/bestcomments?h=24',
  ask: '/ask',
  show: '/show',
  jobs: '/jobs',
} as const;

export type Section = keyof typeof paths;

export function sectionFromLocation({ pathname, search }: Pick<URL, 'pathname' | 'search'>): Section {
  if (pathname === paths.bestcomments && new URLSearchParams(search).get('h') === '24') {
    return 'best24comments';
  }
  return (Object.keys(paths) as Section[]).find(key => paths[key] === pathname) ?? 'home';
}

export function isCommentSection(section: string) {
  return section === 'newcomments' || section === 'bestcomments' || section === 'best24comments';
}
