import { ReactNode } from 'react';

import { useTheme } from '@mui/material/styles';

import usePrintMode from '@/hooks/usePrintMode';
import { cn } from '@/utils/classNames';

interface IResumeSectionHeadingProps {
  readonly label: string;
  readonly iconClass?: string;
  readonly keepWithNext?: boolean;
  readonly className?: string;
  readonly trailing?: ReactNode;
}

export const ResumeSectionHeading = ({
  label,
  iconClass,
  keepWithNext = false,
  className,
  trailing,
}: IResumeSectionHeadingProps) => {
  const isDark = useTheme().palette.mode === 'dark';
  const { isPrintMode } = usePrintMode();

  return (
    <div
      className={cn(
        'flex items-center',
        isPrintMode ? 'gap-2' : 'gap-3',
        !className && (isPrintMode ? 'mb-2' : 'mb-4'),
        keepWithNext && 'print-keep-with-next',
        className,
      )}
    >
      <span
        className={cn(
          'inline-flex shrink-0 items-center uppercase text-[#8a8a8a]',
          isPrintMode
            ? 'text-[10px] font-semibold tracking-[0.14em]'
            : 'pixel-font text-xs font-black tracking-widest',
        )}
      >
        {!isPrintMode && iconClass && <i className={cn('pixel-icon', iconClass)} aria-hidden='true' />}
        {label}
      </span>
      <div
        className={cn(
          'h-px flex-1',
          isPrintMode ? 'bg-[#ddd]' : isDark ? 'bg-white/10' : 'bg-black/8',
        )}
      />
      {trailing}
    </div>
  );
};
