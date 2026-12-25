
import Box from '@mui/material/Box';
import { useTheme } from '@mui/material/styles';
import Typography from '@mui/material/Typography';
import dayjs from 'dayjs';

import { ResumeSectionHeading } from '@/components/resume/ResumeSectionHeading';
import usePrintMode from '@/hooks/usePrintMode';
import { cn } from '@/utils/classNames';
import { sortProjectsByDisplayOrder } from '@/utils/sortProjectsByDisplayOrder';

import SubListItem from './SubListItem';

const formatHistoryMonth = (value: string): string => value.replace('-', '.');

const formatHistoryPeriod = (start: string, end: string): string =>
  `${formatHistoryMonth(start)} – ${formatHistoryMonth(end)}`;

const CardListItem = ({ info, subInfo, filters, hideCompanyHeader = false }: ICardListProps) => {
  const companyData = info;
  const displayStart = companyData.startDate ? dayjs(companyData.startDate).format('YYYY/MM') : '';
  const displayEnd = companyData.endDate ? dayjs(companyData.endDate).format('YYYY/MM') : '';
  const { isPrintMode, mode } = usePrintMode();
  const isDark = useTheme().palette.mode === 'dark';
  const isToyCompany = companyData.type === 'T';
  const visibleDescriptions = isPrintMode
    ? companyData.description.slice(0, isToyCompany ? 0 : 2)
    : companyData.description;
  const companyProjects = sortProjectsByDisplayOrder(
    subInfo?.filter(project => project.companyId === companyData.id) ?? [],
    { [companyData.id]: companyData.type },
  );
  const participationHistory = companyData.participationHistory ?? [];
  const hasParticipationHistory = participationHistory.length > 0;

  return (
    <>
      <div
        key={`company__${companyData.id}`}
        className={cn(
          'flex flex-col rounded-lg',
          isPrintMode ? 'mb-3 block bg-white p-1 shadow-none' : 'mb-6 p-4',
          !isPrintMode &&
            (isDark
              ? 'bg-zinc-900 shadow-[2px_2px_0px_0px_rgba(255,255,255,0.02)]'
              : 'bg-white shadow-[2px_2px_0px_0px_rgba(0,0,0,0.06)]'),
          isPrintMode && `box__container--${mode}`,
        )}
        id={companyData.id}
      >
        {!hideCompanyHeader && (
          <div className='print-keep-with-next flex flex-col'>
            <div className='flex w-full flex-wrap items-center justify-between gap-x-4 gap-y-1 py-0.5'>
              <div className='flex min-w-0 flex-wrap items-center gap-x-3 gap-y-1'>
                <span
                  className={cn(
                    'm-0 font-semibold leading-none',
                    isPrintMode ? 'text-lg' : 'text-2xl',
                  )}
                >
                  {companyData.name}
                </span>

                {isPrintMode ? (
                  <span className='m-0 text-xs leading-none text-[#555]'>
                    {displayStart}
                    {displayStart && '~'}
                    {displayEnd}
                    {companyData.period}
                  </span>
                ) : (
                  <Box className='ml-2 flex items-center'>
                    <Typography variant='caption' color='text.primary' className='m-0 text-sm font-semibold leading-none'>
                      {displayStart}
                    </Typography>
                    {displayStart && (
                      <Typography variant='caption' color='text.primary' className='m-0 text-sm leading-none'>
                        ~
                      </Typography>
                    )}
                    <Typography variant='caption' color='text.primary' className='m-0 text-sm font-semibold leading-none'>
                      {displayEnd}
                    </Typography>
                    <Typography variant='caption' color='text.primary' className='m-0 text-sm leading-none'>
                      {companyData.period}
                    </Typography>
                  </Box>
                )}
              </div>

              {companyData.type === 'C' && (
                <p
                  className={cn(
                    'm-0 ml-auto flex flex-wrap items-center leading-none',
                    isPrintMode ? 'text-xs text-[#555]' : 'text-sm',
                  )}
                >
                  <span className='m-0 font-semibold'>{companyData.role}</span>
                  <span className='m-0'> | </span>
                  <span className='m-0 font-semibold'>{companyData.department}</span>
                  {!isPrintMode && (
                    <>
                      <span className='m-0'> | 설립년도:</span>
                      <span className='m-0 font-semibold'> {companyData.year}</span>
                      <span className='m-0'> | 회사규모: </span>
                      <span className='m-0 font-semibold'> {companyData.scale}</span>
                    </>
                  )}
                </p>
              )}
            </div>

            {visibleDescriptions.length > 0 && (
              <p className={cn('flex flex-col', isPrintMode ? 'mb-2 gap-0.5' : 'mb-3 gap-1')}>
                {visibleDescriptions.map((text, index) => (
                  <span
                    key={`description_${index}`}
                    className={cn(
                      'm-0 leading-relaxed',
                      isPrintMode ? 'text-xs text-[#444]' : 'text-sm',
                    )}
                  >
                    {text}
                  </span>
                ))}
              </p>
            )}

            {hasParticipationHistory && (
              <div className={cn('flex flex-col', isPrintMode ? 'mb-1 gap-0.5' : 'mb-1 gap-1')}>
                <p
                  className={cn(
                    'm-0 font-semibold tracking-wide',
                    isPrintMode ? 'text-body-2xs text-[#888]' : 'text-xs',
                    !isPrintMode && (isDark ? 'text-white/40' : 'text-black/40'),
                  )}
                >
                  참여 이력
                </p>
                <ul className='m-0 flex list-none flex-col gap-0.5 p-0'>
                  {participationHistory.map(item => (
                    <li
                      key={`${companyData.id}_${item.start}_${item.type}`}
                      className={cn(
                        'flex flex-wrap items-baseline justify-between gap-x-3 gap-y-0.5 leading-none',
                        isPrintMode ? 'text-xs text-[#444]' : 'text-xs',
                        !isPrintMode && (isDark ? 'text-white/75' : 'text-black/70'),
                      )}
                    >
                      <span className='m-0'>{item.type}</span>
                      <span className='m-0 tabular-nums'>{formatHistoryPeriod(item.start, item.end)}</span>
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </div>
        )}

        {!isPrintMode && !isToyCompany && (
          <ResumeSectionHeading label='WORK EXPERIENCE' className='my-3' />
        )}

        <div className={cn(isPrintMode ? 'mt-0' : 'my-3')}>
          {companyProjects.map((project: IProjectData, index: number) => (
            <SubListItem key={`${index}_${project.id}`} filters={filters} info={project} />
          ))}
        </div>
      </div>
    </>
  );
};

export default CardListItem;
