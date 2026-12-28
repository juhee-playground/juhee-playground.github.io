import { cn } from '@/utils/classNames';

interface IRetrospectiveSectionProps {
  readonly groups: readonly TRetrospectiveGroup[];
  readonly isDark: boolean;
}

const NUMBER_LENGTH = 2;

const RetrospectiveEntry = ({ entry, isDark }: { readonly entry: TRetrospectiveEntry; readonly isDark: boolean }) => (
  <div className='flex flex-col gap-2.5'>
    {entry.title && (
      <h4
        className={cn(
          'm-0 flex items-baseline gap-3 text-base font-semibold leading-snug md:text-lg',
          isDark ? 'text-white' : 'text-[#181717]',
        )}
      >
        <span
          className={cn(
            'shrink-0 font-mono text-xs font-normal tabular-nums md:text-sm',
            isDark ? 'text-white/45' : 'text-black/40',
          )}
        >
          {entry.number.padStart(NUMBER_LENGTH, '0')}
        </span>
        <span className='min-w-0 break-keep'>{entry.title}</span>
      </h4>
    )}
    {entry.paragraphs.map((paragraph, index) => (
      <p
        key={`${index}_${paragraph}`}
        className={cn(
          'm-0 break-keep text-pretty text-[15px] leading-[1.85] [overflow-wrap:anywhere] md:text-base md:leading-[1.9]',
          isDark ? 'text-white/75' : 'text-black/70',
        )}
      >
        {paragraph}
      </p>
    ))}
  </div>
);

export const RetrospectiveSection = ({ groups, isDark }: IRetrospectiveSectionProps) => (
  <div className='flex flex-col gap-8 md:gap-10'>
    {groups.map((group, groupIndex) => (
      <div
        key={`${group.title}_${groupIndex}`}
        className={cn(
          'flex flex-col gap-5',
          groupIndex > 0 && 'border-t pt-8 md:pt-10',
          isDark ? 'border-white/10' : 'border-black/8',
        )}
      >
        {group.title && (
          <h3
            className={cn(
              'm-0 text-xs font-semibold uppercase tracking-wider',
              isDark ? 'text-white/55' : 'text-black/50',
            )}
          >
            {group.title}
          </h3>
        )}
        <div className='flex flex-col gap-7'>
          {group.entries.map((entry, entryIndex) => (
            <RetrospectiveEntry key={`${entry.title}_${entryIndex}`} entry={entry} isDark={isDark} />
          ))}
        </div>
      </div>
    ))}
  </div>
);
