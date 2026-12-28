import { cn } from '@/utils/classNames';

interface ITechnicalDecisionsSectionProps {
  readonly items: readonly TTechnicalDecision[];
  readonly isDark: boolean;
}

const NUMBER_LENGTH = 2;

export const TechnicalDecisionsSection = ({ items, isDark }: ITechnicalDecisionsSectionProps) => (
  <ol className='m-0 flex list-none flex-col gap-6 p-0 md:gap-8'>
    {items.map(({ title, description }, index) => (
      <li
        key={`${title}_${index}`}
        className={cn(
          'flex flex-col gap-2 md:flex-row md:gap-6',
          index > 0 && 'border-t pt-6 md:pt-8',
          isDark ? 'border-white/10' : 'border-black/8',
        )}
      >
        <span
          aria-hidden='true'
          className={cn(
            'shrink-0 font-mono text-xs tabular-nums md:w-8 md:pt-1 md:text-sm',
            isDark ? 'text-white/45' : 'text-black/40',
          )}
        >
          {String(index + 1).padStart(NUMBER_LENGTH, '0')}
        </span>
        <div className='flex min-w-0 flex-col gap-2'>
          <h3 className={cn('m-0 text-base font-semibold leading-snug md:text-lg', isDark ? 'text-white' : 'text-[#181717]')}>
            {title}
          </h3>
          <p
            className={cn(
              'm-0 whitespace-pre-line text-sm font-normal leading-[1.75] md:text-md',
              isDark ? 'text-white/75' : 'text-black/70',
            )}
          >
            {description}
          </p>
        </div>
      </li>
    ))}
  </ol>
);
