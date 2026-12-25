import { ResumeSectionHeading } from '@/components/resume/ResumeSectionHeading';
import TECH_SKILLS from '@/data/DB_techSkills.json';
import usePrintMode from '@/hooks/usePrintMode';
import { cn } from '@/utils/classNames';

type TTechSkillGroup = {
  readonly category: string;
  readonly primary: readonly string[];
  readonly secondary: readonly string[];
};

const skillGroups = TECH_SKILLS as readonly TTechSkillGroup[];

const TechSkillsSection = () => {
  const { isPrintMode } = usePrintMode();

  return (
    <section className={cn('print-keep', isPrintMode ? 'mt-3 px-1 pb-1 pt-2' : 'mt-2 p-2')}>
      <ResumeSectionHeading label='SKILLS' iconClass='pixel-icon-skills' keepWithNext />

      <div
        className={cn(
          'grid',
          isPrintMode
            ? 'grid-cols-2 gap-x-6 gap-y-2.5'
            : 'grid-cols-1 gap-4 sm:grid-cols-2',
        )}
      >
        {skillGroups.map(group => (
          <div key={group.category} className='min-w-0'>
            <h3
              className={cn(
                'm-0 font-semibold text-[#181717]',
                isPrintMode ? 'mb-0.5 text-[11px]' : 'mb-1 text-sm',
              )}
            >
              {group.category}
            </h3>
            <ul
              className={cn(
                'm-0 list-disc p-0 pl-3.5',
                isPrintMode ? 'space-y-0' : 'space-y-0.5',
              )}
            >
              <li
                className={cn(
                  'leading-snug text-[#444]',
                  isPrintMode ? 'text-[10px]' : 'text-xs',
                )}
              >
                {group.primary.length > 0 && (
                  <>
                    <span className='font-bold'>{group.primary.join(', ')}</span>
                    {group.secondary.length > 0 && ', '}
                  </>
                )}
                {group.secondary.join(', ')}
              </li>
            </ul>
          </div>
        ))}
      </div>
    </section>
  );
};

export default TechSkillsSection;
