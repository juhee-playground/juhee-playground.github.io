import { ReactNode } from 'react';

import { cn } from '@/utils/classNames';
import { TImpactMetric, TImpactValuePart, parseImpactMetrics } from '@/utils/parseImpactMetrics';

interface IImpactSectionProps {
  readonly items: readonly string[];
  readonly isDark: boolean;
  readonly renderNotes: (notes: readonly string[]) => ReactNode;
}

interface IImpactHighlightsProps {
  readonly items: readonly string[];
  readonly isDark: boolean;
}

const WIDE_GRID_COUNT = 4;
const NUMBER_LENGTH = 2;
const SINGLE_COUNT = 1;
const PAIR_COUNT = 2;

const getDividerClass = (isDark: boolean) => (isDark ? 'border-white/10' : 'border-black/8');

const getHighlightGridClass = (count: number) =>
  count % PAIR_COUNT === 0 ? 'sm:grid-cols-2' : 'sm:grid-cols-3';

/** 정량 지표가 없을 때 같은 구분선·그리드 틀로 성과 문장을 보여준다. */
const ImpactHighlights = ({ items, isDark }: IImpactHighlightsProps) => {
  const textClass = cn(
    'm-0 break-keep text-pretty font-semibold leading-relaxed [overflow-wrap:anywhere]',
    isDark ? 'text-white/90' : 'text-[#181717]',
  );

  if (items.length === SINGLE_COUNT) {
    return (
      <div className={cn('border-t pt-5', getDividerClass(isDark))}>
        <p className={cn(textClass, 'max-w-3xl text-base md:text-lg')}>{items[0]}</p>
      </div>
    );
  }

  return (
    <ol
      className={cn(
        'm-0 grid list-none grid-cols-1 gap-x-4 gap-y-6 border-t p-0 pt-5 md:gap-x-6',
        getHighlightGridClass(items.length),
        getDividerClass(isDark),
      )}
    >
      {items.map((item, index) => (
        <li key={`${item}_${index}`} className='flex min-w-0 flex-col gap-2'>
          <span
            aria-hidden
            className={cn(
              'font-mono text-xs tabular-nums md:text-sm',
              isDark ? 'text-white/45' : 'text-black/40',
            )}
          >
            {String(index + 1).padStart(NUMBER_LENGTH, '0')}
          </span>
          <p className={cn(textClass, 'text-[15px] md:text-base')}>{item}</p>
        </li>
      ))}
    </ol>
  );
};

const ImpactValueParts = ({ parts, isDark }: { readonly parts: readonly TImpactValuePart[]; readonly isDark: boolean }) => {
  const textClass = cn(
    'text-sm font-medium tracking-normal md:text-base',
    isDark ? 'text-white/60' : 'text-black/55',
  );

  return (
    <>
      {parts.map((part, index) => (
        <span key={`${part.amount}_${index}`}>
          {index > 0 && <span className={textClass}> · </span>}
          {part.amount}
          {part.text && <span className={cn(textClass, part.amount && 'ml-0.5')}>{part.text}</span>}
        </span>
      ))}
    </>
  );
};

const ImpactMetric = ({ metric, isDark }: { readonly metric: TImpactMetric; readonly isDark: boolean }) => (
  <div className='flex min-w-0 flex-col gap-1.5'>
    <dt className={cn('m-0 text-sm font-semibold leading-snug', isDark ? 'text-white/85' : 'text-black/80')}>
      {metric.label}
    </dt>
    <dd
      className={cn(
        'order-first m-0 break-keep text-2xl font-black leading-tight tracking-tight tabular-nums md:text-3xl',
        isDark ? 'text-white' : 'text-[#181717]',
      )}
    >
      {metric.parts ? <ImpactValueParts parts={metric.parts} isDark={isDark} /> : metric.value}
    </dd>
    {metric.comparison && (
      <dd className={cn('m-0 text-xs leading-relaxed tabular-nums', isDark ? 'text-white/55' : 'text-black/50')}>
        {metric.comparison}
      </dd>
    )}
  </div>
);

export const ImpactSection = ({ items, isDark, renderNotes }: IImpactSectionProps) => {
  const { metrics, notes } = parseImpactMetrics(items);

  if (metrics.length === 0) {
    return <ImpactHighlights items={items} isDark={isDark} />;
  }

  const dividerClass = getDividerClass(isDark);

  return (
    <div className='flex flex-col gap-6'>
      <dl
        className={cn(
          'm-0 grid grid-cols-2 gap-x-4 gap-y-6 border-t pt-5 md:grid-cols-3 md:gap-x-6',
          metrics.length >= WIDE_GRID_COUNT && 'lg:grid-cols-4',
          dividerClass,
        )}
      >
        {metrics.map((metric, index) => (
          <ImpactMetric key={`${metric.label}_${index}`} metric={metric} isDark={isDark} />
        ))}
      </dl>
      {notes.length > 0 && (
        <div className={cn('flex flex-col gap-3 border-t pt-5', dividerClass)}>
          <p
            className={cn(
              'm-0 text-xs font-semibold uppercase tracking-wider',
              isDark ? 'text-white/55' : 'text-black/50',
            )}
          >
            Additional Impact
          </p>
          {renderNotes(notes)}
        </div>
      )}
    </div>
  );
};
