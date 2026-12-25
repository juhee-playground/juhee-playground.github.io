import { useTheme } from '@mui/material/styles';

import usePrintMode from '@/hooks/usePrintMode';
import { cn } from '@/utils/classNames';
import {
  formatResumeDateRange,
  formatResumeDuration,
  formatResumeRole,
} from '@/utils/resumeDisplay';
import { sortProjectsByResumeOrder } from '@/utils/sortProjectsByResumeOrder';

import SubListItem from './SubListItem';

const formatHistoryMonth = (value: string): string => value.replace('-', '.');

const formatHistoryPeriod = (start: string, end: string): string =>
  `${formatHistoryMonth(start)} – ${formatHistoryMonth(end)}`;

const CardListItem = ({ info, subInfo, filters, hideCompanyHeader = false }: ICardListProps) => {
  const companyData = info;
  const { isPrintMode, mode } = usePrintMode();
  const isDark = useTheme().palette.mode === 'dark';
  const isToyCompany = companyData.type === 'T';
  const visibleDescriptions = isPrintMode
    ? companyData.description.slice(0, isToyCompany ? 0 : 2)
    : companyData.description;
  const companyProjects = sortProjectsByResumeOrder(
    subInfo?.filter(project => project.companyId === companyData.id) ?? [],
  );
  const participationHistory = companyData.participationHistory ?? [];
  const hasParticipationHistory = participationHistory.length > 0;
  const dateRange = formatResumeDateRange(companyData.startDate, companyData.endDate);
  const duration = formatResumeDuration(companyData.period);
  const roleLabel = formatResumeRole(companyData.role);
  const mutedClass = isPrintMode ? 'text-[#666]' : isDark ? 'text-white/55' : 'text-black/55';

  return (
    <div
      key={`company__${companyData.id}`}
      className={cn(
        'flex flex-col',
        isPrintMode ? 'mb-3 block bg-white p-1 shadow-none' : 'mb-8',
        isPrintMode && `box__container--${mode}`,
      )}
      id={companyData.id}
    >
      {!hideCompanyHeader && (
        <div className='print-keep-with-next flex flex-col gap-1.5'>
          <div className='flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1'>
            <h3
              className={cn(
                'm-0 min-w-0 flex-1 font-semibold leading-snug',
                isPrintMode ? 'text-base' : 'text-xl',
              )}
            >
              {companyData.name}
            </h3>
            {dateRange && (
              <p className={cn('m-0 shrink-0 tabular-nums leading-snug', isPrintMode ? 'text-xs' : 'text-sm', mutedClass)}>
                {dateRange}
              </p>
            )}
          </div>

          {companyData.type === 'C' && (
            <div className='flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1'>
              <p className={cn('m-0 min-w-0 flex-1 leading-snug', isPrintMode ? 'text-xs' : 'text-sm')}>
                {roleLabel}
              </p>
              {duration && (
                <p className={cn('m-0 shrink-0 tabular-nums leading-snug', isPrintMode ? 'text-xs' : 'text-sm', mutedClass)}>
                  {duration}
                </p>
              )}
            </div>
          )}

          {visibleDescriptions.length > 0 && (
            <div className={cn('flex flex-col', isPrintMode ? 'mt-1 gap-0.5' : 'mt-1 gap-1')}>
              {visibleDescriptions.map((text, index) => (
                <p
                  key={`description_${index}`}
                  className={cn(
                    'm-0 leading-relaxed',
                    isPrintMode ? 'text-xs text-[#444]' : 'text-sm',
                    !isPrintMode && (isDark ? 'text-white/75' : 'text-black/75'),
                  )}
                >
                  {text}
                </p>
              ))}
            </div>
          )}

          {hasParticipationHistory && (
            <ul className={cn('m-0 flex list-none flex-col p-0', isPrintMode ? 'mt-1 gap-0.5' : 'mt-1 gap-1')}>
              {participationHistory.map(item => (
                <li
                  key={`${companyData.id}_${item.start}_${item.type}`}
                  className={cn(
                    'flex flex-wrap items-baseline justify-between gap-x-3 gap-y-0.5 leading-snug',
                    isPrintMode ? 'text-xs text-[#666]' : 'text-xs',
                    !isPrintMode && mutedClass,
                  )}
                >
                  <span className='m-0 min-w-0'>{item.type}</span>
                  <span className='m-0 shrink-0 tabular-nums'>{formatHistoryPeriod(item.start, item.end)}</span>
                </li>
              ))}
            </ul>
          )}
        </div>
      )}

      <div className={cn(hideCompanyHeader ? 'mt-0' : isPrintMode ? 'mt-2' : 'mt-4')}>
        {companyProjects.map((project: IProjectData) => (
          <SubListItem key={project.id} filters={filters} info={project} showDetailToggle={false} />
        ))}
      </div>
    </div>
  );
};

export default CardListItem;
