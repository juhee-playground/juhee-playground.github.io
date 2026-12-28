import { useState } from 'react';

import { ScreenshotModal } from '@/components/projects/ScreenshotModal';
import { cn } from '@/utils/classNames';

interface IScreenshotsSectionProps {
  readonly items: readonly TScreenshot[];
  readonly projectName: string;
  readonly isDark: boolean;
}

const FIRST_INDEX = 0;

export const ScreenshotsSection = ({ items, projectName, isDark }: IScreenshotsSectionProps) => {
  const [selectedIndex, setSelectedIndex] = useState(FIRST_INDEX);
  const [isModalOpen, setIsModalOpen] = useState(false);

  const selected = items[selectedIndex] ?? items[FIRST_INDEX];
  if (!selected) return null;

  const getAlt = (index: number) => `${projectName} 화면 ${index + 1}`;
  const selectedAlt = getAlt(selectedIndex);
  const surfaceClass = isDark ? 'bg-white/[0.03]' : 'bg-black/[0.02]';
  const borderClass = isDark ? 'border-white/12' : 'border-black/10';
  const selectedBorderClass = isDark ? 'border-white/70' : 'border-black/60';

  return (
    <div className='flex min-w-0 flex-col gap-3'>
      <button
        type='button'
        aria-label={`${selectedAlt} 확대`}
        onClick={() => setIsModalOpen(true)}
        className={cn(
          'flex w-full cursor-zoom-in items-center justify-center overflow-hidden rounded-lg border p-0',
          'focus-visible:outline-2 focus-visible:outline-offset-2',
          surfaceClass,
          borderClass,
        )}
      >
        <img src={selected.src} alt={selectedAlt} className='block h-auto max-h-[70vh] w-full object-contain' />
      </button>

      {items.length > 1 && (
        <div
          role='group'
          aria-label='스크린샷 목록'
          className='flex gap-2 overflow-x-auto p-1 md:flex-wrap md:overflow-visible'
        >
          {items.map((item, index) => {
            const isSelected = index === selectedIndex;
            return (
              <button
                key={item.name}
                type='button'
                aria-label={`${getAlt(index)} 보기`}
                aria-pressed={isSelected}
                onClick={() => setSelectedIndex(index)}
                className={cn(
                  'h-14 w-24 shrink-0 cursor-pointer overflow-hidden rounded-sm border p-0 md:h-16 md:w-28',
                  'focus-visible:outline-2 focus-visible:outline-offset-2 transition-opacity duration-200',
                  surfaceClass,
                  isSelected ? selectedBorderClass : cn(borderClass, 'opacity-60 hover:opacity-100'),
                )}
              >
                <img src={item.src} alt='' loading='lazy' className='block h-full w-full object-contain' />
              </button>
            );
          })}
        </div>
      )}

      <ScreenshotModal
        isOpen={isModalOpen}
        src={selected.src}
        alt={selectedAlt}
        isDark={isDark}
        onClose={() => setIsModalOpen(false)}
      />
    </div>
  );
};
