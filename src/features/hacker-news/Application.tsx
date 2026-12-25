import { isCommentSection, sectionFromLocation, supportsFeed } from './routes';
import { useEffect, useCallback, useLayoutEffect, useState } from 'react';
import { HNHeader } from './header';
import { StoryList } from './story/list';
import { CommentList } from './comment/list';
import { CommentsTabbar } from './header/comments-tabbar';
import { useHNStore } from './store/hn';
import { usePreferences } from '@/lib/extension/use-preferences';
import type { Preferences } from '@/lib/extension/preferences';
import type { Account } from './header/user-nav';
import { ReadingProgress } from './ReadingProgress';

export const HackerNewsApp = ({ initialPreferences, account, onReady }: {
  initialPreferences: Preferences; account: Account; onReady: () => void;
}) => {
  const currentSection = useHNStore(state => state.currentSection);
  const setCurrentSection = useHNStore(state => state.setCurrentSection);
  const loadSection = useHNStore(state => state.loadSection);
  const { preferences } = usePreferences(initialPreferences);
  const [systemDark, setSystemDark] = useState(() => matchMedia('(prefers-color-scheme: dark)').matches);
  useLayoutEffect(onReady, [onReady]);
  useEffect(() => {
    if (!preferences.enabled) location.reload();
  }, [preferences.enabled]);

  useEffect(() => {
    const media = matchMedia('(prefers-color-scheme: dark)');
    const listener = () => setSystemDark(media.matches);
    media.addEventListener('change', listener);
    return () => media.removeEventListener('change', listener);
  }, []);
  const dark = preferences.theme === 'dark' || (preferences.theme === 'system' && systemDark);
  const navigate = useCallback((section: string) => {
    setCurrentSection(section);
    window.scrollTo({ top: 0 });
    void loadSection(section);
  }, [setCurrentSection, loadSection]);

  useEffect(() => {
    const pop = () => {
      if (!supportsFeed(location.pathname)) { location.reload(); return; }
      navigate(sectionFromLocation(location));
    };
    window.addEventListener('popstate', pop);
    return () => window.removeEventListener('popstate', pop);
  }, [navigate]);

  const showingComments = isCommentSection(currentSection);
  return <div className={dark ? 'dark' : ''} style={{ colorScheme: dark ? 'dark' : 'light' }}>
    <main data-font={preferences.fontSize} data-compact={preferences.compact}
      className="enhancer-shell min-h-screen bg-linear-to-br from-purple-50/85 via-pink-50/85 to-orange-50/85 dark:from-zinc-900 dark:via-slate-800 dark:to-zinc-800 text-zinc-700 dark:text-zinc-300">
      <HNHeader preferences={preferences} account={account} onNavigate={navigate} currentSection={currentSection} />
      <ReadingProgress />
      <div className="max-w-5xl mx-auto px-3 sm:px-6 py-6">
        {showingComments && <CommentsTabbar activeTab={currentSection} onNavigate={navigate} />}
        {showingComments ? <CommentList currentSection={currentSection} /> : <StoryList currentSection={currentSection} />}
      </div>
    </main>
  </div>;
};
