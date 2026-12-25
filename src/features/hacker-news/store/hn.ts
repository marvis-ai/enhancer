import { isCommentSection } from '../routes';
import { fetchSection } from '../../../assets/scripts/hn';
import type { SectionResult, HNStory, HNComment } from '../contracts';
import { create } from 'zustand';

type Item = HNStory | HNComment;
interface SectionData {
  items: Item[];
  sectionType: 'stories' | 'comments';
  isLoading: boolean;
  isLoadingMore: boolean;
  hasMore: boolean;
  loaded: boolean;
  error: string | null;
}
interface HNStore {
  sections: Record<string, SectionData>;
  currentSection: string;
  setCurrentSection: (section: string) => void;
  initializeSection: (section: string, data: Item[], hasMore: boolean) => void;
  loadSection: (section: string, force?: boolean) => Promise<void>;
  loadMoreStories: (section: string) => Promise<void>;
}
function empty(section: string): SectionData {
  return { items: [], sectionType: isCommentSection(section) ? 'comments' : 'stories',
    isLoading: false, isLoadingMore: false, hasMore: false, loaded: false, error: null };
}
function mergeItems(previous: Item[], next: Item[]) {
  return Array.from(new Map([...previous, ...next].map(item => [item.id, item])).values());
}

export function createHNStore(fetchFeed: (section: string, append: boolean) => Promise<SectionResult>) {
  return create<HNStore>((set, get) => {
    const patch = (section: string, data: Partial<SectionData>) =>
      set(state => ({ sections: { ...state.sections, [section]: { ...(state.sections[section] ?? empty(section)), ...data } } }));
    async function request(section: string, append: boolean, force = false) {
      const existing = get().sections[section] ?? empty(section);
      if (existing.isLoading || existing.isLoadingMore || (append && !existing.hasMore) || (!append && existing.loaded && !force)) return;
      patch(section, { isLoading: !append, isLoadingMore: append, error: null });
      try {
        const result = await fetchFeed(section, append);
        const items = 'stories' in result ? result.stories : result.comments;
        const merged = append ? mergeItems(existing.items, items) : mergeItems([], items);
        patch(section, { items: merged, loaded: true,
          hasMore: result.hasMore && (!append || merged.length > existing.items.length) });
      } catch (error) {
        console.error('Unable to load section:', error);
        patch(section, { error: append ? 'Could not load more. Try again.' : 'Could not load this feed. Try again.' });
      } finally {
        patch(section, { isLoading: false, isLoadingMore: false });
      }
    }
    return {
      sections: {}, currentSection: 'home',
      setCurrentSection: section => set({ currentSection: section }),
      initializeSection: (section, items, hasMore) => patch(section, { items: mergeItems([], items), loaded: true, hasMore }),
      loadSection: (section, force) => request(section, false, force),
      loadMoreStories: section => request(section, true),
    };
  });
}

export const useHNStore = createHNStore(fetchSection);
