import { paths, type Section } from '../routes';
import { CalendarIcon, ClockIcon, TrendingUpIcon } from 'lucide-react';

import { Button } from '@/components/ui/button';

import { cn } from '@/lib/utils';

interface CommentsTabbarProps {
  activeTab: string;
  onNavigate: (section: string) => void;
}

export const CommentsTabbar = ({ activeTab, onNavigate }: CommentsTabbarProps) => {
  const handleTabClick = (section: Section) => {
    window.history.pushState({}, '', paths[section]);
    onNavigate(section);
  };

  return (
    <div className='flex items-center gap-2 mb-4'>
      <Button
        variant='ghost'
        className={cn(
          'gap-2 cursor-pointer',
          activeTab === 'newcomments'
            ? 'bg-white/75 dark:bg-zinc-900/75 text-primary-foreground'
            : '',
        )}
        onClick={() => handleTabClick('newcomments')}>
        <ClockIcon className='size-4' />
        New
      </Button>

      <Button
        variant='ghost'
        className={cn(
          'gap-2 cursor-pointer',
          activeTab === 'bestcomments'
            ? 'bg-white/75 dark:bg-zinc-900/75 text-primary-foreground'
            : '',
        )}
        onClick={() => handleTabClick('bestcomments')}>
        <TrendingUpIcon className='size-4' />
        Best
      </Button>

      <Button
        variant='ghost'
        className={cn(
          'gap-2 cursor-pointer',
          activeTab === 'best24comments'
            ? 'bg-white/75 dark:bg-zinc-900/75 text-primary-foreground'
            : '',
        )}
        onClick={() => handleTabClick('best24comments')}>
        <CalendarIcon className='size-4' />
        24h
      </Button>
    </div>
  );
};
