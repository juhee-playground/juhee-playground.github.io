import { ReactNode } from 'react';

import { cn } from '@/utils/classNames';
import { TImpactMetric, parseImpactMetrics } from '@/utils/parseImpactMetrics';

interface IImpactSectionProps {
  readonly items: readonly string[];
  readonly isDark: boolean;
  readonly fallback: ReactNode;
  readonly renderNotes: (notes: readonly string[]) => ReactNode;
}

const WIDE_GRID_COUNT = 4;

const ImpactMetric = ({ metric, isDark }: { readonly metric: TImpactMetric; readonly isDark: boolean }) => (
  <div
    className={cn(
      'flex min-w-0 flex-col gap-1.5 border-t pt-4',
      isDark ? 'border-white/10' : 'border-black/8',
    )}
  >
    <dt className={cn('m-0 text-sm font-semibold leading-snug', isDark ? 'text-white/85' : 'text-black/80')}>
      {metric.label}
    </dt>
    <dd
      className={cn(
        'order-first m-0 break-keep text-2xl font-black leading-tight tracking-tight tabular-nums md:text-3xl',
        isDark ? 'text-white' : 'text-[#181717]',
      )}
    >
      {metric.value}
    </dd>
    <dd className={cn('m-0 text-xs leading-relaxed tabular-nums', isDark ? 'text-white/55' : 'text-black/50')}>
      {metric.comparison}
    </dd>
  </div>
);

export const ImpactSection = ({ items, isDark, fallback, renderNotes }: IImpactSectionProps) => {
  const { metrics, notes } = parseImpactMetrics(items);

  if (metrics.length === 0) {
    return <>{fallback}</>;
  }

  return (
    <div className='flex flex-col gap-6'>
      <dl
        className={cn(
          'm-0 grid grid-cols-2 gap-x-4 gap-y-6 md:grid-cols-3 md:gap-x-6',
          metrics.length >= WIDE_GRID_COUNT && 'lg:grid-cols-4',
        )}
      >
        {metrics.map((metric, index) => (
          <ImpactMetric key={`${metric.label}_${index}`} metric={metric} isDark={isDark} />
        ))}
      </dl>
      {notes.length > 0 && renderNotes(notes)}
    </div>
  );
};
