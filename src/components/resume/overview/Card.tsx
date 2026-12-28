import EditOutlinedIcon from '@mui/icons-material/EditOutlined';
import { useTheme } from '@mui/material/styles';

import { ResumeSectionHeading } from '@/components/resume/ResumeSectionHeading';
import usePrintMode from '@/hooks/usePrintMode';
import { useResumeOverviewEdit } from '@/hooks/useResumeOverviewEdit';
import { TOverviewItem } from '@/lib/resumeOverviewDraft';
import { useSettings } from '@/stores/useSettings';
import { cn } from '@/utils/classNames';

const readBoldParts = (content: string, bold: string) => {
  const index = bold ? content.indexOf(bold) : -1;
  if (index < 0) return null;

  return {
    prefix: content.slice(0, index),
    suffix: content.slice(index + bold.length),
  };
};

const OverviewItemView = ({
  item,
  textClass,
  strongClass,
}: {
  readonly item: TOverviewItem;
  readonly textClass: string;
  readonly strongClass: string;
}) => {
  const parts = readBoldParts(item.content, item.bold);

  if (!parts) {
    return <li className={textClass}>{item.content}</li>;
  }

  return (
    <li className={textClass}>
      {parts.prefix}
      {item.link ? (
        <a href={item.link} target='_blank' rel='noreferrer' className={strongClass}>
          {item.bold}
        </a>
      ) : (
        <b className={strongClass}>{item.bold}</b>
      )}
      {parts.suffix}
    </li>
  );
};

const PointStackCard = () => {
  const isDark = useTheme().palette.mode === 'dark';
  const { mode } = usePrintMode();
  const { pointColor } = useSettings();
  const {
    overview,
    draft,
    isEditing,
    startEdit,
    cancelEdit,
    commitEdit,
    resetDraftToDefault,
    updateDraftTitle,
    updateDraftSummary,
    updateDraftItemContent,
    updateDraftItemBold,
  } = useResumeOverviewEdit();

  const isPrint = mode === 'print';
  const display = isEditing ? draft : overview;
  const textClass = cn(
    'm-0 leading-relaxed',
    isPrint ? 'text-xs' : 'text-sm',
    isDark ? 'text-white/80' : 'text-[#181717]',
  );
  const strongClass = cn('font-extrabold', isDark ? 'text-white' : 'text-[#181717]');
  const inputClass = cn(
    'w-full rounded-md border px-2.5 py-2 text-sm leading-relaxed outline-none',
    isDark
      ? 'border-white/15 bg-white/5 text-white placeholder:text-white/35'
      : 'border-black/12 bg-white text-[#181717] placeholder:text-black/35',
  );
  const ghostButtonClass = cn(
    'rounded-md border px-2.5 py-1 text-xs font-medium',
    isDark ? 'border-white/20 text-white/60' : 'border-black/15 text-black/55',
  );

  const editTrailing = !isPrint ? (
    <div className='flex shrink-0 items-center gap-2'>
      {isEditing ? (
        <>
          <button type='button' onClick={resetDraftToDefault} className={ghostButtonClass}>
            기본값
          </button>
          <button type='button' onClick={cancelEdit} className={ghostButtonClass}>
            Cancel
          </button>
          <button
            type='button'
            onClick={commitEdit}
            className='rounded-md px-2.5 py-1 text-xs font-medium text-[#111]'
            style={{ backgroundColor: pointColor.hex }}
          >
            Done
          </button>
        </>
      ) : (
        <button
          type='button'
          onClick={startEdit}
          aria-label='Edit overview'
          title='Edit overview'
          className={cn(
            'inline-flex h-8 w-8 items-center justify-center rounded-md border border-transparent',
            isDark
              ? 'text-white/55 hover:border-white/30 hover:text-white/85'
              : 'text-black/45 hover:border-black/20 hover:text-black/75',
          )}
        >
          <EditOutlinedIcon sx={{ fontSize: 16 }} />
        </button>
      )}
    </div>
  ) : null;

  return (
    <div className={cn('print-keep', isPrint ? 'mb-1 mt-2 px-0 pb-1 pt-1' : 'p-3')}>
      <ResumeSectionHeading
        label='SUMMARY'
        iconClass='pixel-icon-overview'
        trailing={editTrailing}
        className={isPrint ? 'mb-1.5' : undefined}
      />

      {isEditing && !isPrint ? (
        <div className='mb-3 flex flex-col gap-3 px-1'>
          <input
            type='text'
            value={draft.title}
            onChange={event => updateDraftTitle(event.target.value)}
            className={cn(inputClass, 'text-base font-bold')}
            aria-label='Overview title'
          />
          <textarea
            value={draft.summary}
            onChange={event => updateDraftSummary(event.target.value)}
            className={cn(inputClass, 'min-h-[96px] resize-y')}
            aria-label='Overview summary'
          />
          <ul className='flex flex-col gap-3 p-0'>
            {draft.items.map((item, index) => {
              const boldMatches = !item.bold || item.content.includes(item.bold);

              return (
                <li key={`overview_item_${index}`} className='flex list-none flex-col gap-1.5'>
                  <textarea
                    value={item.content}
                    onChange={event => updateDraftItemContent(index, event.target.value)}
                    className={cn(inputClass, 'min-h-[64px] resize-y')}
                    aria-label={`Overview item ${index + 1}`}
                  />
                  <label className='flex flex-col gap-1'>
                    <span className={cn('text-[11px]', isDark ? 'text-white/45' : 'text-black/45')}>굵게</span>
                    <input
                      type='text'
                      value={item.bold}
                      onChange={event => updateDraftItemBold(index, event.target.value)}
                      placeholder='굵게 표시할 문구'
                      aria-label={`Overview item ${index + 1} bold`}
                      className={cn(inputClass, 'font-extrabold')}
                    />
                  </label>
                  {!boldMatches && (
                    <p className={cn('m-0 text-[11px]', isDark ? 'text-white/45' : 'text-black/45')}>
                      본문에 있는 문구만 굵게 적용됩니다
                    </p>
                  )}
                </li>
              );
            })}
          </ul>
        </div>
      ) : (
        <>
          <div className={cn('flex flex-col px-1', isPrint ? 'mb-2 gap-1' : 'mb-3 gap-2')}>
            <p
              className={cn(
                'm-0 break-keep font-semibold leading-snug',
                isPrint ? 'text-sm' : 'text-lg',
                isDark ? 'text-white' : 'text-[#181717]',
              )}
            >
              {display.title}
            </p>
            {display.summary && (
              <p
                className={cn(
                  textClass,
                  'whitespace-pre-line',
                  isPrint ? 'font-normal' : 'text-base font-medium',
                )}
              >
                {display.summary}
              </p>
            )}
          </div>

          <ul className={cn('m-0 flex list-disc flex-col p-0 pl-4', isPrint ? 'gap-0.5' : 'gap-1')}>
            {display.items.map(item => (
              <OverviewItemView
                key={item.content}
                item={item}
                textClass={textClass}
                strongClass={strongClass}
              />
            ))}
          </ul>
        </>
      )}
    </div>
  );
};

export default PointStackCard;
