import { paths, isCommentSection, type Section } from '../routes';
import { Button } from '@/components/ui/button';

import { UserNav } from '@/features/hacker-news/header/user-nav';
import { HNLogo } from '@/features/hacker-news/header/hn-logo';

interface HNHeaderProps {
  onNavigate?: (section: string) => void;
  currentSection?: string;
}

export const HNHeader = ({
  onNavigate,
  currentSection = 'home',
}: HNHeaderProps) => {
  const navItems = [
    { id: 'new', label: 'new' },
    { id: 'past', label: 'past' },
    { id: 'newcomments', label: 'comments' },
    { id: 'ask', label: 'ask' },
    { id: 'show', label: 'show' },
    { id: 'jobs', label: 'jobs' },
  ] as const;

  const handleNavClick = (item: { id: Section }) => {
    window.history.pushState(null, '', paths[item.id]);
    onNavigate?.(item.id);
  };

  const handleLogoClick = () => {
    window.history.pushState(null, '', '/');
    onNavigate?.('home');
  };

  return (
    <header className='bg-white/75 dark:bg-zinc-900/75 backdrop-blur-xs border-b border-zinc-200 sticky top-0 z-50'>
      <div className='max-w-7xl mx-auto px-6 py-4'>
        <div className='flex items-center justify-between gap-6'>
          <div className='flex items-center gap-4'>
            {/* Logo */}
            <HNLogo onNavigate={handleLogoClick} />
            {/* Navigation Menu */}
            <nav className='flex items-center gap-1'>
              {navItems.map((item) => (
                <Button
                  key={item.id}
                  onClick={() => handleNavClick(item)}
                  variant='ghost'
                  className={`cursor-pointer transition-colors ${
                    (currentSection === item.id || (item.id === 'newcomments' && isCommentSection(currentSection)))
                      ? 'text-zinc-800 font-medium'
                      : 'text-zinc-500 hover:text-zinc-800'
                  }`}>
                  {item.label}
                </Button>
              ))}
            </nav>
          </div>

          {/* Right Side Actions */}
          <UserNav />
        </div>
      </div>
    </header>
  );
};
