import TECH_SKILLS from '@/data/DB_techSkills.json';
import usePrintMode from '@/hooks/usePrintMode';
import { useSettings } from '@/stores/useSettings';
import { cn } from '@/utils/classNames';

type TTechSkillGroup = {
  readonly category: string;
  readonly primary: readonly string[];
  readonly secondary: readonly string[];
};

const skillGroups = TECH_SKILLS as readonly TTechSkillGroup[];

const TechSkillsSection = () => {
  const { isPrintMode } = usePrintMode();
  const { pointColor } = useSettings();

  return (
    <section className={cn('print-keep', isPrintMode ? 'mt-3 px-1 pb-1 pt-2' : 'mt-2 p-2')}>
      <div className={cn('print-keep-with-next flex flex-col', isPrintMode ? 'mb-2 gap-1.5' : 'mb-3 gap-2')}>
        <h4
          style={{ color: pointColor.hex }}
          className={cn(
            'm-0 px-1 leading-4 uppercase',
            isPrintMode
              ? 'text-[10px] font-semibold tracking-[0.14em]'
              : 'pixel-font text-[11px]',
          )}
        >
          SKILLS
        </h4>
        <hr className={cn('m-0 w-full', isPrintMode ? 'border-[#ddd]' : 'border-black/10')} />
      </div>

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
